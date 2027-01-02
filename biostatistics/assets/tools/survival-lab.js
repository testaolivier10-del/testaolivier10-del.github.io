/* Survival Curve Lab (biostatistics/tools/survival-lab.html): docs/tools-v2-survival-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: an event cuts a step; whoever leaves cuts none, but makes every later step bigger.

   Ten people walk along the months on a path by a river, a lane each. An event is a stone they sit down on, leaving is a gate into the mist.
   Above them, on the same scale, a stone wall is the curve: each event cuts it down. S.L holds the people, S.now the month that has been
   reached. The wall, the chips, the lanes and the sentence all read these two; A holds only what is still moving toward them.
   Model: BstMath.survivalLab. People: assets/course/people/cast-*.webp (drawn: scripts/people/drawn). Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BstTools, M = window.BstMath, K = window.LevlKit2, X = M && M.survivalLab;
  if(!T || !X) return;
  var SLUG = 'survival-lab', esc = T.esc;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea, in the picture and in the words: the event, leaving, the median, the two groups, the two shortcuts
  var INK = '#1F2A33', EV = '#A93A12', LF = '#1C5796', MED = '#5B2A86', GA = '#0B6A5E', GB = '#9A4B00', DROP = '#A3206B', NEVER = '#0A6480';

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); }
  function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  function tree(c, x, y, h, i){ box(c, x - h * 0.04, y - h * 0.4, h * 0.08, h * 0.4, '#7A5636'); [[0, -0.7, 0.26, '#4E9150'], [-0.17, -0.55, 0.2, '#438246'], [0.17, -0.56, 0.2, '#5CA25C'], [0.03, -0.86, 0.17, '#6DB36A']].forEach(function(q){ dot(c, x + q[0] * h, y + q[1] * h, q[2] * h * (1 + (i % 3) * 0.08), null, q[3]); }); }
  function boulder(c, x, y, s, a){ // the event: a stone on the path. a: 0 to 1, how far it has come up
    c.save(); c.translate(x, y); c.scale(1, a); dot(c, 0, 0, s * 0.62, s * 0.13, 'rgba(30,20,10,.3)'); poly(c, [-s * 0.56, 0, -s * 0.5, -s * 0.36, -s * 0.24, -s * 0.6, s * 0.2, -s * 0.62, s * 0.48, -s * 0.4, s * 0.56, 0], '#B9512A'); poly(c, [-s * 0.5, -s * 0.36, -s * 0.24, -s * 0.6, s * 0.2, -s * 0.62, s * 0.02, -s * 0.4], '#E58A5C'); poly(c, [s * 0.02, -s * 0.4, s * 0.2, -s * 0.62, s * 0.48, -s * 0.4, s * 0.56, 0, s * 0.14, 0], '#8E3A1B'); c.restore();
  }
  function gate(c, x, y, h, open){ // leaving: two posts and a gate that swings open
    c.lineCap = 'round'; box(c, x - h * 0.34, y - h * 0.86, h * 0.1, h * 0.88, '#6B4526'); box(c, x + h * 0.3, y - h * 0.86, h * 0.1, h * 0.88, '#6B4526'); var w = h * 0.6 * mix(1, 0.34, open), x0 = x - h * 0.24, d = h * 0.14 * open; [0.7, 0.42, 0.16].forEach(function(q){ poly(c, [x0, y - h * q, x0 + w, y - h * q + d, x0 + w, y - h * q + d + h * 0.09, x0, y - h * q + h * 0.09], '#9A6A3C'); }); poly(c, [x0 + w - h * 0.07, y - h * 0.78 + d, x0 + w, y - h * 0.78 + d, x0 + w, y - h * 0.04 + d, x0 + w - h * 0.07, y - h * 0.04 + d], '#80552E');
  }
  // drawn people: standing (their legs are swung for a walk), sitting, and seen from behind
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null;
  var WHO = [['female2', 219, 74], ['adult', 240, 81], ['adult3', 243, 82], ['female', 220, 75], ['adult2', 245, 82]], POSE = { stand: 0, sit: 9, away: 11 };
  function pic(n){ var p = PIC[n]; if(!p){ p = PIC[n] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + 'cast-' + n + '.webp'; } return p.complete && p.naturalWidth ? p : null; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', tab: 'one', q: null, L: [], T: X.T1, sel: 1, now: X.T1, before: null, short: false, u: 'month', two: false, line: '' }, EX = {}, dpr = 1, font = 'sans-serif', bg = null, wall = null;
    function setOf(two, id){ var L = two ? X.SETS2 : X.SETS; return L.filter(function(k){ return k.id === id; })[0] || L[0]; }
    function fromSet(two, k){ return { two: two, set: k, L: X.copy(two ? k.a.concat(k.b) : k.L), T: two ? X.T2 : X.T1, now: two ? X.T2 : X.T1, sel: k.pick != null ? k.pick : two ? 6 : 1, before: null, short: false, u: two ? 'week' : 'month', line: k.say || '', free: two ? 'Still free of an attack' : 'Still free of a new stone', g: 'New drug', h: 'Old drug' }; }
    EX.one = fromSet(false, X.SETS[0]); EX.two = fromSet(true, X.SETS2[0]); var KEYS = Object.keys(EX.one);
    function load(o){ KEYS.forEach(function(k){ S[k] = o[k]; }); } function keep(){ if(!S.q) KEYS.forEach(function(k){ EX[S.tab][k] = S[k]; }); } load(EX.one);

    /* ---- the stage */
    var WHY = { one: 'Events cut steps. Leaving makes the later ones bigger', two: 'Share out every event by who is still at risk' };
    var stage = el('div', 'sv-stage'), head = K.head({ purpose: WHY.one, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'one', items: [{ value: 'one', label: 'One curve' }, { value: 'two', label: 'Two groups' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'sv-row'), pre = el('div', 'sv-pre'), seg = el('div', 'sv-seg'), acts = el('div', 'sv-acts');
    function rb(t, icon, fn){ var b = el('button', 'sv-b', (icon ? K.icon(icon) : '') + '<span>' + t + '</span>'); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bPlay = rb('Walk the months', 'play', function(){ first(); play(); use('play'); }), bShort = rb('Compare two shortcuts', '', function(){ first(); S.short = !S.short; S.before = null; keep(); sync(); words(); run(); use('shortcuts'); }); acts.appendChild(bPlay); acts.appendChild(bShort);
    seg.innerHTML = '<b class="sv-who"></b>'; var SB = {}; [['e', 'New stone'], ['l', 'Leaves']].forEach(function(k){ var b = el('button', 'sv-sb is-' + k[0], k[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.addEventListener('click', function(){ setKind(k[0] === 'e'); }); b.addEventListener('keydown', function(e){ if(/^Arrow/.test(e.key)){ e.preventDefault(); setKind(!S.L[S.sel].e); SB[S.L[S.sel].e ? 'e' : 'l'].focus(); } }); SB[k[0]] = b; seg.appendChild(b); }); seg.setAttribute('role', 'radiogroup');
    [pre, seg, acts].forEach(function(x){ row.appendChild(x); });
    var scene = el('div', 'sv-scene', '<svg class="sv-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sv-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'sv-below'); below.hidden = true;
    var cause = K.cause({ label: 'What this did to the curve' }), why = el('div', 'sv-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }
    function use(w){ T.event('biostatistics-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); }
    function editable(){ return !S.q; }

    /* ---- changing it */
    function pickSet(id){ var k = setOf(S.two, id); first(); halt(); load(fromSet(S.two, k)); keep(); A.fall = []; sync(); hEnd.value(S.L[S.sel].t); hNow.value(S.now); kick(); use('set-' + id); }
    function setTab(v){ if(S.tab === v) return; first(); keep(); halt(); S.tab = v; if(tabs.value() !== v) tabs.value(v); load(EX[v]); head.purpose(WHY[v]); A.fall = []; show(); tour.did('two'); use('tab-' + v); }
    function curveOf(L){ return X.km(L, S.T).S; }
    function select(i){ if(i === S.sel) return; S.sel = i; keep(); hEnd.value(S.L[i].t); sync(); paintSoon(); }
    function alter(fn){ // one person changes; the curve of before stays as a thin line
      var was = X.copy(S.L), hold = dragging && dragFrom ? dragFrom : was; fn(S.L[S.sel]); if(!S.two) S.before = X.same({ S: curveOf(hold) }, { S: curveOf(S.L) }) ? null : curveOf(hold); S.line = S.two ? '' : X.say(hold, S.L, S.sel, S.T, X.NAMES[S.sel]) || S.line; if(!S.two && S.now < S.T && S.L[S.sel].t > S.now) S.line = 'Month ' + S.L[S.sel].t + ' has not come yet. Walk the months to see what it does.'; S.short = false; first(); keep(); sync(); kick(); tour.did('drag');
    }
    function setKind(e){ var p = S.L[S.sel]; if(p.e === e) return; alter(function(p){ p.e = e; }); tour.did('kind'); use('kind'); }
    var dragging = false, dragFrom = null, off = 0;
    var oEnd, oNow, hEnd = K.handle(layer, oEnd = { key: 'bst-sv-end', label: 'Last month of the chosen person. Up and down choose another person, space switches between the event and leaving', chip: false, min: 1, max: X.T1, step: 1, value: 4,
      at: function(){ return G && editable() ? spot(S.sel) : null; }, pick: function(x){ return clamp(Math.round((x - off - G.x0) / (G.x1 - G.x0) * S.T), 1, S.T); },
      keys: function(v, k){ if(k === 'ArrowUp' || k === 'ArrowDown'){ select(clamp(S.sel + (k === 'ArrowUp' ? -1 : 1), 0, S.L.length - 1)); return S.L[S.sel].t; } // a value back, so that the page does not scroll
        if(k === ' ' || k === 'Enter'){ setKind(!S.L[S.sel].e); return S.L[S.sel].t; } },
      valuetext: function(){ var p = S.L[S.sel]; return p ? X.NAMES[S.sel] + ', ' + S.u + ' ' + p.t + ', ' + (p.e ? S.two ? 'attack' : 'new stone' : p.t === S.T ? 'still free when the study ends' : 'leaves') : ''; }, tag: function(){ return S.L[S.sel] ? X.mark(S.L[S.sel]) : ''; }, tagSide: function(){ return 'right'; },
      onStart: function(){ dragging = true; dragFrom = X.copy(S.L); }, onEnd: function(){ dragging = false; dragFrom = null; }, onInput: function(v){ alter(function(p){ p.t = v; }); } });
    var hNow = K.handle(layer, oNow = { key: 'bst-sv-now', quiet: true, label: 'How far the months have come', chip: false, min: 0, max: X.T1, step: 1, value: X.T1, at: function(v){ return G && editable() ? [xOf(v), G.yA + 5] : null; }, pick: function(x){ return clamp(Math.round((x - G.x0) / (G.x1 - G.x0) * S.T), 0, S.T); }, valuetext: function(v){ return S.u + ' ' + Math.round(v); }, onInput: function(v){ halt(); first(); goTo(v); tour.did('now'); } });
    layer.el.style.touchAction = 'pan-y'; scene.addEventListener('pointerdown', function(e){ // a press anywhere on a lane takes hold of that person
      if(!editable() || !G || e.button > 0 || e.target.closest('.tk2-knob')) return; var b = scene.getBoundingClientRect(), k = b.width / G.W || 1, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k, i = Math.floor((y - G.yL) / G.lh); if(i < 0 || i >= S.L.length || x < 0) return; first(); select(i); off = x - xOf(S.L[i].t); hEnd.grab(e); });
    hEnd.knob.addEventListener('pointerdown', function(e){ if(!G) return; var b = scene.getBoundingClientRect(), k = b.width / G.W || 1; off = (e.clientX - b.left) / k - xOf(S.L[S.sel].t); }, true);

    /* ---- the months go by */
    var P = { on: false, hold: 0 };
    function halt(){ P.on = false; paintPlay(); }
    function paintPlay(){ bPlay.innerHTML = K.icon(P.on ? 'pause' : 'play') + '<span>' + (P.on ? 'Pause' : 'Walk the ' + S.u + 's') + '</span>'; }
    function events(){ var o = {}; S.L.forEach(function(p){ if(p.e) o[p.t] = 1; }); return Object.keys(o).map(Number).sort(function(a, b){ return a - b; }); }
    function play(){ if(P.on){ halt(); return; } S.before = null; S.short = false; if(S.now >= S.T){ goTo(0); if(!K.reduced()) jump(); } if(K.reduced()){ var n = events().filter(function(t){ return t > S.now; })[0]; goTo(n || S.T); return; } P.on = true; P.hold = 0.4; paintPlay(); sync(); run(); }
    function goTo(v){ S.now = v; S.before = null; if(!S.two) S.line = nowLine(); keep(); if(!dragging) hNow.value(v); if(S.q) hNow.place(); kick(); }
    function nowLine(){ var t = Math.floor(S.now + 1e-6), R = X.km(S.L, S.T).rows, r = R.filter(function(x){ return x.t === t; })[0], l = S.L.map(function(p, i){ return !p.e && p.t === t && t < S.T ? X.NAMES[i] : ''; }).filter(Boolean); if(S.now >= S.T) return S.set ? S.set.say : ''; if(r) return 'Month ' + t + ': ' + r.n + ' at risk, and ' + r.d + (r.d > 1 ? ' get a new [[ev|stone]]. ' : ' gets a new [[ev|stone]]. ') + (r.n - r.d) + ' of ' + r.n + ' get past, so ' + X.pct(r.S0) + ' becomes ' + X.pct(r.S) + '.'; if(l.length) return 'Month ' + t + ': ' + l.join(' and ') + ' [[left|leave' + (l.length > 1 ? '' : 's') + ']]. No step, but fewer are at risk from now on.'; if(!t) return 'All ten set out. Nobody has a new stone yet.'; return P.on && S.line ? S.line : 'Month ' + t + ': nothing happens. The curve stays level.'; }

    /* ================================================================ layout */
    var G = null, SPR = {}; LOADED = function(){ SPR = {}; if(G) paint(); };
    function short(){ return window.innerWidth < 1240; } // too narrow for a row of examples
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, n = S.L.length, H = (S.two ? ph ? 106 : 80 : 44) + (ph ? 168 : 210) + (ph ? 60 : 66) + n * (ph ? 26 : 29) + 18; if(!S.q) H = Math.max(H, Math.min(ph ? 640 : 780, vh - 270)); scene.style.height = H + 'px'; }
    function xOf(t){ return G.x0 + (G.x1 - G.x0) * t / S.T; } function yOf(v){ return mix(G.y0, G.y1, v); }
    function base(i){ return G.yL + (i + 0.82) * G.lh; }
    function spot(i){ var p = S.L[i]; return p ? [xOf(p.t) + G.pw + 15, base(i) - G.lh * 0.34] : null; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var nar = W < 620, n = S.L.length, g = { W: W, H: H, nar: nar, top: S.two ? nar ? 100 : 74 : nar ? 42 : 46 }, rv = nar || H < 480 ? 16 : 24, low = !nar && H < 480, strip = nar ? 60 : low ? 56 : 66, room = H - g.top - strip - rv; g.lh = clamp(room * (low && S.two ? 0.66 : 0.6) / n, low ? 15 : 20, 36); g.yA = H - rv - g.lh * n - strip; g.yL = g.yA + strip; g.yR = H - rv; g.y0 = g.yA; g.y1 = g.top + 12; g.h = clamp(g.lh * 1.85, low ? 33 : 38, 64); g.pw = g.h * 0.5; g.x0 = nar ? 52 : 78; g.x1 = W - g.pw - (nar ? 48 : 64); g.px = nar ? 12 : W < 900 ? 13 : 14.5;
      G = g; bg = null; wall = null; SPR = {}; hEnd.place(); hNow.place(); jump(); if(cue.active()) cue.place(); paint();
    }

    /* ================================================================ what is still moving: the wall, the walkers, the piles */
    var A = { h: [], g: [[], []], p: [], ea: 0, eb: 0, fall: [], k: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function goalsOf(L){ var C = curveOf(L), n = Math.floor(S.now + 1e-6); return C.map(function(v, k){ return k <= n ? v : C[n]; }); }
    function parts(){ return [S.L.slice(0, 6), S.L.slice(6)]; }
    function goals(){ return S.two ? parts().map(goalsOf) : [goalsOf(S.L)]; }
    function lr(){ var p = parts(); return X.logrank(p[0], p[1], S.now); }
    function whereX(i){ return Math.min(S.now, S.L[i].t); }
    function done(i){ return S.L[i].t <= S.now + 1e-6; }
    function jump(){ var g = goals(), q = S.two ? lr() : null; A.g = g.map(function(x){ return x.slice(); }); A.p = S.L.map(function(p, i){ return { x: whereX(i), a: done(i) ? 1 : 0, e: p.e ? 1 : 0, ph: rnd(i, 4) * 6 }; }); if(q){ A.ea = q.ea; A.eb = q.eb; } A.fall = []; A.k = Math.floor(S.now); }
    function settled(){ if(P.on || A.fall.length) return false; var g = goals(); return g.every(function(L, j){ return A.g[j] && A.g[j].length === L.length && L.every(function(v, k){ return v === A.g[j][k]; }); }) && A.p.every(function(p, i){ return p.x === whereX(i) && p.a === (done(i) ? 1 : 0); }); }
    function kick(){ if(!G) return; if(K.reduced() || A.p.length !== S.L.length || A.g.length !== (S.two ? 2 : 1) || A.g[0].length !== S.T + 1) jump(); words(); hEnd.place(); run(); }
    function paintSoon(){ if(K.reduced() || !raf) paint(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(a, b, f, e){ var d = b - a; return Math.abs(d) < e ? b : a + d * f; }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ jump(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; if(last && !P.on && settled() && t - last < 30){ raf = requestAnimationFrame(tick); return; } last = t; now0 += dt;
      if(P.on){ if(P.hold > 0) P.hold -= dt; else { var was = S.now, stop = events().filter(function(q){ return q > was + 1e-6; })[0] || S.T, to = Math.min(S.now + dt * S.T / 9, S.T); if(to >= stop){ to = stop; P.hold = 0.75; } S.now = to; hNow.value(to); if(Math.floor(to) !== Math.floor(was) || to === stop){ if(events().indexOf(to) >= 0) crumble(to); if(!S.two) S.line = nowLine(); keep(); words(); } if(to >= S.T){ halt(); } } }
      goals().forEach(function(L, j){ var H = A.g[j]; L.forEach(function(v, k){ H[k] = near(H[k], v, Math.min(1, dt * 8), 0.002); }); });
      A.p.forEach(function(p, i){ var x = whereX(i), d = x - p.x, v = P.on || Math.abs(d) < 0.02 ? 99 : Math.max(5, Math.abs(d) * 7); p.mv = Math.abs(d) > 0.02 || P.on && P.hold <= 0 && !done(i); p.x = Math.abs(d) <= v * dt ? x : p.x + Math.sign(d) * v * dt; var on = done(i) && p.x === x; p.a = clamp(p.a + (on ? 1 : -1) * dt / 0.3, 0, 1); p.e = clamp(p.e + (S.L[i].e ? 1 : -1) * dt / 0.25, 0, 1); });
      if(S.two){ var q = lr(); A.ea = near(A.ea, q.ea, dt * 6, 0.005); A.eb = near(A.eb, q.eb, dt * 6, 0.005); }
      A.fall = A.fall.filter(function(f){ f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.w * dt; return f.y < G.yA + 4; }); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function crumble(t){ if(S.two) return; var r = X.rowAt(X.km(S.L, S.T), t); if(!r) return; for(var i = 0; i < 16; i++) A.fall.push({ x: xOf(t) + rnd(i, t) * Math.min(120, G.x1 - xOf(t) + 20), y: mix(yOf(r.S0), yOf(r.S), rnd(i, t + 3)), vx: 12 + rnd(i, 5) * 40, vy: -40 - rnd(i, 6) * 50, r: rnd(i, 7) * 6, w: (rnd(i, 8) - 0.5) * 12, s: 4 + rnd(i, 9) * 7, c: ['#C9C0B0', '#AFA594', '#DAD3C5'][i % 3] }); }

    /* ---- words and controls */
    function asked(){ return S.q && !S.q.done; }
    function words(){
      if(S.two && !S.q) S.line = X.sayTwo.apply(null, parts().concat([S.now])); if(!S.q) cause.say(S.short ? shortLine() : S.line);
      var C = S.two ? null : curveOf(S.L), n = Math.floor(S.now + 1e-6), m = S.two ? null : X.median(S.L, n); cv.setAttribute('aria-label', (S.two ? 'Two groups of six people' : 'Ten people') + ' walk along the ' + S.u + 's, with their survival curve above as a stone wall. ' + S.L.map(function(p, i){ return X.NAMES[i] + ' ' + X.mark(p); }).join(', ') + '. A plus sign means left early or still free at the end.' + (asked() || S.two ? '' : ' At ' + S.u + ' ' + n + ' the curve stands at ' + X.pct(C[n]) + '. ' + (m === null ? 'The median is not reached.' : 'Median: ' + S.u + ' ' + m + '.')));
      if(!S.q) say(cause.el.textContent);
    }
    function shortLine(){ var T = S.T, n = Math.floor(S.now + 1e-6), a = X.km(X.drop(S.L), T).S[n], b = X.km(X.never(S.L, T), T).S[n], c = curveOf(S.L)[n]; return S.L.every(function(p){ return p.e; }) ? 'Nobody has a plus sign, so both shortcuts give the same curve as the right way.' : 'Dropping everyone with a plus sign gives [[drop|' + X.pct(a) + ']]: too gloomy, the ones who did well are gone. Counting them as free to the end gives [[never|' + X.pct(b) + ']]: too rosy. The right way gives ' + X.pct(c) + '.'; }
    function sync(){
      var L = S.two ? X.SETS2 : X.SETS, sel = !S.q && short(); if(!S.q){ var id = S.set.id, foc = pre.contains(document.activeElement); pre.innerHTML = ''; if(sel){ var e = el('select', 'sv-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k.id === id ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Example'); e.addEventListener('change', function(){ pickSet(e.value); }); pre.appendChild(e); } else { pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Example'); L.forEach(function(k){ var b = el('button', 'sv-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k.id === id)); b.addEventListener('click', function(){ pickSet(k.id); }); pre.appendChild(b); }); } if(foc){ var f = pre.querySelector('select,[aria-pressed="true"]'); if(f) f.focus({ preventScroll: true }); } }
      var p = S.L[S.sel]; if(p){ seg.querySelector('.sv-who').textContent = X.NAMES[S.sel]; seg.setAttribute('aria-label', 'What happens to ' + X.NAMES[S.sel]); SB.e.textContent = S.two ? 'Attack' : 'New stone'; ['e', 'l'].forEach(function(k){ var on = p.e === (k === 'e'); SB[k].setAttribute('aria-checked', String(on)); SB[k].tabIndex = on ? 0 : -1; }); SB.l.textContent = p.t === S.T ? 'Still free' : 'Leaves'; }
      bShort.hidden = S.two; bShort.setAttribute('aria-pressed', String(S.short)); hEnd.hide(!editable()); hNow.hide(!editable()); paintPlay();
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, px, col, solid){ var w = wid(c, t, px) + px * 1.1, h = px * 1.6; rr(c, x, y - h / 2, w, h, h / 2, solid ? col : '#FFFDF6'); c.lineWidth = 1.8; c.strokeStyle = solid ? 'rgba(255,255,255,.9)' : col; c.stroke(); text(c, t, x + px * 0.55, y + 0.7, px, solid ? '#fff' : col); return w; }
    function line(c, p, col, w, dash){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.setLineDash(dash || []); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); }
    function drawBg(){ // sky, hills and trees behind the wall; the river bank with a lane for each person
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, x, b = G.yA; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = lin(c, 0, b, [[0, '#8CC8EC'], [0.75, '#DCEFF5'], [1, '#EAF4EC']]); c.fillRect(0, 0, W, b + 2);
      [['#BCD9D6', 0.5, 0.42, 0.9], ['#A3CDB0', 0.8, 0.27, 2.1], ['#86BC86', 1.1, 0.13, 4]].forEach(function(q, n){ var h = (b - G.top) * q[2]; c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, b + 2); for(x = 0; x <= W + 12; x += 12) c.lineTo(x, b - h - Math.sin(x * 0.006 * q[1] + q[3]) * h * 0.3 - Math.sin(x * 0.019 + n) * h * 0.1); c.lineTo(W, b + 2); c.closePath(); c.fill(); });
      for(i = 0, x = G.x0 + 20; x < W + 30; i++){ tree(c, x, b + 1, (G.nar ? 34 : 50) + rnd(i, 1) * (G.nar ? 18 : 30), i); x += (G.nar ? 26 : 44) + rnd(i, 2) * (G.nar ? 34 : 56); }
      c.fillStyle = lin(c, b, G.yR, [[0, '#7FB765'], [1, '#69A353']]); c.fillRect(0, b, W, G.yR - b); c.fillStyle = lin(c, b, b + 40, [[0, '#EFE6D2'], [1, '#D9CDB2']]); c.fillRect(0, b, W, G.nar ? 34 : 38); box(c, 0, b, W, 2.5, '#8D826D'); box(c, 0, b + (G.nar ? 34 : 38), W, 2, 'rgba(60,70,30,.35)');
      var st = S.T % 5 === 0 ? 5 : S.T % 3 === 0 ? 3 : 4; for(i = 0; i <= S.T; i++){ x = xOf(i); box(c, x - 0.8, b + 3, 1.6, i % st ? 6 : 10, '#6F644F'); if(i % st === 0) text(c, String(i), x, b + (G.nar ? 25 : 28), G.px, '#3E3626', 'center'); } text(c, S.u, 8, b + (G.nar ? 25 : 28), G.px, '#3E3626');
      for(i = 0; i < S.L.length; i++){ var y = G.yL + i * G.lh, g = S.two && i >= 6; box(c, 0, y, W, G.lh, i % 2 ? 'rgba(255,255,235,.10)' : 'rgba(30,60,20,.06)'); rr(c, G.x0 - 12, y + G.lh * 0.34, W - G.x0 + 40, G.lh * 0.62, G.lh * 0.24, '#CDAF79'); rr(c, G.x0 - 12, y + G.lh * 0.34, W - G.x0 + 40, G.lh * 0.5, G.lh * 0.22, '#E3CB9B'); for(x = 0; x < 26; x++) dot(c, G.x0 + rnd(x, i) * (W - G.x0), y + G.lh * (0.42 + rnd(x, i + 40) * 0.44), 1.3, 0.8, 'rgba(120,85,40,.35)'); if(g && i === 6) box(c, 0, y - 1, W, 2.5, 'rgba(255,255,255,.75)'); }
      c.fillStyle = lin(c, G.yR, H, [[0, '#4D9CC4'], [1, '#2F7DA8']]); c.fillRect(0, G.yR, W, H - G.yR); box(c, 0, G.yR - 2, W, 3, '#5B8A45'); return v;
    }
    function drawWall(){ // blocks of cut stone for the whole field; the curve is what is left of it
      var v = document.createElement('canvas'), w = G.x1 - G.x0 + 40, h = G.y0 - G.y1, c = v.getContext('2d'), r, x, k; v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); box(c, 0, 0, w, h, '#8F8575'); var bh = G.nar ? 13 : 17; for(r = 0; r * bh < h; r++){ x = -(r % 2) * bh * 1.1 - rnd(r, 3) * 9; for(k = 0; x < w; k++){ var bw = bh * (1.7 + rnd(k, r) * 1.1), t = rnd(k, r + 50), y = h - (r + 1) * bh; rr(c, x + 0.8, y + 0.8, bw - 1.6, bh - 1.6, 2.2, ['#CFC6B6', '#C2B8A6', '#D8D0C1', '#B8AE9C'][Math.floor(t * 4)]); box(c, x + 2, y + 1.4, bw - 4, 1.6, 'rgba(255,255,255,.4)'); box(c, x + 2, y + bh - 2.8, bw - 4, 1.4, 'rgba(70,58,40,.18)'); x += bw; } } return v;
    }
    function stairs(c, H, n0, n1){ c.beginPath(); c.moveTo(xOf(n0), G.y0); for(var k = Math.floor(n0); k < n1; k++){ var a = Math.max(n0, k), b = Math.min(n1, k + 1); c.lineTo(xOf(a), yOf(H[k])); c.lineTo(xOf(b), yOf(H[k])); } c.lineTo(xOf(n1), G.y0); c.closePath(); }
    function edge(H, n0, n1){ var o = [], k; for(k = Math.floor(n0); k < n1; k++){ var a = Math.max(n0, k), b = Math.min(n1, k + 1); if(!o.length || Math.abs(o[o.length - 1] - yOf(H[k])) > 0.01 || k === Math.floor(n0)) o.push(xOf(a), yOf(H[k])); o.push(xOf(b), yOf(H[k])); } if(n1 === S.T) o.push(xOf(S.T), yOf(H[S.T])); return o; }
    function paintWall(c, H, tint, edgeCol){
      if(!wall) wall = drawWall(); var w = G.x1 - G.x0 + 40, h = G.y0 - G.y1; [[0, S.now, 1], [S.now, S.T, 0.42]].forEach(function(q){ if(q[1] - q[0] < 1e-6) return; c.save(); c.globalAlpha = q[2]; stairs(c, H, q[0], q[1]); c.clip(); c.drawImage(wall, G.x0, G.y1, w, h); if(tint){ c.fillStyle = tint; c.fillRect(G.x0, G.y1, w, h); } for(var k = 1; k <= S.T; k++) if(H[k - 1] - H[k] > 0.004 && k <= q[1]){ var g = c.createLinearGradient(xOf(k) - 9, 0, xOf(k), 0); g.addColorStop(0, 'rgba(50,38,20,0)'); g.addColorStop(1, 'rgba(50,38,20,.42)'); c.fillStyle = g; c.fillRect(xOf(k) - 9, yOf(H[k - 1]), 9, yOf(H[k]) - yOf(H[k - 1])); } c.restore(); c.globalAlpha = q[2]; var e = edge(H, q[0], q[1]); line(c, e, edgeCol || '#4B4131', G.nar ? 3.4 : 4.4); if(!edgeCol) line(c, e.map(function(v, i){ return i % 2 ? v - 0.8 : v; }), '#F6F0E2', 1.6); c.globalAlpha = 1; });
    }
    function person(c, i, x, y, pose, h, walk, al){
      var w = WHO[(i * 2 + (S.two && i > 5 ? 1 : 0)) % 5], id = w[0] + pose, im = pic(w[0]); if(!im) return; var k = h / 322, sp = SPR[id]; if(!sp){ var cw = w[1], m = document.createElement('canvas'), d = m.getContext('2d'), half = document.createElement('canvas'), f = h * dpr / 322; m.width = Math.ceil(cw * f); m.height = Math.ceil(330 * f); d.imageSmoothingQuality = 'high'; if(f < 0.45){ half.width = Math.ceil(cw / 2); half.height = 165; var e = half.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(im, POSE[pose] * cw, 0, cw, 330, 0, 0, cw / 2, 165); d.drawImage(half, 0, 0, cw / 2, 165, 0, 0, cw * f, 330 * f); } else d.drawImage(im, POSE[pose] * cw, 0, cw, 330, 0, 0, cw * f, 330 * f); sp = SPR[id] = m; }
      var W = w[1] * k, H = 330 * k, ax = w[2] * k; c.save(); c.globalAlpha = al == null ? 1 : al; c.translate(x, y); if(pose !== 'sit') dot(c, 0, 0, h * 0.19, h * 0.045, 'rgba(25,25,15,.3)');
      if(walk == null){ c.drawImage(sp, -ax, -H, W, H); c.restore(); return; } var hip = -h * 0.47, sw = Math.sin(walk) * 0.34, bob = Math.abs(Math.cos(walk)) * h * 0.025; c.translate(0, -bob); // the same picture cut at the hip: two legs that swing, and the rest
      [[-1, -sw], [1, sw]].forEach(function(q){ c.save(); c.translate(0, hip); c.rotate(q[1]); c.beginPath(); c.rect(q[0] < 0 ? -W : -0.4, -2, W + 0.4, h); c.clip(); c.drawImage(sp, -ax, -H - hip, W, H); c.restore(); }); c.rotate(0.03); c.beginPath(); c.rect(-W, -H - 4, W * 2, H + 4 + hip + 2.5); c.clip(); c.drawImage(sp, -ax, -H, W, H); c.restore();
    }
    function lane(c, i){
      var p = S.L[i], a = A.p[i], y = base(i), xe = xOf(p.t), x = xOf(a.x), h = G.h, end = !p.e && p.t === S.T, still = K.reduced(), sel = editable() && i === S.sel, col = S.two ? i < 6 ? GA : GB : INK, yl = G.yL + i * G.lh;
      if(sel) rr(c, 3, yl + 1, G.W - 6, G.lh - 2, 7, 'rgba(255,255,255,.34)');
      if(S.two) rr(c, G.x0 - 4, yl + G.lh * 0.36, Math.max(0, x - G.x0 + 4), G.lh * 0.58, 4, i < 6 ? 'rgba(11,106,94,.3)' : 'rgba(170,88,10,.32)'); for(var f = 0, fx = G.x0 + 2; fx < x - 4; f++, fx += G.nar ? 7 : 9) dot(c, fx, y - G.lh * (f % 2 ? 0.02 : 0.17), G.nar ? 2.2 : 2.8, G.nar ? 1.2 : 1.5, S.two ? col : '#80531F'); // footprints: the way walked so far
      if(!end){ if(a.e < 1){ var g = c.createLinearGradient(xe, 0, xe + 90, 0); g.addColorStop(0, 'rgba(240,246,250,0)'); g.addColorStop(1, 'rgba(240,246,250,' + 0.82 * (1 - a.e) + ')'); c.fillStyle = g; c.fillRect(xe, yl + 1, G.W - xe, G.lh - 2); if(!still) for(var k = 0; k < 4; k++) dot(c, xe + 60 + ((k * 83 + now0 * 9 + i * 31) % Math.max(60, G.W - xe)), yl + G.lh * (0.35 + 0.3 * rnd(k, i)), 26, G.lh * 0.24, 'rgba(255,255,255,' + 0.3 * (1 - a.e) + ')'); } if(a.e > 0){ c.globalAlpha = a.e * 0.55; rr(c, xe + h * 0.3, yl + G.lh * 0.46, G.W - xe, G.lh * 0.52, 5, '#77B05E'); c.globalAlpha = 1; } }
      if(end){ box(c, xe - 1.5, yl, 3, G.lh, '#FFFFFF'); box(c, xe - 1.5, yl + (i % 2 ? 0 : G.lh / 2), 3, G.lh / 2, '#30363C'); }
      if(!end && a.e < 1){ c.globalAlpha = 1 - a.e; gate(c, xe + h * 0.34, y, h * 0.7, !p.e ? a.a : 0); c.globalAlpha = 1; } if(a.e > 0) boulder(c, xe, y + 1, h * 0.52, a.e);
      if(a.a > 0){ var pose = end ? 'stand' : p.e ? 'sit' : 'away'; person(c, i, pose === 'sit' ? x - h * 0.05 : x, pose === 'away' ? y - 1 : y, pose, h, null, a.a * (pose === 'away' ? 0.86 : 1)); } if(a.a < 1) person(c, i, x, y, 'stand', h, a.mv && !still ? now0 * 9 + a.ph : 0.5, 1 - a.a);
    }
    function tags(c, i){
      var p = S.L[i], yl = G.yL + i * G.lh, col = S.two ? i < 6 ? GA : GB : INK, sel = editable() && i === S.sel;
      var px = G.nar ? 11.5 : 13; text(c, X.NAMES[i], 8, yl + G.lh * 0.56, G.nar ? 12 : 14, S.two ? col === GA ? '#063F37' : '#5E2C00' : '#1D3012', 'left', 'rgba(240,250,225,.85)');
      if(!sel){ var q = spot(i), t = X.mark(p), w = wid(c, t, px) + (editable() ? 19 : 11); rr(c, q[0] - 9, q[1] - px * 0.78, w, px * 1.56, px * 0.78, '#FFFDF6'); c.lineWidth = 1.7; c.strokeStyle = p.e ? EV : LF; c.stroke(); text(c, t, q[0] - 9 + w / 2, q[1] + 0.6, px, p.e ? EV : LF, 'center'); if(editable()) [[q[0] - 5.5, -1], [q[0] - 9 + w - 3.5, 1]].forEach(function(z){ poly(c, [z[0], q[1] - 3, z[0] + 3 * z[1], q[1], z[0], q[1] + 3], p.e ? EV : LF); }); }
    }
    function board(c){ // two groups: what each got, and its fair share, slice by slice
      var q = lr(), half = G.W / 2, px = G.nar ? 12 : 14.5, hide = asked(), d = G.nar ? 7 : G.W < 760 ? 6.5 : 9; box(c, 0, 0, G.W, G.top - 8, 'rgba(255,253,246,.93)'); box(c, 0, G.top - 9, G.W, 2, '#C9BFA8'); box(c, half - 1, 8, 2, G.top - 24, '#DDD4BF');
      [[S.g, q.oa, A.ea, 'ea', GA, 12, q.ea], [S.h, q.ob, A.eb, 'eb', GB, half + 12, q.eb]].forEach(function(o){ var x = o[5], col = o[4], i, z = 0, k = o[6] ? o[2] / o[6] : 0, ny = G.nar ? 0 : Math.max(wid(c, S.g, 16), wid(c, S.h, 16)) + 14, y1 = G.nar ? 34 : 20, y2 = G.nar ? 57 : 46, bh = G.nar ? 13 : 16, x1 = x + ny; text(c, o[0], x, G.nar ? 13 : 32, G.nar ? 13.5 : 16, col); for(i = 0; i < o[1]; i++) boulder2(c, x1 + d + i * d * 2.25, y1, d, col); text(c, 'has ' + o[1], x1 + (o[1] ? o[1] * d * 2.25 + 6 : 0), y1, px, INK); if(hide) return;
        q.rows.forEach(function(r, n){ var w = r[o[3]] * k * d * 2.25; if(w > 0.4){ box(c, x1 + z, y2 - bh / 2, w, bh, n % 2 ? col : col === GA ? '#3C9384' : '#C6782C'); box(c, x1 + z + w - 1, y2 - bh / 2, 1, bh, 'rgba(255,255,255,.85)'); } z += w; }); var t = 'fair share ' + X.f1(o[6]); if(x1 - x + z + wid(c, t, px) + 20 > half - 12) text(c, t, x1, y2 + bh / 2 + 11, px, INK); else text(c, t, x1 + z + 7, y2 + 0.5, px, INK); });
    }
    function boulder2(c, x, y, d, col){ dot(c, x, y, d, null, col); dot(c, x - d * 0.25, y - d * 0.3, d * 0.5, d * 0.35, 'rgba(255,255,255,.35)'); }
    function chips(c){ // what each step did, in the sky just above it
      var R = X.km(S.L, S.T).rows.filter(function(r){ return r.t <= S.now + 1e-6; }).reverse(), px = G.nar ? 12 : 14, h = px * 1.6, used = [], H = A.g[0];
      R.forEach(function(r){ // to the right of its step; else to the left, over the old level; else higher; else without words
        var x = xOf(r.t), y1 = yOf(H[r.t]) - h / 2 - 6, y0 = yOf(H[r.t - 1]) - h / 2 - 6, best = null, near3 = function(w){ return [[x + 5, y1], [x + 5, y1 - 5], [x - w + 3, y0]]; }, far = function(w){ return [[x + 5, y1 - 11], [x - w + 3, y0 - 8], [x - w / 2, y0 - 12], [x - w + 3, y0 - 20], [x - w / 2, y0 - 26]]; }, k = (r.n - r.d) + ' of ' + r.n, sl = (r.n - r.d) + '/' + r.n;
        [[k + ' get past', near3], [k, near3], [sl, near3], [sl, far]].some(function(f, i){ if(!i && (G.nar || G.W < 760) || i === 1 && G.nar && R.length > 6) return false; var w = wid(c, f[0], px) + px * 1.1; return f[1](w).some(function(q){ var ok = q[0] + w < G.W - 3 && q[0] > G.x0 - 20 && q[1] - h / 2 > G.top - 9 && !used.some(function(u){ return q[0] < u[0] + u[2] + 1 && q[0] + w > u[0] - 1 && Math.abs(q[1] - u[1]) < h + 1; }); if(ok) best = [f[0], q[0], q[1], w]; return ok; }); });
        if(!best) return; used.push([best[1], best[2], best[3]]); pill(c, best[0], best[1], best[2], px, EV); });
    }
    function scale(c){ var q = S.q && S.q.p.pic.grid, k, px = G.nar ? 11.5 : 13.5; for(k = 0; k <= 10; k++){ var y = yOf(k / 10), big = k % 5 === 0; if(q) line(c, [G.x0 - 6, y, xOf(S.T), y], big ? 'rgba(20,30,40,.6)' : 'rgba(20,30,40,.28)', big ? 1.4 : 1); else if(big) line(c, [G.x0 - 7, y, G.x0, y], '#3A4148', 2); if(big || q && !G.nar && k % 1 === 0){ text(c, k * 10 + '%', G.x0 - 9, y - (k ? 0 : 5), big ? px : px - 2, INK, 'right', 'rgba(255,255,255,.85)'); } } }
    function paint(){
      if(!G) return; var c = cx, still = K.reduced(), i, hide = asked(); if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(0, 0, G.W, G.yA); c.clip(); for(i = 0; i < 4; i++){ var x = ((i * 0.29 * G.W + (still ? 20 : now0) * (4 + i)) % (G.W + 180)) - 90, y = G.top + (G.yA - G.top) * (0.08 + (i % 3) * 0.13), z = (G.nar ? 0.55 : 0.95) * (0.8 + (i % 3) * 0.2); [[0, 0, 13], [16, -7, 17], [34, -1, 14], [18, 4, 15]].forEach(function(q){ dot(c, x + q[0] * z, y + q[1] * z, q[2] * z, null, 'rgba(255,255,255,.85)'); }); } c.restore();
      if(S.two){ var gs = A.g, top = gs[0].map(function(v, k){ return Math.max(v, gs[1][k]); }), low = gs[0].map(function(v, k){ return Math.min(v, gs[1][k]); }); paintWall(c, top, 'rgba(255,255,255,.12)', 'rgba(0,0,0,0)'); [[gs[0], GA], [gs[1], GB]].forEach(function(q){ c.save(); c.globalAlpha = 0.2; c.fillStyle = q[1]; stairs(c, q[0], 0, S.now); c.fill(); c.restore(); }); [[gs[0], GA, 0], [gs[1], GB, 2.4]].forEach(function(q){ var e = edge(q[0], 0, S.now).map(function(v, i){ return i % 2 ? v + q[2] : v; }); if(e.length > 3){ line(c, e, '#FFFDF6', 7); line(c, e, q[1], 4); } if(S.now < S.T){ c.globalAlpha = 0.4; line(c, edge(q[0], S.now, S.T), q[1], 3); c.globalAlpha = 1; } }); }
      else paintWall(c, A.g[0]);
      scale(c);
      if(S.now < S.T || P.on){ var nx = xOf(S.now); line(c, [nx, G.y1 - 6, nx, G.yA + 4], 'rgba(255,255,255,.8)', 4); line(c, [nx, G.y1 - 6, nx, G.yA + 4], INK, 1.8); }
      if(!S.two){ var n = Math.floor(S.now + 1e-6), C = curveOf(S.L), m = X.median(S.L, n), px = G.nar ? 12 : 14;
        if(S.before && !S.short){ line(c, edge(S.before, 0, S.T), '#FFFFFF', 4); line(c, edge(S.before, 0, S.T), '#1F2A33', 2, [6, 5]); var bk = 0, bd = 0; S.before.forEach(function(v, k){ var d = Math.abs(v - C[k]); if(d > bd + 1e-6){ bd = d; bk = k; } }); if(bd > 0.02 && k0(bk) < S.T) text(c, 'before', Math.min(xOf(k0(bk)) - 4, G.x1 - 2), yOf(S.before[k0(bk)]) - 10, px, INK, 'right', 'rgba(255,255,255,.95)'); }
        if(!hide && !S.short && m !== null){ var ym = yOf(0.5), xm = xOf(m); line(c, [G.x0, ym, xm, ym, xm, G.y0 - 2], MED, 2.4, [5, 5]); pill(c, G.nar ? 'median ' + m : 'median: ' + S.u + ' ' + m, G.x0 + 7, ym + px * 1.05, px, MED, true); } else if(!hide && !S.short && S.now >= S.T){ line(c, [G.x0, yOf(0.5), xOf(S.T), yOf(0.5)], MED, 2, [5, 5]); pill(c, 'median not reached', G.x0 + 7, yOf(0.5) + px * 1.05, px, MED, true); }
        if(!hide && !S.short) chips(c); if(S.short && !hide) shorts(c, px);
        A.fall.forEach(function(f){ c.save(); c.translate(f.x, f.y); c.rotate(f.r); box(c, -f.s / 2, -f.s / 2, f.s, f.s * 0.8, f.c); c.restore(); });
        var ty = G.top / 2 - 1, tx = hide ? cap(S.u) + ' ' + n : cap(S.u) + ' ' + n + ': ' + X.pct1(C[n]), pz = G.nar ? 14 : 18, tw = wid(c, tx, pz) + pz * 1.1; pill(c, tx, G.W - tw - 6, ty, pz, INK, true); pill(c, S.free, 6, ty, Math.min(G.nar ? 13 : 16, (G.W - tw - 24) / wid(c, S.free, 1) * 0.92), INK);
      } else board(c);
      for(i = 0; i < S.L.length; i++) lane(c, i); for(i = 0; i < S.L.length; i++) tags(c, i);
      for(i = 0; i < G.W / 34 + 1; i++){ var wx = (i * 34 + (still ? 0 : now0 * 14)) % (G.W + 40) - 20, wy = G.yR + 6 + (i % 3) * (G.H - G.yR - 8) / 3; c.beginPath(); c.moveTo(wx - 9, wy); c.quadraticCurveTo(wx, wy - 3.5, wx + 9, wy); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); }
    }
    function k0(k){ while(k < S.T && Math.abs(S.before[k + 1] - S.before[k]) < 1e-9) k++; return Math.min(S.T, k + 1); }
    function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
    function shorts(c, px){ // both shortcuts beside the right way, each named at its end
      var T = S.T, n = Math.floor(S.now + 1e-6), h = px * 1.85, L = [[X.km(X.never(S.L, T), T).S, NEVER, G.nar ? '+ free to the end' : '+ counted as free to the end'], [X.km(X.drop(S.L), T).S, DROP, '+ dropped']], i;
      if(S.now > 0) L.forEach(function(q){ line(c, edge(q[0], 0, S.now), '#FFFDF6', 6); line(c, edge(q[0], 0, S.now), q[1], 3.2, [7, 6]); }); L = L.concat([[curveOf(S.L), INK, 'right way']]).sort(function(a, b){ return b[0][n] - a[0][n] || (a[2] === 'right way' ? -1 : 1); }); var Y = L.map(function(q){ return yOf(q[0][n]) - px * 1.05; });
      for(i = 1; i < 3; i++) Y[i] = Math.max(Y[i], Y[i - 1] + h); Y[2] = Math.min(Y[2], G.y0 - px * 0.95); for(i = 1; i >= 0; i--) Y[i] = Math.min(Y[i], Y[i + 1] - h);
      L.forEach(function(q, i){ var t = q[2] + ': ' + X.pct(q[0][n]), w = wid(c, t, px) + px * 1.1; pill(c, t, Math.min(Math.max(xOf(S.now) - w + (G.nar ? 30 : 0), G.x0 + 4), G.W - w - 4), Y[i], px, q[1], true); });
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'bst-sv-end', text: 'Drag Ben along the path', side: 'below', at: function(){ var p = G ? spot(S.sel) : [0, 0]; return [p[0], p[1] + 16]; } });
    var tour = K.tour({ key: 'bst-sv', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag Ben from month 4 to month 7. Ben makes no step, but now counts at month 6, so that step gets smaller.', target: function(){ return hEnd.knob; } },
      { id: 'kind', text: 'Now let Ben get a new stone instead of leaving. That cuts a step of its own.', target: function(){ return SB.e; } },
      { id: 'two', text: 'In “Two groups”, every event is shared out by who is still at risk. That is the log-rank test.', target: function(){ return tabs.el.querySelectorAll('button')[1] || tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ if(S.tab !== 'one') setTab('one'); load(fromSet(false, X.SETS[0])); keep(); show(); } tour.start(true); }
    function show(){ sync(); oEnd.max = oNow.max = S.T; hEnd.value(S.L[S.sel] ? S.L[S.sel].t : 1); hNow.value(S.now); [hEnd, hNow].forEach(function(h){ h.knob.setAttribute('aria-valuemax', String(S.T)); }); G = null; layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'sv-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">What you see</h3>' + T.dataTable(['In the picture', 'In the method'], [['Someone sits on a stone', 'an event: it cuts a step'], ['Someone goes through a gate', 'censored: left while still free, written 4+'], ['Someone stands at the post', 'censored: still free when the study ended'], ['Everyone still on the path', 'the number at risk'], ['The top of the wall', 'the survival curve S(t)']], 'What stands for what') +
        '<h3 class="ls-title-l">How a step is cut</h3><p>Just before an event, count who is at risk: n. If d of them have the event, the share that gets past is (n − d)/n. Multiply where the curve stands by this share. This is the Kaplan-Meier method. If someone leaves in the same month as an event, the event comes first, so the leaver still counts.</p><p>The <b>median</b> is the first month at which the curve is at 50% or lower. If it never gets there, the median is not reached.</p>' +
        '<h3 class="ls-title-l">Two groups</h3><p>At each event, a group’s fair share is its part of all who are at risk. Add these up and compare with what the group got. The log-rank test turns the gap into a p-value (one degree of freedom, with the usual variance). With as few people as here, that p-value is rough.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All people and numbers are invented, and times are whole months, weeks or days. Ten people are far too few for a firm answer: real curves come with a wide interval.</p><p>The method assumes that <b>leaving has nothing to do with the outcome</b>. If people leave because they feel worse, the curve is too rosy, and no formula repairs it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'sv-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function mini(S0){ var n = S0.length - 1, w = 132, h = 66, d = 'M4 ' + (h - 4), k; for(k = 0; k < n; k++) d += 'L' + (4 + k * (w - 8) / n).toFixed(1) + ' ' + (4 + (1 - S0[k]) * (h - 8)).toFixed(1) + 'L' + (4 + (k + 1) * (w - 8) / n).toFixed(1) + ' ' + (4 + (1 - S0[k]) * (h - 8)).toFixed(1); d += 'L' + (w - 4) + ' ' + (4 + (1 - S0[n]) * (h - 8)).toFixed(1); return '<svg class="sv-mini" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path d="' + d + 'L' + (w - 4) + ' ' + (h - 4) + 'Z" fill="currentColor" opacity=".18"/><path d="' + d.replace(/^M4 \d+L/, 'M') + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M4 ' + (h / 2) + 'H' + (w - 4) + '" stroke="currentColor" stroke-dasharray="3 4" opacity=".5"/><path d="M4 2V' + (h - 4) + 'H' + (w - 2) + '" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'; }
    function openQ(){
      var q = S.q, p = q.p, c = p.c; halt(); load({ two: !!p.pic.two, set: null, L: X.copy(q.done && p.after ? p.after : p.pic.L), T: p.pic.T, now: q.done ? endOf(p) : p.pic.now, sel: p.pic.pick == null ? -1 : p.pic.pick, before: null, short: false, u: c.u, line: '', free: 'Still ' + c.free, g: c.g, h: c.h });
      var typed = !p.options, num = null, inp = null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'sv-form'), msg = el('div', 'sv-msg'), sol = el('ol', 'sv-sol'), act = el('div', 'sv-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'sv-num', '<span class="sv-lab">' + ({ risk: 'People at risk', step: 'The curve goes to', read: 'Share', share: p.tot ? 'Expected' : 'Fair share' }[p.type]) + '</span><span class="sv-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'sv-ops' + (p.type === 'match' ? ' is-pics' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'sv-op', '<input type="radio" name="sv-op" value="' + o.key + '"' + (o.S ? ' aria-label="' + esc(o.t) + '"' : '') + '>' + (o.S ? mini(o.S) : '<span>' + X.cap(o.t) + '</span>')); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); } form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri sv-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); show();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        var kt = typed ? p.whole ? String(p.key) : p.type === 'read' ? X.pct(p.key) : p.tot ? M.fixed(p.key, 2) : M.fixed(p.key, 3) : ''; if(typed){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        var ans = typed ? (p.type === 'read' ? 'About ' : '') + kt + (p.type === 'step' ? ', or ' + X.pct(p.key) : '') : p.type === 'match' ? 'This is their curve' : X.cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t); Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'sv-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('biostatistics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); after(p); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function endOf(p){ return /risk|step|shortcut/.test(p.type) || p.type === 'share' && !p.tot ? p.at : p.pic.T; }
    function after(p){ // the picture runs on from the question to the answer
      if(p.after){ var b = curveOf(S.L); S.L = X.copy(p.after); S.before = X.same({ S: b }, { S: curveOf(S.L) }) ? null : b; kick(); return; } var to = endOf(p); S.short = p.type === 'shortcut'; if(K.reduced() || S.now >= to){ S.now = to; kick(); return; } P.on = false; var t0 = 0, a = S.now, d = Math.min(2600, 500 + (to - a) * 120), q = S.q; function go(t){ if(S.q !== q) return; if(!t0) t0 = t; var u = clamp((t - t0) / d, 0, 1); S.now = u === 1 ? to : mix(a, to, u); run(); if(u < 1) requestAnimationFrame(go); else words(); } requestAnimationFrame(go);
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); if(!S.q) keep(); halt(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; load(EX[S.tab]); show(); cue.show(); }
      if(user) T.event('biostatistics-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'sv-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    var wasNar = short(); window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); if(wasNar !== short()){ wasNar = short(); sync(); } layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__sv = { S: S, A: A, G: function(){ return G; }, settled: settled, spot: spot, xOf: xOf, curve: function(){ return curveOf(S.L); } };
  });
})();
