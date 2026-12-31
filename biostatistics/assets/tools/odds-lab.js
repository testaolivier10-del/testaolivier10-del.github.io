/* Odds Lab (biostatistics/tools/odds-lab.html): docs/tools-v2-odds-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: one odds ratio means a smaller and smaller risk ratio as the outcome gets common.

   A shore with two flocks, one that met a germ and one that did not. Ill birds sit down on nests. Tab 1 follows both flocks: the knob makes the illness
   more common while the odds ratio is held, and on the ruler below the risk ratio slides toward 1. Tab 2 starts from 20 ill birds: the knob adds healthy
   birds, the made up "risks" slide about, and the odds ratio stands still.
   S.t holds the birds that are drawn, S.v the exact numbers; A holds what is still moving. Heads, ruler and sentence all read S.
   Model: BstMath.oddsLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BstTools, M = window.BstMath, K = window.LevlKit2, X = M && M.oddsLab;
  if(!T || !X) return;
  var SLUG = 'odds-lab', esc = T.esc;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1F2A33', RISK = '#1B5FA8', ODDS = '#8A2F86', ILL = '#A8431A'; // a share of all, ill against well, ill

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); c.fillStyle = col; c.fill(); }
  function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

  var LOOK = { gulls: ['#FFFFFF', '#9BAAB8', '#FFFFFF', '#F2A81D', ''], terns: ['#FAFCFF', '#B9C6D2', '#FFFFFF', '#E2542C', '#23272E'], ducks: ['#D9C3A2', '#94724C', '#2E7355', '#E9BE35', ''] };
  function bird(c, x, y, s, ill, i, dip, kind){ // y: the ground; s: how tall a standing bird is. ill 0 stands, 1 sits on a nest
    var L = LOOK[kind] || LOOK.gulls, d = rnd(i, 3) > 0.5 ? 1 : -1, leg = s * 0.2 * (1 - ill), by = y - leg - s * mix(0.24, 0.2, ill), col = hex(L[0], '#F3AE84', ill * 0.85), wing = hex(L[1], '#BF6A42', ill * 0.8); c.save(); c.translate(x, 0); c.scale(d, 1); dot(c, 0, y, s * 0.36, s * 0.07, 'rgba(70,50,20,.25)');
    if(leg > 0.6){ c.strokeStyle = '#D98A1E'; c.lineWidth = Math.max(1, s * 0.045); c.beginPath(); c.moveTo(-s * 0.05, y - leg - s * 0.08); c.lineTo(-s * 0.05, y); c.lineTo(s * 0.03, y); c.moveTo(s * 0.09, y - leg - s * 0.08); c.lineTo(s * 0.09, y); c.lineTo(s * 0.17, y); c.stroke(); }
    var hx = s * mix(0.27, 0.22, ill), hy = by - s * mix(0.33, 0.17, ill) + dip * s * 0.42, hr = s * 0.135; if(dip) hx += s * 0.1 * dip;
    poly(c, [-s * 0.28, by - s * 0.08, -s * 0.52, by - s * 0.02 + ill * s * 0.05, -s * 0.28, by + s * 0.1], wing); c.beginPath(); c.moveTo(s * 0.02, by - s * 0.17); c.quadraticCurveTo(hx - s * 0.08, hy - hr * 0.6, hx, hy - hr * 0.8); c.lineTo(hx + hr * 0.7, hy + hr * 0.5); c.quadraticCurveTo(s * 0.36, by, s * 0.24, by + s * 0.1); c.closePath(); c.fillStyle = col; c.fill(); dot(c, 0, by, s * 0.33, s * 0.19, col); dot(c, s * 0.02, by + s * 0.08, s * 0.26, s * 0.1, 'rgba(90,70,50,.12)');
    c.beginPath(); c.moveTo(s * 0.17, by - s * 0.09); c.quadraticCurveTo(-s * 0.05, by - s * 0.24, -s * 0.44, by - s * 0.02); c.quadraticCurveTo(-s * 0.1, by + s * 0.14, s * 0.17, by - s * 0.09); c.fillStyle = wing; c.fill(); dot(c, hx, hy, hr, null, hex(L[2], '#F3AE84', ill * (kind === 'ducks' ? 0.45 : 0.85)));
    if(L[4]){ c.beginPath(); c.arc(hx, hy, hr * 1.02, Math.PI * 1.02, Math.PI * 1.98); c.fillStyle = L[4]; c.fill(); } poly(c, [hx + hr * 0.75, hy - hr * 0.35, hx + hr * 2.2, hy + hr * 0.2, hx + hr * 0.7, hy + hr * 0.55], L[3]);
    if(s > 13){ if(ill > 0.5){ c.strokeStyle = '#4A2A1A'; c.lineWidth = Math.max(0.9, s * 0.03); c.beginPath(); c.moveTo(hx + hr * 0.1, hy - hr * 0.1); c.lineTo(hx + hr * 0.6, hy + hr * 0.02); c.stroke(); } else dot(c, hx + hr * 0.32, hy - hr * 0.12, Math.max(0.8, s * 0.028), null, L[4] ? '#FFFFFF' : '#1B1B22'); }
    if(ill > 0.05){ c.globalAlpha *= ill; c.beginPath(); c.ellipse(0, y - s * 0.03, s * 0.42, s * 0.13, 0, 0, Math.PI); c.lineTo(-s * 0.42, y - s * 0.08); c.closePath(); c.fillStyle = '#8F6A36'; c.fill(); if(s > 12){ c.strokeStyle = '#C89F5D'; c.lineWidth = Math.max(0.8, s * 0.028); for(var k = 0; k < 4; k++){ c.beginPath(); c.moveTo(-s * 0.4 + k * s * 0.2, y - s * 0.07); c.lineTo(-s * 0.2 + k * s * 0.19, y + s * 0.05); c.stroke(); } } } c.restore();
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, tab: 'follow', p: 10, or: 8, a: 12, k: 2, set: { follow: 'ten', cases: 'pigeon' }, t: null, v: null, kind: 'gulls', hide: [false, false], one: false, cases: false, on: '', off: '', full: true }, dpr = 1, font = 'sans-serif';
    function setExplore(){ // what is set in Explore, drawn and exact
      S.kind = 'gulls'; S.hide = [false, false]; S.one = false; S.full = true; S.on = 'Met the germ'; S.off = 'Did not meet it'; S.cases = S.tab === 'cases';
      if(S.cases){ var m = X.cases(S.a, S.k); S.t = m.t; S.v = { p1: m.r1, p0: m.r0, or: m.or, rr: m.rr }; } else { var f = X.flock(S.p / 100, X.orAt(S.or)); S.t = f.draw; S.v = { p1: f.p1, p0: f.p0, or: f.or, rr: f.rr }; }
    }
    function setQuiz(p, done){ var c = p.pic, t = done && c.after || c.t, e = done ? c.exact : c.exact0 || (c.hide[0] ? null : c.exact), m; S.kind = p.text.match(/gulls|terns|ducks/)[0]; S.t = t; S.one = !!c.one; S.cases = c.cases; S.on = c.one ? 'The flock' : c.on; S.off = c.off; S.hide = done && p.answer !== 'cant' ? [false, false] : c.hide; S.full = !!done && p.answer !== 'cant'; if(e) S.v = { p1: e[0], p0: e[1], or: X.odds(e[0]) / X.odds(e[1]), rr: e[0] / e[1] }; else if(S.one) S.v = { p1: t.a / (t.a + t.b) }; else if(S.hide[0]) S.v = { p0: t.c / (t.c + t.d) }; else { m = X.measures(t); S.v = { p1: m.r1, p0: m.r0, or: m.or, rr: m.rr }; } }

    /* ---- the stage */
    var stage = el('div', 'od-stage'), head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'follow', items: [{ value: 'follow', label: 'Follow two flocks' }, { value: 'cases', label: 'Start from the ill birds', short: 'Start from the ill' }], onChange: function(v){ setTab(v); use('tab-' + v); } });
    var row = el('div', 'od-row'), pre = el('div', 'od-pre'); row.appendChild(tabs.el); row.appendChild(pre);
    var scene = el('div', 'od-scene', '<svg class="od-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="od-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'od-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the two ratios say' }), why = el('div', 'od-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }
    function use(w){ T.event('biostatistics-tool-use', { tool: SLUG, what: w }); }
    function first(){ cueP.hide(true); cueK.hide(true); }
    function change(){ first(); setExplore(); sync(); words(); kick(); }
    // the four knobs: two for each tab
    var R = {
      p: { tab: 'follow', row: 0, min: 1, max: 90, get: function(){ return S.p; }, set: function(v){ S.p = v; }, name: 'Ill without the germ', short: 'Ill without it', val: function(){ return S.p + ' in 100'; }, marks: [[1, '1'], [15, ''], [30, '30'], [45, ''], [60, '60'], [75, ''], [90, '90']], aria: 'How many in 100 fall ill without the germ', vt: function(v){ return v + ' in 100'; } },
      or: { tab: 'follow', row: 1, min: 0, max: 12, get: function(){ return S.or; }, set: function(v){ S.or = v; }, name: 'Odds ratio', val: function(){ return 'held at ' + X.r2(X.orAt(S.or)); }, col: ODDS, marks: X.ORS.map(function(o, i){ return [i, [0, 3, 5, 7, 9, 12].indexOf(i) < 0 ? '' : String(o)]; }), aria: 'The odds ratio that is held', vt: function(v){ return 'odds ratio ' + X.r2(X.orAt(v)); } },
      k: { tab: 'cases', row: 0, min: 1, max: 10, get: function(){ return S.k; }, set: function(v){ S.k = v; }, name: 'Healthy birds picked', short: 'Healthy birds', val: function(){ return S.k + ' for each ill one'; }, sval: function(){ return S.k + ' per ill one'; }, marks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function(i){ return [i, String(i)]; }), aria: 'Healthy birds picked for each ill one', vt: function(v){ return v + ' for each ill one'; } },
      a: { tab: 'cases', row: 1, min: 2, max: 18, get: function(){ return S.a; }, set: function(v){ S.a = v; }, name: 'Ill, met the germ', val: function(){ return S.a + ' of the 20'; }, col: ILL, marks: [2, 4, 6, 8, 10, 12, 14, 16, 18].map(function(i){ return [i, i % 4 === 2 ? String(i) : '']; }), aria: 'How many of the 20 ill birds met the germ', vt: function(v){ return v + ' of 20'; } }
    };
    Object.keys(R).forEach(function(id){ var q = R[id]; q.h = K.handle(layer, { key: 'bst-od-' + id, quiet: !!q.row, label: q.aria, chip: false, min: q.min, max: q.max, step: 1, value: q.get(), at: function(v){ return G && !S.q && S.tab === q.tab ? [railX(q, v), G.r[q.row][1]] : null; }, pick: function(x){ var r = G.r[q.row]; return clamp(Math.round(q.min + (x - r[0]) / (r[2] - r[0]) * (q.max - q.min)), q.min, q.max); }, valuetext: q.vt, onInput: function(v){ q.set(v); change(); tour.did(id); }, onEnd: function(){ use(id); } }); });
    function railX(q, v){ var r = G.r[q.row]; return mix(r[0], r[2], (v - q.min) / (q.max - q.min)); }
    function knobs(){ Object.keys(R).forEach(function(id){ R[id].h.hide(!!S.q || S.tab !== R[id].tab); R[id].h.value(R[id].get()); }); }
    function pickSet(id){ var k = X.SETS[S.tab].filter(function(x){ return x.id === id; })[0]; S.set[S.tab] = id; if(S.tab === 'cases'){ S.a = k.a; S.k = k.k; } else { S.p = k.p; S.or = k.or; } knobs(); change(); use('set-' + id); }
    function setTab(v){ if(S.tab === v) return; first(); S.tab = v; tabs.value(v); setExplore(); knobs(); sync(); words(); refHtml(); kick(); }

    /* ================================================================ layout */
    var G = null;
    function narrow(){ return window.innerWidth < 1000; } function short(){ return window.innerWidth < 1100; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 700, H = ph ? S.q ? 480 : 600 : S.q ? 440 : 600; if(!S.q && !ph) H = Math.max(H, Math.min(700, vh - 280)); scene.style.height = H + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !S.t) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight), key = [w, H, !!S.q, S.one].join(); if(w < 240 || H < 160) return; if(!force && G && G.key === key) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); if(cv.width !== Math.round(w * dpr) || cv.height !== Math.round(H * dpr)){ cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); } cv.style.width = w + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + H); svg.setAttribute('width', w); svg.setAttribute('height', H);
      var nar = w < 700, g = { key: key, W: w, H: H, nar: nar, hh: nar ? 45 : 62, rh: S.q ? 0 : w >= 900 ? 60 : 108, lh: S.one ? 0 : 86 }; g.ry = H - g.rh; g.ly = g.ry - g.lh; g.f = S.one ? [[0, 0, w, g.ly]] : nar ? [[0, 0, w, g.ly / 2], [0, g.ly / 2, w, g.ly / 2]] : [[0, 0, w / 2, g.ly], [w / 2, 0, w / 2, g.ly]]; g.px = nar ? 12 : w < 900 ? 13 : 14.5;
      var one = g.rh > 70, lb = nar ? 132 : 176; g.r = one ? [[lb, g.ry + 22, w - 26], [lb, g.ry + 74, w - 26]] : [[196, g.ry + 23, w * 0.53], [w * 0.53 + 176, g.ry + 23, w - 34]]; g.lx = [nar ? 8 : 16, one ? nar ? 8 : 16 : w * 0.53 + 46]; g.l0 = nar ? 18 : Math.max(40, w * 0.09); g.l1 = w - g.l0; G = g; Object.keys(R).forEach(function(id){ R[id].h.place(); }); if(cueP.active()) cueP.place(); if(cueK.active()) cueK.place(); jump(); paint();
    }
    function lx(v){ var a = Math.log(0.15), b = Math.log(13); return mix(G.l0, G.l1, clamp((Math.log(clamp(v, 0.01, 100)) - a) / (b - a), 0, 1)); }
    function count(j){ return j ? [S.t.c, S.t.d] : [S.t.a, S.t.b]; }
    // what the picture is showing at this moment: while the birds are still sitting down, the labels and the line read these,
    // so nothing on screen names a number the flock has not reached yet (rule 14)
    function drawnCount(j){ var L = A.b[j].filter(function(b){ return !b.out && b.al > 0.5; }), ill = 0; L.forEach(function(b){ if(b.ill >= 0.5) ill++; }); return [ill, L.length - ill]; }
    function moving(){ return !K.reduced() && !!A.g && !settled(); }
    function grid(){ // one bird size for both flocks: as large as the larger flock allows. Column by column, the ill first
      var n = Math.max(S.t.a + S.t.b, S.one ? 1 : S.t.c + S.t.d, S.one ? 1 : 40), f = G.f[0], w = f[2] - (G.nar ? 12 : 34), h = f[3] - G.hh - (G.nar ? 6 : 14), best = null; for(var r = 1; r <= 14; r++){ var co = Math.ceil(n / r), z = Math.min(w / co / 1.02, h / r / 0.98); if(!best || z > best.z) best = { z: z, r: r, co: co }; } best.z = Math.min(best.z, 74); best.dx = Math.min(w / best.co, best.z * 1.35); best.dy = Math.min(h / best.r, best.z * 1.3); best.w = w; best.h = h; return best;
    }

    /* ================================================================ what is still moving */
    var A = { b: [[], []], z: 0, rr: 0, or: 0, show: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function goalR(){ var ok = S.full && !S.one && S.v.or != null; return { rr: ok ? Math.log(S.v.rr) : A.rr, or: ok ? Math.log(S.v.or) : A.or, show: ok ? 1 : 0 }; }
    function aim(now){
      var g = grid(), j, i; A.g = g; for(j = 0; j < (S.one ? 1 : 2); j++){ var q = count(j), n = q[0] + q[1], L = A.b[j], f = G.f[j], x0 = f[0] + (f[2] - g.dx * g.co) / 2, y0 = f[1] + G.hh + (g.h - g.dy * g.r) / 2 + (G.nar ? 2 : 6);
        for(i = 0; i < Math.max(n, L.length); i++){ var b = L[i]; if(i >= n){ b.out = true; b.ta = 0; b.ty = b.y - 70; continue; } var tx = x0 + (Math.floor(i / g.r) + 0.5) * g.dx, ty = y0 + (i % g.r + 0.94) * g.dy; if(!b){ b = L[i] = { x: tx, y: ty - 60 - rnd(i, 2) * 40, al: 0, ill: 0 }; } b.out = false; b.tx = tx; b.ty = ty; b.ta = 1; b.ti = i < q[0] && !S.hide[j] ? 1 : 0; } if(now) A.b[j] = L.filter(function(b){ return !b.out; }); }
      if(S.one) A.b[1] = [];
    }
    function near(b){ return b.out ? b.al === 0 : b.x === b.tx && b.y === b.ty && b.al === b.ta && b.ill === b.ti; }
    function move(f, now){ [0, 1].forEach(function(j){ A.b[j].forEach(function(b){ if(now){ if(!b.out){ b.x = b.tx; b.ill = b.ti; } b.y = b.ty; b.al = b.ta; return; } if(b.out) b.tx = b.x, b.ti = b.ill; ['x', 'y', 'al', 'ill'].forEach(function(k){ var t = b[{ x: 'tx', y: 'ty', al: 'ta', ill: 'ti' }[k]], e = k === 'x' || k === 'y' ? 0.3 : 0.012; if(Math.abs(b[k] - t) < e) b[k] = t; else b[k] += (t - b[k]) * f; }); }); if(A.b[j].some(function(b){ return b.out && b.al === 0; })) A.b[j] = A.b[j].filter(function(b){ return !(b.out && b.al === 0); }); });
      if(now || !A.z || Math.abs(A.z - A.g.z) < 0.05) A.z = A.g.z; else A.z += (A.g.z - A.z) * f; var t = goalR(); if(A.show === 0 && t.show){ A.rr = 0; A.or = 0; } ['rr', 'or', 'show'].forEach(function(k){ if(now || Math.abs(A[k] - t[k]) < 0.002) A[k] = t[k]; else A[k] += (t[k] - A[k]) * f; }); }
    function settled(){ var t = goalR(); return !!A.g && A.z === A.g.z && A.rr === t.rr && A.or === t.or && A.show === t.show && A.b.every(function(L){ return L.every(near); }) && A.b[0].length === S.t.a + S.t.b; }
    function jump(){ if(!G) return; aim(true); move(1, true); }
    function kick(){ if(!G) return; if(K.reduced()) jump(); else aim(); Object.keys(R).forEach(function(id){ R[id].h.place(); }); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ jump(); paint(); return; } if(last && settled() && t - last < 32){ raf = requestAnimationFrame(tick); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; move(Math.min(1, dt * 7), false); if(tag() !== lineTag) words(); paint();
      if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    var lineTag = '';
    function tag(){ var q0 = drawnCount(0), q1 = drawnCount(1); return [q0[0], q0[1], q1[0], q1[1], settled()].join(','); }

    /* ---- words and controls */
    function words(){
      var mov = moving(); lineTag = tag();
      if(!S.q){ cause.say(mov ? busyLine() : S.tab === 'cases' ? X.sayCases(S.a, S.k) : X.sayFlock(S.p / 100, X.orAt(S.or))); if(!mov) say(cause.el.textContent); }
      var L = [0].concat(S.one ? [] : [1]).map(function(j){ var q = mov ? drawnCount(j) : count(j); return (j ? S.off : S.on) + ': ' + (S.hide[j] ? q[0] + q[1] + ' ' + S.kind + ', not said how many are ill' : q[0] + ' ill and ' + q[1] + ' well'); }); cv.setAttribute('aria-label', L.join('. ') + '.' + (S.full && !S.one && !mov ? ' ' + (S.cases ? '“Risk” ratio' : 'Risk ratio') + ' ' + X.r2(S.v.rr) + ', odds ratio ' + X.r2(S.v.or) + '.' : ''));
    }
    // while the flocks are changing the line says only what is happening, with the birds that are drawn
    function busyLine(){
      var q0 = drawnCount(0), q1 = S.one ? null : drawnCount(1);
      if(S.hide[0] && S.hide[1]) return 'The birds are gathering on the shore.';
      var a = S.hide[0] ? null : q0[0], b = q1 && !S.hide[1] ? q1[0] : null;
      if(a == null && b == null) return 'The birds are gathering on the shore.';
      var t = 'The flocks are changing: ';
      if(a != null) t += S.on + ', ' + a + ' ill of ' + (q0[0] + q0[1]);
      if(a != null && b != null) t += '; ';
      if(b != null) t += S.off + ', ' + b + ' ill of ' + (q1[0] + q1[1]);
      return t + '.';
    }
    function sync(){
      if(S.q) return; var sets = X.SETS[S.tab], cur = sets.filter(function(k){ return S.tab === 'cases' ? k.a === S.a && k.k === S.k : k.p === S.p && k.or === S.or; })[0], id = cur ? cur.id : '', foc = pre.contains(document.activeElement); pre.innerHTML = '';
      if(short()){ var e = el('select', 'od-sel', (cur ? '' : '<option value="" selected>Your own</option>') + sets.map(function(k){ return '<option value="' + k.id + '"' + (k.id === id ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Example'); e.addEventListener('change', function(){ if(e.value) pickSet(e.value); }); pre.appendChild(e); }
      else { pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Example'); sets.forEach(function(k){ var b = el('button', 'od-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k.id === id)); b.addEventListener('click', function(){ pickSet(k.id); }); pre.appendChild(b); }); }
      if(foc){ var f = pre.querySelector('select,[aria-pressed="true"]'); if(f) f.focus({ preventScroll: true }); } head.purpose(S.tab === 'cases' ? 'Only one ratio survives when you start from the ill.' : 'Same odds ratio. How much more likely is the illness?');
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, w, px){ var k = wid(c, t, px); return k > w ? px * w / k : px; }
    function shore(c, j){
      var f = G.f[j], x = f[0], y = f[1], w = f[2], h = f[3], hh = G.hh, i, k; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lin(c, y, y + hh, [[0, '#8FD0E6'], [1, '#4FA9C4']]); c.fillRect(x, y, w, hh); for(k = 0; k < 3; k++){ c.strokeStyle = 'rgba(255,255,255,' + (0.2 + k * 0.1) + ')'; c.lineWidth = 1.6; c.beginPath(); for(i = 0; i <= w; i += 8) c.lineTo(x + i, y + hh * (0.3 + 0.27 * k) + Math.sin((x + i) * 0.035 + now0 * (0.8 + k * 0.25) + k * 2) * 2.4); c.stroke(); }
      c.fillStyle = lin(c, y + hh, y + h, [[0, '#E9D3A1'], [0.25, '#F3E2B8'], [1, '#E3C98F']]); c.fillRect(x, y + hh - 4, w, h - hh + 4); var tide = Math.sin(now0 * 0.7) * 2.5; c.beginPath(); c.moveTo(x, y + hh - 9); for(i = 0; i <= w; i += 10) c.lineTo(x + i, y + hh - 2 + tide + Math.sin((x + i) * 0.03) * 2.6); c.lineTo(x + w, y + hh - 9); c.closePath(); c.fillStyle = '#4FA9C4'; c.fill(); c.beginPath(); for(i = 0; i <= w; i += 10) c.lineTo(x + i, y + hh - 1 + tide + Math.sin((x + i) * 0.03) * 2.6); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
      for(i = 0; i < w * h / 1500; i++){ var a = x + rnd(i, j + 1) * w, b = y + hh + 10 + rnd(i, j + 5) * (h - hh - 12); dot(c, a, b, 1 + rnd(i, 8) * 1.2, 0.9, i % 5 ? 'rgba(150,110,50,.3)' : 'rgba(255,255,255,.7)'); } c.restore();
    }
    function pill(c, t, x, y, px, col, al){ var w = wid(c, t, px) + px * 1.1, h = px * 1.62; rr(c, x, y - h / 2, w, h, h / 2, '#FFFDF6'); c.lineWidth = 1.6; c.strokeStyle = col; c.stroke(); text(c, t, x + w / 2, y + 0.7, px, col, 'center'); return w; }
    function headOf(c, j){
      var mov = moving(), f = G.f[j], q = mov ? drawnCount(j) : count(j), n = q[0] + q[1], hid = S.hide[j], p = mov ? (n ? q[0] / n : 0) : (j ? S.v.p0 : S.v.p1), x = f[0] + (G.nar ? 8 : 16), y = f[1] + (G.nar ? 13 : 18), px = G.nar ? 13.5 : 16, t = S.cases ? q[0] + ' ill, ' + q[1] + ' healthy' : S.q ? hid ? 'how many are ill?' : q[0] + ' ill, ' + q[1] + ' well' : '100 birds'; text(c, j ? S.off : S.on, x, y, px, '#0E2A3A', 'left', 'rgba(255,255,255,.55)'); var w0 = wid(c, j ? S.off : S.on, px); text(c, t, x + w0 + 10, y + 0.5, fit(c, t, f[2] - w0 - (G.nar ? 24 : 40), px * 0.86), '#0E2A3A', 'left', 'rgba(255,255,255,.55)');
      if(!S.full || p == null || (mov && !n)) return; var y2 = f[1] + (G.nar ? 32 : 43), p2 = G.nar ? 11.5 : 13.5, a = X.inHundred(p), b = X.inHundred(1 - p), t1 = S.cases ? '“risk” ' + q[0] + ' of ' + n + ' = ' + X.f(p) : 'risk ' + a + ' of 100 = ' + X.f(p), t2 = 'odds ' + (S.cases ? q[0] + ' to ' + q[1] : a + ' to ' + b) + ' = ' + X.f(X.odds(p)); if(S.one || S.q && !S.cases && !S.q.p.pic.exact) { t1 = 'risk ' + q[0] + ' of ' + n + ' = ' + X.f(p); t2 = 'odds ' + q[0] + ' to ' + q[1] + ' = ' + X.f(X.odds(p)); }
      var full = wid(c, t1 + t2, p2) + p2 * 2.2 + 8, k = Math.min(1, (f[2] - (G.nar ? 14 : 30)) / full); var w1 = pill(c, t1, x, y2, p2 * k, S.cases ? '#4C5A66' : RISK); pill(c, t2, x + w1 + 8, y2, p2 * k, ODDS);
    }
    function ruler(c){
      if(!G.lh) return; var y = G.ly, m = y + G.lh / 2, i, h = 24, px = G.nar ? 12.5 : 14.5; c.fillStyle = lin(c, y, y + G.lh, [[0, '#FFFBF0'], [1, '#F6EBD0']]); c.fillRect(0, y, G.W, G.lh); box(c, 0, y, G.W, 2.5, '#B9975A');
      if(A.show > 0){ var a = lx(Math.exp(A.or)), b = lx(Math.exp(A.rr)); c.globalAlpha = A.show; }
      c.globalAlpha = 1; rr(c, G.l0 - 14, m - h / 2 + 2, G.l1 - G.l0 + 28, h, 6, 'rgba(60,40,10,.25)'); rr(c, G.l0 - 14, m - h / 2, G.l1 - G.l0 + 28, h, 6, '#E2B975'); rr(c, G.l0 - 14, m - h / 2, G.l1 - G.l0 + 28, 5, 3, '#F0D29C'); if(A.show > 0){ c.globalAlpha = 0.5 * A.show; box(c, Math.min(a, b), m - h / 2, Math.abs(a - b), h, '#FFF6DC'); c.globalAlpha = 1; }
      [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function(v){ var x = lx(v), big = /^(0.2|0.5|1|2|5|10)$/.test(v); box(c, x - 0.7, m - h / 2, 1.4, big ? 6 : 5, '#7A5520'); box(c, x - 0.7, m + h / 2 - (big ? 4 : 5), 1.4, big ? 4 : 5, '#7A5520'); if(big) text(c, String(v), x, m + 1.5, 12.5, '#4A3210', 'center'); });
      if(A.show > 0){ c.globalAlpha = A.show; peg(c, a, m - h / 2, -1, 'odds ratio ' + X.r2(Math.exp(A.or)), ODDS, px); peg(c, b, m + h / 2, 1, (S.cases ? '“risk” ratio ' : 'risk ratio ') + X.r2(Math.exp(A.rr)), S.cases ? '#4C5A66' : RISK, px); c.globalAlpha = 1; }
      else text(c, 'odds ratio and risk ratio go on this ruler', G.W / 2, y + 16, fit(c, 'odds ratio and risk ratio go on this ruler', G.W - 20, 12.5), '#6B5A35', 'center'); if(!G.nar || A.show === 0) text(c, '1 = no difference', lx(1), m + h / 2 + 17, 12, A.show > 0 && Math.abs(b - lx(1)) < 150 ? 'rgba(0,0,0,0)' : '#6B5A35', 'center');
    }
    function peg(c, x, y, up, t, col, px){ poly(c, [x, y, x - 6, y + up * 9, x + 6, y + up * 9], col); var w = wid(c, t, px) + 14, h = px * 1.5, bx = clamp(x - w / 2, 4, G.W - w - 4), by = up < 0 ? y - 8 - h : y + 8; rr(c, bx, by, w, h, 5, col); text(c, t, bx + w / 2, by + h / 2 + 0.8, px, '#fff', 'center'); }
    function rail(c, q){ var r = G.r[q.row], x = G.lx[q.row], px = G.px, nm = G.nar && q.short || q.name, v = G.nar && q.sval ? q.sval() : q.val(), room = r[0] - x - 16; text(c, nm, x, r[1] - 8, fit(c, nm, room, px), INK); text(c, v, x, r[1] + 9, fit(c, v, room, px), q.col || ILL); rr(c, r[0] - 5, r[1] - 3, r[2] - r[0] + 10, 6, 3, '#C9AE78'); q.marks.forEach(function(m){ var mx = railX(q, m[0]); rr(c, mx - 1.5, r[1] - 7, 3, 14, 1.5, '#8A744A'); if(m[1]) text(c, m[1], mx, r[1] + 25, 12.5, INK, 'center'); }); }
    function paint(){
      if(!G || !S.t || !A.g) return; var c = cx, j, N = S.one ? 1 : 2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); for(j = 0; j < N; j++) shore(c, j);
      if(!S.one && !G.nar){ for(var y = G.hh + 6; y < G.ly - 10; y += 34){ var hh = Math.min(26, G.ly - y); rr(c, G.W / 2 - 4, y, 8, hh, 3, '#9A7A50'); rr(c, G.W / 2 - 4, y, 3, hh, 2, '#C4A273'); } } else if(!S.one) box(c, 0, G.f[1][1] - 2, G.W, 3, '#9A7A50');
      for(j = 0; j < N; j++){ c.save(); c.beginPath(); c.rect(G.f[j][0], G.f[j][1], G.f[j][2], G.f[j][3]); c.clip(); var L = A.b[j], st = K.reduced(); L.forEach(function(b, i){ var w = Math.sin(now0 * 0.5 + i * 5.3 + j * 2), dip = st || b.ill > 0.1 || w < 0.94 ? 0 : (w - 0.94) / 0.06, up = b.ill > 0 && b.ill < 1 ? Math.sin(b.ill * Math.PI) * A.z * 0.12 : 0; c.globalAlpha = clamp(b.al, 0, 1); bird(c, b.x, b.y - up, A.z * 0.96, b.ill, i + j * 131, dip, S.kind); }); c.globalAlpha = 1; c.restore(); headOf(c, j); }
      ruler(c); if(G.rh){ c.fillStyle = lin(c, G.ry, G.H, [[0, '#FFF9EA'], [1, '#F1E3C2']]); c.fillRect(0, G.ry, G.W, G.rh); box(c, 0, G.ry, G.W, 1.5, '#DCCB9F'); Object.keys(R).forEach(function(id){ if(R[id].tab === S.tab) rail(c, R[id]); }); }
    }

    /* ---- cues, tour, "?" */
    function cueAt(id){ return function(){ return G ? [railX(R[id], R[id].get()), G.r[0][1] - 14] : [0, 0]; }; }
    var cueP = K.cue(layer, { key: 'bst-od-p', text: 'Drag: make the illness common', side: 'above', at: cueAt('p') }), cueK = K.cue(layer, { key: 'bst-od-k', text: 'Drag: pick more healthy birds', side: 'above', at: cueAt('k') });
    function cueNow(){ (S.tab === 'cases' ? cueK : cueP).show(); }
    var tour = K.tour({ key: 'bst-od', label: 'Show me how', steps: [
      { id: 'p', text: 'Drag to make the illness more common. The odds ratio is held, the risk ratio slides toward 1.', target: function(){ return R.p.h.knob; } },
      { id: 'or', text: 'Try another odds ratio. Below 1, the germ would protect.', target: function(){ return R.or.h.knob; } },
      { id: 'k', text: 'Now start from the ill birds and pick more healthy ones. Watch which ratio stays.', target: function(){ if(S.tab !== 'cases') setTab('cases'); return R.k.h.knob; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ setTab('follow'); pickSet('ten'); } tour.start(true); }
    function show(){ knobs(); sync(); layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'od-ref');
    function refHtml(){
      var T1 = [1, 5, 10, 25, 50, 75, 90].map(function(p){ return [p + ' in 100'].concat([2, 3, 10].map(function(o){ return M.fixed(X.rrOf(p / 100, o), 2); })); });
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Risk and odds</h3><p><b>Risk</b> is ill ÷ all. <b>Odds</b> are ill ÷ well. With 25 ill of 100, the risk is 0.25 and the odds are 25 to 75, or 0.33. For a rare illness the two are nearly the same number, since nearly all birds are well.</p><p>From an odds ratio to a risk: turn the risk without the germ into odds, multiply, and turn back with odds ÷ (1 + odds).</p>' +
        '<h3 class="ls-title-l">The risk ratio behind an odds ratio</h3>' + T.dataTable(['Ill without the germ', 'Odds ratio 2', 'Odds ratio 3', 'Odds ratio 10'], T1, 'Risk ratio, to two decimals') + '<p>Both ratios are always on the same side of 1, and the odds ratio is farther from it.</p>' +
        '<h3 class="ls-title-l">Why anyone uses odds</h3><p>A case-control study starts from the ill. The team chooses how many healthy ones to add, so the share of ill ones in its table is its own choice. The odds ratio does not depend on that choice. Logistic regression gives odds ratios too.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All birds and numbers are invented. The odds ratio is held while the illness gets more common. In life it may change too. Flocks are drawn in whole birds, so a risk of 14.3 in 100 shows 14 ill birds, and the numbers above them are exact. In the second tab the healthy birds always hold the true share that met the germ, 1 in 5. Real samples scatter around it, so a real odds ratio wobbles.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'od-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function start(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = start(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, num = null, inp = null, typed = !p.options, unit = p.pct ? '%' : ''; setQuiz(p, false); A.b = [[], []];
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'od-form'), msg = el('div', 'od-msg'), sol = el('ol', 'od-sol'), act = el('div', 'od-act'), ops = [], lab = { conv: p.back ? 'Percent of the flock' : 'Odds', table: p.ask === 'or' ? 'Odds ratio' : 'Risk ratio', back: p.ask === 'p' ? 'Percent' : 'Risk ratio', logit: 'Odds ratio' }[p.type]; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'od-num', '<span class="od-lab">' + lab + '</span><span class="od-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">' + (unit ? '<span class="od-u">%</span>' : '') + '</span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'od-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'od-op', '<input type="radio" name="od-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); } form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri od-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on2 = narrow() && q.done, h = on2 ? below : card, l = (on2 ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); show();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        var kt = typed ? p.pct ? X.inHundred(p.key / 100) : M.fixed(p.key, p.key < 0.1 ? 3 : 2) : ''; if(typed){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } var right = typed ? null : p.options.filter(function(o){ return o.key === p.answer; })[0], ans = typed ? kt + unit : right.t;
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'od-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('biostatistics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); setQuiz(p, true); words(); kick(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cueP.hide(false); cueK.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; A.b = [[], []]; setExplore(); show(); cueNow(); }
      if(user) T.event('biostatistics-tool-mode', { tool: SLUG, mode: m });
    }
    setExplore();
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'od-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__od = { S: S, A: A, G: function(){ return G; }, settled: settled };
  });
})();
