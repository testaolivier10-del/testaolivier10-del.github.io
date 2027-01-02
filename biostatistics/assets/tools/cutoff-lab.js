/* Cutoff Lab (biostatistics/tools/cutoff-lab.html): docs/tools-v2-cutoff-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: moving the line trades missed cases for false alarms; only a better test cuts both.

   A clinic hall with a floor scale from 0 to 10. Healthy people stand in the back lane, ill ones in the front lane, each at their score. A rope crosses
   both lanes: whoever stands past it holds up a card, called positive. A plum edge marks a mistake. On the wall a screen draws the ROC curve while the rope
   moves. Tab 2 keeps rope and test and changes who comes in: the screen shows 100 positive results, and how many of them are really ill.
   S.ill and S.well hold the people, S.c the rope; A holds what is still moving toward them. Heads, screen and sentence all read S.
   Model: BstMath.cutoffLab. People: assets/course/people (drawn: scripts/people/drawn). Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BstTools, M = window.BstMath, K = window.LevlKit2, X = M && M.cutoffLab;
  if(!T || !X) return;
  var SLUG = 'cutoff-lab', esc = T.esc;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1F2A33', ILL = '#A63C14', WELL = '#0B6573', ERR = '#8A1F78', SHIRT = { ill: '#E8683A', well: '#35A3B4' }; // one color per idea, in the picture and in the words

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); c.fillStyle = col; c.fill(); }
  function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  function across(c, x0, x1, st){ var g = c.createLinearGradient(x0, 0, x1, 0); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  // drawn people in white shirts, and the outline of each shirt, which is dyed: rust for the ill, teal for the healthy
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null, WHO = [['adult', 'cW'], ['female2', 'cX'], ['adult2', 'cW'], ['female', 'cX']];
  function pic(n){ var p = PIC[n]; if(!p){ p = PIC[n] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + n + '.webp'; } return p.complete && p.naturalWidth ? p : null; }
  WHO.forEach(function(w){ pic(w[0] + '-' + w[1]); pic(w[0] + '-shirt'); });

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, tab: 'rope', set: 0, q0: 3, c: X.youden(3), p: 10, ill: [], well: [], frame: 'roc', heads: true, nums: false, knob: true, dot: true, mark: null, pts: null, blind: false, neg: false, from: null, was: null, seen: {} }, dpr = 1, font = 'sans-serif', bg = null;
    function setExplore(){ var come = S.tab === 'come', f = come ? X.floor(S.q0, S.p, 100 - S.p) : X.floor(S.q0); S.ill = f.ill; S.well = f.well; S.frame = come ? 'wait' : 'roc'; S.heads = true; S.nums = false; S.knob = true; S.dot = true; S.mark = S.pts = null; S.blind = false; S.neg = false; S.seen[S.c] = 1; }
    function setQuiz(p, done){ var o = p.pic, a = done && o.after || {}; S.ill = a.ill || o.ill; S.well = a.well || o.well; S.frame = o.frame; S.c = a.c != null ? a.c : p.make && S.q && S.q.c != null ? S.q.c : o.c; S.heads = !!(o.heads || done); S.nums = o.nums; S.knob = !!o.knob && !done; S.dot = done || o.dot !== false; S.mark = o.mark == null ? null : o.mark; S.pts = o.pts || null; S.blind = !!o.blind && !done; S.qq = o.q; S.neg = !!o.neg; S.pp = a.p != null ? a.p : o.p; if(o.frame === 'wait' && a.p != null){ var f = X.floor(o.q, a.p, 100 - a.p); S.ill = f.ill; S.well = f.well; } S.seen = {}; for(var i = 0; i < 12; i++) S.seen[i] = 1; }
    function meas(){ return X.measure(S, S.c); }
    function coming(){ return S.frame === 'wait' ? S.q ? X.come(S.pp, S.qq, S.c) : X.come(S.p, S.q0, S.c) : null; }

    /* ---- the stage */
    var stage = el('div', 'ct-stage'), head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'rope', items: [{ value: 'rope', label: 'Move the rope' }, { value: 'come', label: 'Who comes in?' }], onChange: function(v){ setTab(v); use('tab-' + v); } });
    var row = el('div', 'ct-row'), pre = el('div', 'ct-pre'); row.appendChild(tabs.el); row.appendChild(pre);
    var scene = el('div', 'ct-scene', '<svg class="ct-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ct-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'ct-below'); below.hidden = true;
    var cause = K.cause({ label: 'What this did' }), why = el('div', 'ct-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }
    function use(w){ T.event('biostatistics-tool-use', { tool: SLUG, what: w }); }
    function first(){ cueR.hide(true); cueP.hide(true); }
    function change(){ first(); setExplore(); sync(); words(); kick(); }
    var hold = false, hRope = K.handle(layer, { key: 'bst-ct-rope', label: 'The rope: from which score up people are called positive', chip: false, min: 0, max: X.TOP + 1, step: 1, value: S.c, at: function(v){ return G && S.knob ? [ropeX(v), G.yk] : null; }, pick: function(x){ return clamp(Math.round((x - G.x0) / G.cw), 0, X.TOP + 1); }, valuetext: ropeWords,
      onStart: function(){ hold = true; if(!S.q){ S.from = S.c; S.was = null; } }, onEnd: function(){ hold = false; use('rope'); }, onInput: function(v){ S.c = v; if(S.q){ S.q.c = v; if(S.q.touched) S.q.touched(); words(); kick(); return; } if(S.from == null) S.from = v; change(); tour.did('rope'); } });
    function ropeWords(v){ return v > X.TOP ? 'nobody is positive' : v ? v + ' or more is positive' : 'everybody is positive'; }
    var R = {
      test: { tab: 'rope', min: 0, max: 4, get: function(){ return S.q0; }, set: function(v){ S.was = S.q0; S.from = null; S.q0 = v; }, name: 'How good the test is', short: 'The test is', val: function(){ return X.NAMES[S.q0]; }, marks: [[0, 'useless'], [1, ''], [2, 'fair'], [3, ''], [4, 'very good']], aria: 'How good the test is', vt: function(v){ return X.NAMES[v]; }, quiet: true },
      p: { tab: 'come', min: 1, max: 50, get: function(){ return S.p; }, set: function(v){ S.p = v; S.from = S.was = null; }, name: 'Ill among those who come', short: 'Ill who come', val: function(){ return S.p + ' in 100'; }, col: ILL, marks: [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50']], aria: 'How many in 100 of the people who come in are ill', vt: function(v){ return v + ' in 100'; } }
    };
    Object.keys(R).forEach(function(id){ var q = R[id]; q.h = K.handle(layer, { key: 'bst-ct-' + id, quiet: q.quiet, label: q.aria, chip: false, min: q.min, max: q.max, step: 1, value: q.get(), at: function(v){ return G && !S.q && S.tab === q.tab ? [railX(q, v), G.r[1]] : null; }, pick: function(x){ return clamp(Math.round(q.min + (x - G.r[0]) / (G.r[2] - G.r[0]) * (q.max - q.min)), q.min, q.max); }, valuetext: q.vt, onInput: function(v){ q.set(v); change(); tour.did(id); }, onEnd: function(){ use(id); } }); });
    function railX(q, v){ return mix(G.r[0], G.r[2], (v - q.min) / (q.max - q.min)); }
    function knobs(){ hRope.hide(!S.knob); hRope.el.classList.toggle('is-quiet', !S.q && S.tab === 'come'); hRope.value(S.c); Object.keys(R).forEach(function(id){ R[id].h.hide(!!S.q || S.tab !== R[id].tab); R[id].h.value(R[id].get()); }); }
    layer.el.style.touchAction = 'pan-y'; scene.addEventListener('pointerdown', function(e){ if(!G || !S.knob || e.button > 0 || e.target.closest('.tk2-knob')) return; var b = scene.getBoundingClientRect(), k = b.width / G.W || 1, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k; if(Math.abs(x - ropeX(S.c)) < 24 && y < G.yk + 20 && y > G.top) hRope.grab(e); }); // the rope itself can be taken anywhere along its length
    function sets(){ return X.SETS[S.tab]; }
    function pickSet(id){ var k = sets().filter(function(x){ return x.id === id; })[0]; S.from = S.was = null; if(S.tab === 'come') S.p = k.p; else { S.q0 = k.q; S.c = k.c; } change(); knobs(); use('set-' + id); }
    function setTab(v){ if(S.tab === v) return; first(); S.tab = v; tabs.value(v); S.from = S.was = null; if(v === 'come' && (S.c < 3 || S.c > 8 || !S.q0)){ S.q0 = 3; S.c = X.youden(3); } setExplore(); knobs(); sync(); words(); refHtml(); layout(true); kick(); }

    /* ================================================================ layout */
    var G = null, SPR = {}; LOADED = function(){ SPR = {}; if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; } function short(){ return window.innerWidth < 1240; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 700, fr = S.frame, H = ph ? 344 + (fr ? 184 : 0) + (S.q ? 0 : 58) : fr && S.q ? 470 : S.q ? 430 : 600; if(!ph && vh <= 540) H = 350; else if(!S.q && !ph) H = Math.max(H, Math.min(700, vh - 280)); scene.style.height = H + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !S.ill.length) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight), key = [w, H, !!S.q, S.frame, S.tab, S.ill.length + S.well.length].join(); if(w < 240 || H < 160) return; if(!force && G && G.key === key) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); if(cv.width !== Math.round(w * dpr) || cv.height !== Math.round(H * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); } cv.style.width = w + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + H); svg.setAttribute('width', w); svg.setAttribute('height', H);
      var nar = w < 640, g = { key: key, W: w, H: H, nar: nar, rh: S.q ? 0 : nar ? 58 : 60, sh: nar ? 58 : 60, top: nar ? 26 : 38, lb: nar ? 24 : 30 }; g.fw = S.frame && !nar ? clamp(w * 0.235, 186, 310) : 0; g.fh = S.frame && nar ? 184 : 0; g.fx = w - g.fw; g.ry = H - g.rh; g.fy = g.ry - g.fh; g.floor = g.fy - g.sh; g.x0 = nar ? 6 : 16; g.x1 = (g.fw ? g.fx : w) - (nar ? 6 : 16); g.cw = (g.x1 - g.x0) / 11; g.yk = g.floor + (nar ? 36 : 38);
      g.lh = (g.floor - g.top) / 2 - g.lb; g.lane = { well: g.top + g.lb + g.lh, ill: g.floor - 5 }; g.r = nar ? [122, g.ry + 20, w - 34] : [Math.max(214, w * 0.2), g.ry + 21, Math.min(w - 60, 1130)]; g.px = nar ? 12 : w < 900 ? 13 : 14.5;
      var m = 1; if(S.frame === 'wait') m = 27; else if(S.q) [S.ill, S.well, (S.q.p.pic.after || {}).ill || [], (S.q.p.pic.after || {}).well || []].forEach(function(L){ for(var i = 0; i < 11; i++) m = Math.max(m, L.filter(function(x){ return x === i; }).length); }); else m = 14; g.fit = fit(m, g.cw, g.lh - (S.nums ? 13 : 2)); G = g; bg = null; SPR = {}; hRope.place(); Object.keys(R).forEach(function(id){ R[id].h.place(); }); if(cueR.active()) cueR.place(); if(cueP.active()) cueP.place(); jump(); paint();
    }
    function fit(m, cw, lh){ // the tallest people for which a full column fits into its part of the lane
      var best = { v: 0 }; for(var a = m > 6 ? 2 : 1; a <= 9; a++){ var rows = Math.ceil(m / a), h = Math.min(cw * 0.96 / a / 0.31, lh, 118), dy = rows > 1 ? Math.min(h * 0.42, (lh - h) / (rows - 1)) : 0; if(rows > 1 && dy < h * 0.17){ h = Math.min(h, lh / (1 + 0.17 * (rows - 1))); dy = h * 0.17; } var v = h * (rows > 6 ? 0.8 : 1); if(v > best.v) best = { v: v, h: h, a: a, dx: Math.min(cw * 0.96 / a, h * 0.42), dy: dy }; } return best;
    }
    function ropeX(c){ return G.x0 + c * G.cw; }
    function spots(L, y){ var n = {}, tot = {}, F = G.fit; L.forEach(function(x){ tot[x] = (tot[x] || 0) + 1; }); return L.map(function(x){ var k = n[x] = (n[x] == null ? 0 : n[x] + 1), r = Math.floor(k / F.a), inrow = Math.min(F.a, tot[x] - r * F.a); return [G.x0 + (x + 0.5) * G.cw + (k % F.a - (inrow - 1) / 2) * F.dx + (inrow === F.a && F.a > 1 && r % 2 ? F.dx * 0.16 : 0), y - r * F.dy, x]; }); }

    /* ================================================================ what is still moving */
    var A = { ill: [], well: [], c: 5, roc: null, real: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function share(){ var o = coming(); return !o ? null : S.neg ? o.npv == null ? null : 1 - o.npv : o.ppv; } // ill people among the 100 on the screen
    function goal(){ var v = share(); return { c: S.c, real: v == null ? 0 : Math.round(100 * v) }; }
    function aim(now){
      ['ill', 'well'].forEach(function(k){ var L = S[k], P = spots(L, G.lane[k]), B = A[k]; if(B.length > L.length) B.length = L.length; P.forEach(function(p, i){ var b = B[i]; if(!b) b = B[i] = { x: p[0] + (now ? 0 : (k === 'ill' ? 1 : -1) * 30), y: p[1], al: 0, card: 0, err: 0, who: Math.floor(rnd(i, k === 'ill' ? 3 : 7) * 4), ph: rnd(i, 5) * 6 }; b.tx = p[0]; b.ty = p[1]; b.s = p[2]; }); });
    }
    function posi(b){ return b.s >= S.c; }
    function wrong(k, b){ return S.heads && posi(b) !== (k === 'ill') ? 1 : 0; }
    function near(k, b){ return b.x === b.tx && b.y === b.ty && b.al === 1 && b.card === (posi(b) ? 1 : 0) && b.err === wrong(k, b); }
    function move(dt, now){
      ['ill', 'well'].forEach(function(k){ A[k].forEach(function(b){
        if(now){ b.x = b.tx; b.y = b.ty; b.al = 1; b.card = posi(b) ? 1 : 0; b.err = wrong(k, b); b.mv = 0; return; } var d = b.tx - b.x, v = Math.max(50, Math.abs(d) * 4.5) * dt; b.mv = Math.abs(d) > 1.5; b.x = Math.abs(d) <= v ? b.tx : b.x + Math.sign(d) * v; var e = b.ty - b.y; b.y = Math.abs(e) < 0.4 ? b.ty : b.y + e * Math.min(1, dt * 6); b.al = Math.min(1, b.al + dt * 4);
        // the card goes up when the rope has passed
        var t = A.c <= b.s + 0.5 === posi(b) ? posi(b) ? 1 : 0 : b.card > 0.5 ? 1 : 0; b.card = step(b.card, t, dt * 7); b.err = step(b.err, wrong(k, b), dt * 6); }); });
      var g = goal(), R0 = X.roc(S); if(now || !A.roc) A.roc = R0; else A.roc = A.roc.map(function(p, i){ return p.map(function(v, j){ var t = R0[i][j]; return Math.abs(v - t) < 0.002 ? t : v + (t - v) * Math.min(1, dt * 5); }); });
      ['c', 'real'].forEach(function(k){ var f = Math.min(1, dt * (k === 'c' ? 14 : 5)); if(now || Math.abs(A[k] - g[k]) < (k === 'c' ? 0.01 : 0.1)) A[k] = g[k]; else A[k] += (g[k] - A[k]) * f; });
    }
    function step(v, t, d){ return Math.abs(v - t) <= d ? t : v + (t > v ? d : -d); }
    function settled(){ var g = goal(), R0 = X.roc(S); return !!A.roc && A.c === g.c && A.real === g.real && A.ill.length === S.ill.length && A.well.length === S.well.length && A.ill.every(function(b){ return near('ill', b); }) && A.well.every(function(b){ return near('well', b); }) && A.roc.every(function(p, i){ return p[0] === R0[i][0] && p[1] === R0[i][1]; }); }
    function jump(){ if(!G) return; aim(true); move(1, true); }
    function kick(){ if(!G) return; if(K.reduced()) jump(); else aim(); hRope.place(); Object.keys(R).forEach(function(id){ R[id].h.place(); }); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ jump(); paint(); return; } if(last && settled() && t - last < 50){ raf = requestAnimationFrame(tick); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; move(dt, false); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }

    /* ---- words and controls */
    function words(){
      if(!S.q){ cause.say(S.tab === 'come' ? X.sayCome(S.p, S.q0, S.c) : S.was != null && S.was !== S.q0 ? X.sayTest(S.q0, S.c, S.was) : X.sayRope(S.q0, S.c, S.from)); say(cause.el.textContent); }
      function col(L){ var o = []; for(var i = 0; i < 11; i++){ var n = L.filter(function(x){ return x === i; }).length; if(n) o.push(n + ' at ' + i); } return o.join(', '); }
      var m = meas(), o = coming(); cv.setAttribute('aria-label', 'A floor scale from 0 to 10. Healthy: ' + col(S.well) + '. Ill: ' + col(S.ill) + '. The rope: ' + ropeWords(S.c) + '.' + (S.heads && !o ? ' Found ' + m.tp + ' of ' + m.a + ' ill, ' + m.fp + ' of ' + m.b + ' healthy with a false alarm.' : '') + (o && !S.blind && share() != null ? ' Of 100 ' + (S.neg ? 'negative' : 'positive') + ' results ' + X.inHundred(share()) + ' are ill.' : '') + (S.pts ? ' Points on the curve: ' + S.pts.map(function(p){ var q = X.measure(S, p.c); return p.n + ' at ' + X.pct(q.sens) + '% of the ill and ' + X.pct(q.fpr) + '% of the healthy'; }).join(', ') + '.' : '') + (S.mark != null ? ' The ring is at ' + X.pct(X.measure(S, S.mark).sens) + '% of the ill and ' + X.pct(X.measure(S, S.mark).fpr) + '% of the healthy.' : ''));
    }
    function sync(){
      if(S.q) return; var L = sets(), cur = L.filter(function(k){ return S.tab === 'come' ? k.p === S.p : k.q === S.q0 && k.c === S.c; })[0], id = cur ? cur.id : '', foc = pre.contains(document.activeElement); pre.innerHTML = '';
      if(short()){ var e = el('select', 'ct-sel', (cur ? '' : '<option value="" selected>Your own</option>') + L.map(function(k){ return '<option value="' + k.id + '"' + (k.id === id ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Example'); e.addEventListener('change', function(){ if(e.value) pickSet(e.value); }); pre.appendChild(e); }
      else { pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Example'); L.forEach(function(k){ var b = el('button', 'ct-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k.id === id)); b.addEventListener('click', function(){ pickSet(k.id); }); pre.appendChild(b); }); }
      if(foc){ var f = pre.querySelector('select,[aria-pressed="true"]'); if(f) f.focus({ preventScroll: true }); } head.purpose(S.tab === 'come' ? 'Same test, same rope. Whose positive result can you trust?' : 'Where should “positive” begin?');
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fitPx(c, t, w, px){ var k = wid(c, t, px); return k > w ? px * w / k : px; }
    function sprite(who, k, flip, out){
      var id = [who, k, flip, out].join(), v = SPR[id]; if(v) return v; var w = WHO[who], a = pic(w[0] + '-' + w[1]), b = pic(w[0] + '-shirt'); if(!a || !b) return null; if(!(G.fit.h > 4)) return null;
      var f = G.fit.h * dpr / 404, W = Math.ceil(168 * f), H = Math.ceil(420 * f), m = document.createElement('canvas'), d = m.getContext('2d'); function part(img){ var o = document.createElement('canvas'), e = o.getContext('2d'); o.width = W; o.height = H; e.imageSmoothingQuality = 'high'; if(f < 0.45){ var h2 = document.createElement('canvas'), g2 = h2.getContext('2d'); h2.width = 84; h2.height = 210; g2.imageSmoothingQuality = 'high'; g2.drawImage(img, 0, 0, 84, 210); if(f < 0.2){ var h3 = document.createElement('canvas'), g3 = h3.getContext('2d'); h3.width = 42; h3.height = 105; g3.imageSmoothingQuality = 'high'; g3.drawImage(h2, 0, 0, 42, 105); h2 = h3; } e.drawImage(h2, 0, 0, W, H); } else e.drawImage(img, 0, 0, W, H); return o; }
      var pad = out ? Math.ceil(Math.max(1.6, G.fit.h * 0.03) * dpr) : 0; m.width = W + 2 * pad; m.height = H + 2 * pad; if(flip){ d.translate(m.width, 0); d.scale(-1, 1); }
      if(out){ var sh = part(a); for(var q = 0; q < 12; q++) d.drawImage(sh, pad + Math.cos(q * Math.PI / 6) * pad, pad + Math.sin(q * Math.PI / 6) * pad); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#B4229C'; d.fillRect(0, 0, m.width, m.height); }
      else { d.drawImage(part(a), 0, 0); var dye = part(b), e = dye.getContext('2d'); e.globalCompositeOperation = 'source-in'; e.fillStyle = SHIRT[k]; e.fillRect(0, 0, W, H); d.globalCompositeOperation = 'multiply'; d.drawImage(dye, 0, 0); }
      return (SPR[id] = { im: m, pad: pad / dpr, w: m.width / dpr, h: m.height / dpr });
    }
    function person(c, k, b, i){
      var h = G.fit.h, sp = sprite(b.who, k, i % 2, false); if(!sp) return; var x = b.x, y = b.y, walk = b.mv ? now0 * 9 + b.ph : null, idle = K.reduced() || walk != null ? 0 : Math.sin(now0 * 1.1 + b.ph) * h * 0.006; c.save(); c.globalAlpha = b.al; dot(c, x, y, h * 0.17, h * 0.035, 'rgba(30,40,50,.28)'); c.translate(x, y + h * 0.02);
      function at(q){ c.drawImage(q.im, -q.w / 2, -q.h + q.pad, q.w, q.h); }
      if(walk == null){ if(b.err > 0){ c.globalAlpha = b.al * b.err; at(sprite(b.who, k, i % 2, true)); c.globalAlpha = b.al; } c.translate(0, idle * 0.5); at(sp); }
      else { var hip = -h * 0.47, sw = Math.sin(walk) * 0.3; c.translate(0, -Math.abs(Math.cos(walk)) * h * 0.025); [[-1, -sw], [1, sw]].forEach(function(q){ c.save(); c.translate(0, hip); c.rotate(q[1]); c.beginPath(); c.rect(q[0] < 0 ? -sp.w : -0.4, -2, sp.w + 0.4, h); c.clip(); c.drawImage(sp.im, -sp.w / 2, -sp.h - hip, sp.w, sp.h); c.restore(); }); c.beginPath(); c.rect(-sp.w, -sp.h - 4, sp.w * 2, sp.h + 4 + hip + 2.5); c.clip(); at(sp); }
      if(b.card > 0){ var u = h * 0.2, cy = -h * 0.68; c.translate(0, mix(h * 0.18, 0, b.card)); c.scale(1, b.card); rr(c, -u / 2, cy - u / 2, u, u, u * 0.16, '#FFD23E'); c.lineWidth = Math.max(0.7, h * 0.012); c.strokeStyle = '#6B4A00'; c.stroke(); var q = u * 0.3, th = Math.max(1.2, u * 0.17); box(c, -q, cy - th / 2, q * 2, th, '#4A3200'); box(c, -th / 2, cy - q, th, q * 2, '#4A3200'); }
      c.restore();
    }
    function plant(c, x, y, h){ poly(c, [x - h * 0.16, y - h * 0.34, x + h * 0.16, y - h * 0.34, x + h * 0.11, y, x - h * 0.11, y], '#C9764A'); box(c, x - h * 0.18, y - h * 0.38, h * 0.36, h * 0.07, '#DD8D5E'); for(var i = 0; i < 9; i++){ var a = -Math.PI / 2 + (i - 4) * 0.3 + Math.sin(now0 * 0.8 + i) * 0.02, l = h * (0.62 - Math.abs(i - 4) * 0.055), x2 = x + Math.cos(a) * l, y2 = y - h * 0.36 + Math.sin(a) * l, nx = -Math.sin(a) * h * 0.06, ny = Math.cos(a) * h * 0.06; c.beginPath(); c.moveTo(x, y - h * 0.36); c.quadraticCurveTo((x + x2) / 2 + nx, (y - h * 0.36 + y2) / 2 + ny, x2, y2); c.quadraticCurveTo((x + x2) / 2 - nx, (y - h * 0.36 + y2) / 2 - ny, x, y - h * 0.36); c.fillStyle = ['#3E8E5A', '#57A76E', '#2F7A4B'][i % 3]; c.fill(); } }
    function stool(c, x, y, h){ box(c, x - h * 0.7, y - h * 0.72, h * 0.09, h * 0.72, '#5F7C7B'); box(c, x + h * 0.61, y - h * 0.72, h * 0.09, h * 0.72, '#5F7C7B'); rr(c, x - h * 0.85, y - h * 0.82, h * 1.7, h * 0.18, 4, '#3F8C99'); rr(c, x - h * 0.85, y - h * 0.82, h * 1.7, h * 0.06, 3, '#6DB8C3'); }
    function drawBg(){ // the hall: a wall with windows and a rail behind the back lane, two strips of floor, the scale painted in front
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, i, L = g.lane, ww = (g.fw ? g.fx : g.W), wy = L.well - g.lh * 0.42; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      box(c, 0, 0, g.W, g.H, '#E3ECEC'); c.fillStyle = lin(c, 0, wy, [[0, '#EAF3F2'], [1, '#D6E5E4']]); c.fillRect(0, 0, g.W, wy);
      var n = g.nar ? 3 : 5, y0 = g.top + g.lb + 2, hh = wy - y0 - 16; if(hh > 14) for(i = 0; i < n; i++){ var w = ww / n * 0.62, x = ww / n * (i + 0.19); rr(c, x - 4, y0 - 4, w + 8, hh + 8, 4, '#FBFDFD'); c.fillStyle = lin(c, y0, y0 + hh, [[0, '#A9D8EC'], [1, '#DDF1F4']]); c.fillRect(x, y0, w, hh); c.save(); c.beginPath(); c.rect(x, y0, w, hh); c.clip(); for(var k = 0; k < 5; k++) dot(c, x + w * (k * 0.26), y0 + hh * 1.02, w * 0.19, hh * (0.3 + 0.18 * rnd(k + i * 7, 2)), k % 2 ? '#8CC08C' : '#74AF7C'); c.restore(); box(c, x + w / 2 - 1.5, y0, 3, hh, '#FBFDFD'); }
      box(c, 0, wy - 9, g.W, 3, '#8FB3B2'); box(c, 0, wy - 3, g.W, 6, '#7D9C9B');
      // floor boards running to a far point, one tone for each lane
      c.fillStyle = lin(c, wy, g.floor, [[0, '#D9C6A4'], [0.5, '#E6D6B8'], [1, '#EFE2C8']]); c.fillRect(0, wy + 3, ww, g.floor - wy); c.strokeStyle = 'rgba(120,90,50,.16)'; c.lineWidth = 1; for(i = 0; i <= 11; i++){ c.beginPath(); c.moveTo(g.x0 + i * g.cw, wy + 3); c.lineTo(g.x0 + i * g.cw, g.floor); c.stroke(); } var mid = L.well + 8; box(c, 0, mid, ww, g.lb - 2, '#F6F1E4'); box(c, 0, mid, ww, 1.5, 'rgba(110,85,50,.35)'); box(c, 0, mid + g.lb - 3, ww, 1.5, 'rgba(110,85,50,.35)'); box(c, 0, 0, ww, g.top + g.lb - 3, 'rgba(255,255,255,.55)');
      // the scale
      c.fillStyle = lin(c, g.floor, g.floor + g.sh, [[0, '#FFFDF7'], [1, '#F1E9D6']]); c.fillRect(0, g.floor, ww, g.sh); box(c, 0, g.floor, ww, 2, '#A98F63'); for(i = 0; i <= 10; i++) text(c, String(i), g.x0 + (i + 0.5) * g.cw, g.floor + 12, g.nar ? 12.5 : 14, INK, 'center'); rr(c, g.x0 - 3, g.yk - 3, g.cw * 11 + 6, 6, 3, '#CDB98F'); for(i = 0; i <= 11; i++) rr(c, g.x0 + i * g.cw - 1.5, g.yk - 7, 3, 14, 1.5, '#8A744A');
      if(g.fw){ c.fillStyle = across(c, g.fx, g.W, [[0, '#C6D8D8'], [0.08, '#DCE8E7'], [1, '#D3E1E0']]); c.fillRect(g.fx, 0, g.fw, g.ry); box(c, g.fx - 3, 0, 5, g.ry, '#A3BDBC'); c.fillStyle = '#C9B48C'; c.fillRect(g.fx, g.ry - 26, g.fw, 26); box(c, g.fx, g.ry - 29, g.fw, 5, '#7D9C9B'); }
      if(g.fh){ c.fillStyle = lin(c, g.fy, g.ry, [[0, '#DCE8E7'], [1, '#CADBDA']]); c.fillRect(0, g.fy, g.W, g.fh); box(c, 0, g.fy, g.W, 2, '#A3BDBC'); }
      if(g.rh){ c.fillStyle = lin(c, g.ry, g.H, [[0, '#FFF9EA'], [1, '#F1E3C2']]); c.fillRect(0, g.ry, g.W, g.rh); box(c, 0, g.ry, g.W, 1.5, '#DCCB9F'); } return v;
    }
    function rope(c){ // brass posts at both ends and between the lanes, a red rope that hangs a little
      var x = ropeX(A.c), g = G, ys = [g.top + g.lb + 3, g.lane.well + 2, g.floor + 2] /* the posts stand clear of the words of both lanes */, hot = hold ? 1 : 0; c.lineCap = 'round'; for(var i = 0; i < 2; i++){ c.beginPath(); c.moveTo(x, ys[i]); c.lineTo(x, ys[i + 1]); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.lineWidth = 4.4; c.strokeStyle = '#B3182B'; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#F07A85'; c.setLineDash([3, 5]); c.stroke(); c.setLineDash([]); }
      ys.forEach(function(y){ dot(c, x, y, 6 + hot, null, '#7A5A12'); dot(c, x - 0.6, y - 0.8, 4.6 + hot, null, '#F2C94C'); dot(c, x - 1.6, y - 2, 1.5, null, '#FFF3C4'); }); if(S.knob){ c.beginPath(); c.moveTo(x, ys[2] + 4); c.lineTo(x, g.yk); c.lineWidth = 3; c.strokeStyle = '#7A5A12'; c.stroke(); }
    }
    function pill(c, t, x, y, px, col, al, solid){ var w = wid(c, t, px) + px * 1.05, h = px * 1.55; if(al === 'right') x -= w; rr(c, x, y - h / 2, w, h, h / 2, solid ? col : '#FFFFFF'); c.lineWidth = 1.5; c.strokeStyle = col; c.stroke(); text(c, t, x + w / 2, y + 0.6, px, solid ? '#fff' : col, 'center'); return w; }
    function headOf(c, k){
      var g = G, ill = k === 'ill', y = ill ? g.lane.well + 7 + g.lb / 2 : g.top + g.lb / 2 - 2, x0 = g.nar ? 7 : 16, x1 = (g.fw ? g.fx : g.W) - (g.nar ? 7 : 16), px = g.nar ? 13 : 15.5, m = meas(), o = coming(), nm = ill ? 'Ill' : 'Healthy', n = ill ? m.a : m.b, sub = o ? S.blind || S.q ? '' : X.n0(ill ? o.ill : o.well) + ' people' : S.heads ? '' : n + ' people'; text(c, nm, x0, y, px, ill ? ILL : WELL, 'left', 'rgba(255,255,255,.9)'); var x = x0 + wid(c, nm, px) + 8; if(sub && !(g.nar && o)){ text(c, sub, x, y + 0.5, px * 0.84, INK, 'left', 'rgba(255,255,255,.9)'); x += wid(c, sub, px * 0.84) + 10; }
      if(!S.heads) return; var p2 = g.nar ? 11 : g.x1 - g.x0 < 640 ? 12 : 13.5, sv = X.pct(o ? ill ? o.sens : o.spec : ill ? m.sens : m.spec) + '%', a, b; // left of the rope stand the missed and the cleared, right of it the found and the false alarms
      var good = o ? (ill ? 'sensitivity ' : 'specificity ') + sv : g.nar ? (ill ? 'found ' + m.tp + ' of ' + m.a : 'cleared ' + m.tn + ' of ' + m.b) + ' = ' + sv : (ill ? 'sensitivity: ' + m.tp + ' of ' + m.a + ' found = ' : 'specificity: ' + m.tn + ' of ' + m.b + ' cleared = ') + sv, bad = o ? S.q ? '' : X.n0(ill ? o.fn : o.fp) + (ill ? ' missed' : ' false alarms') : ill ? m.fn + ' missed' : m.fp + (m.fp === 1 ? ' false alarm' : ' false alarms'); a = ill ? bad : good; b = ill ? good : bad;
      var room = x1 - x - 10, full = wid(c, a, p2) + wid(c, b, p2) + p2 * 2.6 + 6; if(full > room) p2 *= room / full; if(a) pill(c, a, x, y, p2, ill ? ERR : WELL, 'left'); if(b) pill(c, b, x1, y, p2, ill ? ILL : ERR, 'right');
    }
    function signs(c){ var x = ropeX(A.c), g = G, y = g.nar ? 13 : 19, px = g.nar ? 12 : 14, x1 = g.fw ? g.fx : g.W, l = g.nar ? 'negative' : 'called negative', r = g.nar ? 'positive' : 'called positive', wl = wid(c, l, px) + 30, wr = wid(c, r, px) + 30; if(x - 14 > wl){ text(c, l, x - 28, y, px, '#33474D', 'right'); poly(c, [x - 22, y - 5, x - 14, y, x - 22, y + 5].map(function(v, i){ return i % 2 ? v : 2 * (x - 18) - v; }), '#33474D'); } if(x1 - x - 14 > wr){ rr(c, x + 28 - 5, y - px * 0.8, wid(c, r, px) + 10, px * 1.6, 5, '#FFD23E'); text(c, r, x + 28, y + 0.5, px, '#3A2800'); poly(c, [x + 12, y - 5, x + 20, y, x + 12, y + 5], '#8A6500'); } }
    function screen(c){ // the frame on the wall
      if(!S.frame) return; var g = G, x, y, w, h; if(g.fw){ x = g.fx + 14; y = 14; w = g.fw - 28; h = Math.min(g.ry - 14 - 38, S.frame === 'roc' ? w + 146 : w + 142); if(g.ry - 32 - h > 56) plant(c, x + w * 0.2, g.ry - 16, Math.min(76, g.ry - 32 - h)); if(g.ry - 32 - h > 56) stool(c, x + w * 0.66, g.ry - 12, 50); } else { x = 7; y = g.fy + 8; w = g.W - 14; h = g.fh - 15; } rr(c, x - 1, y + 3, w + 2, h + 1, 12, 'rgba(20,40,45,.3)'); rr(c, x, y, w, h, 12, '#33474D'); rr(c, x + 5, y + 5, w - 10, h - 10, 8, '#FBFDFD'); x += 5; y += 5; w -= 10; h -= 10; (S.frame === 'roc' ? curve : wait)(c, x, y, w, h);
    }
    function curve(c, x, y, w, h){
      var nar = !!G.fh, px = nar ? 12 : w < 200 ? 12 : 13.5, side = nar ? h - 32 : Math.min(w - 34, h - (w < 200 ? 142 : 128)), x0 = x + 26, y1 = nar ? y + 10 + side : y + 40 + side, y0 = y1 - side, i, P = A.roc, cur = P && [clampRoc(0), clampRoc(1)]; if(!P) return; function px2(p){ return [x0 + p[0] * side, y1 - p[1] * side]; }
      function clampRoc(j){ var q = clamp(A.c, 0, 11), a = Math.floor(q), b = Math.min(11, a + 1); return mix(P[a][j], P[b][j], q - a); }
      if(!nar) text(c, 'The ROC curve', x + w / 2, y + 19, px + 1.5, INK, 'center'); box(c, x0, y0, side, side, '#EEF4F4'); c.beginPath(); c.moveTo(x0, y1); for(i = 11; i >= 0; i--){ var q = px2(P[i]); c.lineTo(q[0], q[1]); } c.lineTo(x0 + side, y1); c.closePath(); c.fillStyle = '#CFE6F7'; c.fill();
      c.strokeStyle = 'rgba(40,60,70,.14)'; c.lineWidth = 1; for(i = 1; i < 4; i++){ c.beginPath(); c.moveTo(x0 + side * i / 4, y0); c.lineTo(x0 + side * i / 4, y1); c.moveTo(x0, y0 + side * i / 4); c.lineTo(x0 + side, y0 + side * i / 4); c.stroke(); } c.setLineDash([5, 5]); c.strokeStyle = '#7B8C93'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0 + side, y0); c.stroke();
      c.setLineDash([2, 4]); c.strokeStyle = '#5E88AC'; c.lineWidth = 1.6; path(function(){ return true; }); c.setLineDash([]); c.strokeStyle = '#1C5796'; c.lineWidth = 3; c.lineJoin = 'round'; path(function(i){ return S.seen[i] && S.seen[i + 1]; });
      function path(on){ for(var i = 0; i < 11; i++) if(on(i)){ var a = px2(P[i]), b = px2(P[i + 1]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
      if(!S.pts) for(i = 0; i < 12; i++) if(S.seen[i]){ var d = px2(P[i]); dot(c, d[0], d[1], 3, null, '#1C5796'); }
      c.strokeStyle = '#33474D'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x0 + side, y1); c.stroke(); c.save(); c.translate(x + 13, y1 - side / 2); c.rotate(-Math.PI / 2); var up = 'ill people found'; text(c, up, 0, 0, fitPx(c, up, side, px), ILL, 'center'); c.restore(); var ac = side < 180 ? 'false alarms' : 'false alarms among the healthy'; text(c, ac, x0 + side / 2, y1 + 13, fitPx(c, ac, side, px), WELL, 'center');
      if(S.mark != null){ var k = px2(P[S.mark]); c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(k[0], k[1], 9, 0, 7); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#B3182B'; c.stroke(); }
      if(S.pts) S.pts.forEach(function(p){ var k = px2(P[p.c]); dot(c, k[0], k[1], 5.5, null, '#fff'); dot(c, k[0], k[1], 4, null, '#1C5796'); var r = k[0] + 24 < x0 + side && k[1] + 12 < y1; text(c, p.n, k[0] + (r ? 11 : -11), k[1] + (r || k[1] - y0 < 24 ? 12 : -11), 14, '#123A66', 'center', '#fff'); });
      if(S.dot){ var e = px2(cur); if(!S.q || S.q.done) { c.setLineDash([3, 3]); c.lineWidth = 1.4; c.strokeStyle = '#B3182B'; c.beginPath(); c.moveTo(x0, e[1]); c.lineTo(e[0], e[1]); c.lineTo(e[0], y1); c.stroke(); c.setLineDash([]); } dot(c, e[0], e[1], 8, null, '#fff'); dot(c, e[0], e[1], 6, null, '#B3182B'); }
      var m = meas(), ar = X.area(S), T1 = S.q && !S.q.done && S.q.p.type === 'curve' ? [] : S.dot ? [[X.pct(m.sens) + '%', 'of the ill found', ILL], [X.pct(m.fpr) + '%', !nar && w < 200 ? 'healthy flagged' : 'of the healthy flagged', WELL], [X.f2(ar), S.q ? 'area under the curve' : ar < 0.505 ? 'area, a coin toss' : 'area, 1 is perfect', '#1C5796']] : [], tx = nar ? x0 + side + 12 : x + 12, ty = nar ? y0 + 14 : y1 + (h - (y1 - y) - 20) / 2 - 3, st = nar ? 44 : 23; if(!nar) ty = y1 + 38;
      T1.forEach(function(q, i){ var Y = ty + i * st, b = nar ? 17 : 15; text(c, q[0], tx, Y, b, q[2]); if(nar) text(c, q[1], tx, Y + 16, fitPx(c, q[1], x + w - tx - 8, 12), INK); else { var W0 = Math.max(wid(c, q[0], b), 38) + 7; text(c, q[1], tx + W0, Y + 0.5, fitPx(c, q[1], x + w - tx - W0 - 6, 13), INK); } });
      if(nar && !T1.length) text(c, 'The ROC curve', tx, y0 + 14, 13, INK);
    }
    function wait(c, x, y, w, h){ // 100 positive results as 100 people
      var o = coming(), nar = !!G.fh, none = share() == null, sign = S.neg ? 'called negative' : 'called positive', sc = S.neg ? '#33474D' : '#7A5600', top = nar ? 8 : 48, sz = nar ? h - 16 : Math.min(w - 20, h - 48 - 92), gx = nar ? x + 8 : x + (w - sz) / 2, gy = y + top, u = sz / 10, i, n = A.real; if(!nar){ text(c, 'Of 100 people', x + w / 2, y + 15, 14.5, INK, 'center'); text(c, sign, x + w / 2, y + 33, 14.5, sc, 'center'); }
      rr(c, gx - 3, gy - 3, sz + 6, sz + 6, 7, '#EEF4F4'); if(!none) for(i = 0; i < 100; i++){ var r = Math.floor(i / 10), q = i % 10, X0 = gx + (q + 0.5) * u, Y0 = gy + (r + 0.5) * u, t = S.blind ? 0 : clamp(n - i, 0, 1), col = S.blind ? '#A9B5BA' : t > 0.5 ? SHIRT.ill : SHIRT.well, pop = t > 0 && t < 1 ? 1 + Math.sin(t * Math.PI) * 0.25 : 1; mini(c, X0, Y0, u * 0.92 * pop, col, i); }
      var real = none ? '' : X.inHundred(share()), a = none ? 'Nobody' : S.blind ? '?' : real, b = none ? 'is positive' : 'are really ill', tx = nar ? gx + sz + 14 : x + 12, neg = o && o.npv != null && !S.blind && !S.neg ? X.pct(o.npv) + '% of the negative results are right' : '';
      if(nar){ var wd = x + w - tx - 8; text(c, 'Of 100 people', tx, y + 18, fitPx(c, 'Of 100 people', wd, 14), INK); text(c, sign, tx, y + 35, fitPx(c, sign, wd, 14), sc); text(c, a, tx, y + 66, fitPx(c, a, wd, 26), ILL); text(c, b, tx, y + 89, 14, INK); if(neg){ text(c, X.pct(o.npv) + '%', tx, y + 118, 15, WELL); text(c, 'of negative results', tx, y + 134, fitPx(c, 'of negative results', wd, 12), INK); text(c, 'are right', tx, y + 149, 12, INK); } }
      else { var Y = gy + sz + 24, big = 24, w1 = wid(c, a, big), w2 = wid(c, b, 14.5), all = w1 + 8 + w2, k = Math.min(1, (w - 16) / all), x2 = x + (w - all * k) / 2; text(c, a, x2, Y, big * k, ILL); text(c, b, x2 + (w1 + 8) * k, Y + 2, 14.5 * k, INK); if(neg){ var n1 = X.pct(o.npv) + '% of the negative', n2 = 'results are right'; text(c, n1, x + w / 2, Y + 28, fitPx(c, n1, w - 14, 13), WELL, 'center'); text(c, n2, x + w / 2, Y + 44, 13, WELL, 'center'); } }
    }
    function mini(c, x, y, u, col, i){ var sk = ['#F2C7A5', '#C98F63', '#8A5A3B', '#E5B089'][Math.floor(rnd(i, 9) * 4)], hr = ['#4A2F1E', '#22160F', '#7A5230'][Math.floor(rnd(i, 4) * 3)]; c.beginPath(); c.moveTo(x - u * 0.36, y + u * 0.46); c.lineTo(x - u * 0.33, y + u * 0.18); c.quadraticCurveTo(x - u * 0.3, y, x, y); c.quadraticCurveTo(x + u * 0.3, y, x + u * 0.33, y + u * 0.18); c.lineTo(x + u * 0.36, y + u * 0.46); c.closePath(); c.fillStyle = col; c.fill(); dot(c, x, y - u * 0.17, u * 0.215, u * 0.25, hr); dot(c, x, y - u * 0.12, u * 0.18, u * 0.2, sk); }
    function rail(c, q){ var g = G, r = g.r, x = g.nar ? 8 : 18, px = g.px, nm = g.nar && q.short || q.name, room = r[0] - x - 16; text(c, nm, x, r[1] - 8, fitPx(c, nm, room, px), INK); text(c, q.val(), x, r[1] + 9, fitPx(c, q.val(), room, px), q.col || '#1C5796'); rr(c, r[0] - 5, r[1] - 3, r[2] - r[0] + 10, 6, 3, '#C9AE78'); q.marks.forEach(function(m){ var mx = railX(q, m[0]); rr(c, mx - 1.5, r[1] - 7, 3, 14, 1.5, '#8A744A'); if(m[1]) text(c, m[1], clamp(mx, 0, g.W - wid(c, m[1], 12.5) / 2 - 5), r[1] + 28, 12.5, INK, 'center'); }); }
    function paint(){
      if(!G || !S.ill.length || !A.roc) return; var c = cx, g = G, x1 = g.fw ? g.fx - 3 : g.W; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var rx = ropeX(A.c); if(rx < x1){ c.fillStyle = 'rgba(255,196,40,.2)'; c.fillRect(rx, g.lane.well - g.lh * 0.42 + 3, x1 - rx, g.lh * 0.42 + 5); c.fillRect(rx, g.lane.well + g.lb + 6, x1 - rx, g.floor - g.lane.well - g.lb - 6); c.fillStyle = 'rgba(255,196,40,.28)'; c.fillRect(rx, g.floor + 2, x1 - rx, 21); }
      if(!g.nar && !g.fw && g.W > 700) plant(c, g.W - 40, g.lane.well - g.lh * 0.38, 58);
      ['well', 'ill'].forEach(function(k){ var L = A[k].map(function(b, i){ return [b, i]; }).sort(function(a, b){ return a[0].y - b[0].y || a[0].x - b[0].x; }); L.forEach(function(q){ person(c, k, q[0], q[1]); }); if(S.nums) for(var i = 0; i < 11; i++){ var n = S[k].filter(function(v){ return v === i; }).length; if(n){ var top = g.lane[k] - (Math.ceil(n / g.fit.a) - 1) * g.fit.dy - g.fit.h - 6; text(c, String(n), g.x0 + (i + 0.5) * g.cw, top, g.nar ? 12.5 : 14.5, k === 'ill' ? ILL : WELL, 'center', '#fff'); } } });
      signs(c); rope(c); headOf(c, 'well'); headOf(c, 'ill'); screen(c); if(g.rh) rail(c, R[S.tab === 'come' ? 'p' : 'test']);
    }

    /* ---- cues, tour, "?" */
    var cueR = K.cue(layer, { key: 'bst-ct-rope', text: 'Drag the rope', side: 'above', at: function(){ return G ? [ropeX(S.c), G.yk - 16] : [0, 0]; } }), cueP = K.cue(layer, { key: 'bst-ct-p', text: 'Drag: let more ill people come', side: 'above', at: function(){ return G ? [railX(R.p, S.p), G.r[1] - 16] : [0, 0]; } });
    function cueNow(){ (S.tab === 'come' ? cueP : cueR).show(); }
    var tour = K.tour({ key: 'bst-ct', label: 'Show me how', steps: [
      { id: 'rope', text: 'Drag the rope. Everyone past it is called positive. A plum edge marks a mistake.', target: function(){ return hRope.knob; } },
      { id: 'test', text: 'Now a better or a worse test, with the rope where it is.', target: function(){ return R.test.h.knob; } },
      { id: 'p', text: 'Same test, same rope. Let more ill people come in and watch the 100 positive results.', target: function(){ if(S.tab !== 'come') setTab('come'); return R.p.h.knob; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ setTab('rope'); pickSet('best'); } tour.start(true); }
    function show(){ knobs(); sync(); layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'ct-ref');
    function refHtml(){
      var rows = []; for(var c = 2; c <= 8; c++){ var m = X.measure(X.floor(3), c); rows.push([c + ' or more', X.pct(m.sens) + '%', X.pct(m.spec) + '%', X.pct(m.fpr) + '%', m.lrp ? X.f2(m.lrp) : 'none']); }
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Two groups, two numbers</h3><p><b>Sensitivity</b> looks at the ill only: found ÷ all ill. <b>Specificity</b> looks at the healthy only: cleared ÷ all healthy. Moving the rope raises one and lowers the other.</p>' +
        '<h3 class="ls-title-l">The good test at each rope</h3>' + T.dataTable(['Positive if', 'Sensitivity', 'Specificity', 'False alarms', 'LR+'], rows, 'LR+ is sensitivity ÷ (1 − specificity)') +
        '<h3 class="ls-title-l">The curve and its area</h3><p>Each place of the rope is one point: the share of ill people found (up) and of healthy people with a false alarm (across). The area is the chance that a random ill person scores higher than a random healthy one. Ties count as half. It is worked out from the people on the floor.</p>' +
        '<h3 class="ls-title-l">From a result to a chance</h3><p>Turn the chance before into odds, multiply by the likelihood ratio, and turn back with odds ÷ (1 + odds). Or picture 10,000 people and count.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All people and scores are invented. This is no test for you. High scores mean illness here. For some tests low scores do, as with iron, and then everything is turned around. In the second tab one figure stands for 100 people, so a few figures cannot show every percent. The numbers beside them are exact. The tool holds sensitivity and specificity still while the mix of people changes. In real life they can drift, because some places see people who are more ill.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ct-q'), det = el('div', 'ls-drill-det'), pick = null, keep = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function start(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, c: null }; }
    function newProblem(seed){ Z.cur = start(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, num = null, inp = null, typed = !p.options && !p.make, unit = p.pct ? '%' : ''; setQuiz(p, false); A.ill = []; A.well = []; A.roc = null; A.c = S.c;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'ct-form'), msg = el('div', 'ct-msg'), sol = el('ol', 'ct-sol'), act = el('div', 'ct-act'), ops = [], lab = { read: 'Percent', ratio: 'Likelihood ratio', after: 'Percent', pairs: 'Area' }[p.type]; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ if(q.done) return; msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); } q.touched = clear;
      if(typed){ num = el('label', 'ct-num', '<span class="ct-lab">' + lab + '</span><span class="ct-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">' + (unit ? '<span class="ct-u">%</span>' : '') + '</span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else if(p.options){ var fs = el('fieldset', 'ct-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ct-op', '<input type="radio" name="ct-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); } form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ct-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on2 = narrow() && (q.done || p.make), h = on2 ? below : card, l = (on2 && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); show();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : p.make ? S.c : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        var kt = typed ? p.pct ? X.pct(p.key / 100) : X.f2(p.key) : ''; if(typed){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } var right = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0] : null, ans = typed ? kt + unit : p.make ? 'the rope at ' + (shown || p.ok.indexOf(S.c) < 0 ? p.ok[0] : S.c) : right.t; if(p.make && !shown && p.pic.after) p.pic.after.c = S.c;
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (p.make && !shown ? 'T' + ans.slice(1) : ans) + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'ct-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('biostatistics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); setQuiz(p, true); knobs(); words(); kick(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cueR.hide(false); cueP.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(!keep) keep = { c: S.c, seen: S.seen }; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; if(keep){ S.c = keep.c; S.seen = keep.seen; keep = null; } A.ill = []; A.well = []; A.roc = null; setExplore(); show(); cueNow(); }
      if(user) T.event('biostatistics-tool-mode', { tool: SLUG, mode: m });
    }
    setExplore();
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ct-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = start(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cueNow();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    var wasShort = short(); window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); if(wasShort !== short()){ wasShort = short(); sync(); } layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__ct = { S: S, A: A, G: function(){ return G; }, settled: settled, come: coming };
  });
})();
