/* Plant Mass Lab (generalbiology/tools/plant-mass-lab.html): docs/tools-v2-plant-mass-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a plant's dry mass comes from CO2 and water, and leaves again as CO2 and water. A potting bench at night: one lamp,
   a bean plant in a glass pot on a brass scale, a paper that records its dry mass, three jars that say where the mass came from.
   The student drags the lamp.

   Every number on the picture comes from GbiMath.plantMassLab.run(V.kind, V.G, V.day, V.m0). V is what is drawn now and moves
   toward the state S.st, so the labels, the scale, the paper, the jars and the plant cannot disagree, also in mid change.
   Drawn plant: gbi-plant.js. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.plantMassLab, A = window.GbiPlant;
  if(!T || !X || !A) return;
  var SLUG = 'plant-mass-lab', COURSE = 'generalbiology', esc = T.esc, PI = Math.PI, LIGHTS = X.LIGHTS, rnd = A.rnd, hex = A.hex, ease = A.ease;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function g2(v){ return M.fixed(v, 2) + ' g'; }
  // one color per idea, in both themes: teal CO2 going in, orange CO2 going out, brown dry mass, blue water
  var INK = '#1B2A33', IN = '#0B7468', OUT = '#B0480F', MASS = '#7A4A12', WAT = '#2B6FB0', GOLD = '#FFC93C', PAPER = '#FFFCF1';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(id){ var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; return { view: 'all', id: id, kind: p.kind, L: p.L, day: 10, m0: X.START[p.kind], did: null }; }
    var EX = fresh('sun'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null;
    EX.L = 30; EX.id = null;
    var V = { kind: 'plant', G: X.gross(EX.L), lit: glow(EX.L), day: 10, m0: 1, ymax: 4 };
    function glow(L){ return Math.pow(L / 100, 0.34); }

    /* ---- the stage */
    var stage = el('div', 'pm-stage'), head = K.head({ purpose: 'See where a plant’s mass comes from', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'pm-row'), pre = el('div', 'pm-pre'), bar = el('div', 'pm-bar'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'pm-p', '<span class="pm-long">' + p.label + '</span><span class="pm-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    var bPlay = el('button', 'pm-b is-main'), bTag = el('button', 'pm-b', '<i class="pm-gold"></i><span>Follow a carbon</span>'); [bPlay, bTag].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    row.appendChild(pre); row.appendChild(bar);
    var scene = el('div', 'pm-scene', '<svg class="pm-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pm-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'pm-below'); below.hidden = true;
    var cause = K.cause({ label: 'What this light does to the plant' }), why = el('div', 'pm-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls on the picture */
    function lampText(v){ var L = LIGHTS[v]; return L === 0 ? 'Lamp off' : 'Lamp: ' + L + '% of full sun'; }
    var kL = K.drag(layer, { key: 'gbi-pm-lamp', label: 'Lamp', min: 0, max: LIGHTS.length - 1, step: 1, value: LIGHTS.indexOf(EX.L), track: [0, 0, 1, 0], chip: false, valuetext: lampText, tag: function(v){ return G && G.nar ? (LIGHTS[v] ? LIGHTS[v] + '% of sun' : 'Lamp off') : lampText(v); },
      onInput: function(v){ var st = S.st, L = LIGHTS[v], up = L > st.L; first(); stopFilm(); unfollow(); st.L = L; st.id = null; st.did = up ? 'lamp up' : 'lamp down'; if(S.q) S.q.touched(); tour.did('lamp'); words(); syncPre(); run(); } });
    kL.el.classList.add('is-lamp');
    var kD = K.handle(layer, { key: 'gbi-pm-day', label: 'Day', min: 0, max: X.DAYS, step: 0.5, value: 10, quiet: true, chip: false, at: function(){ return G && G.ch ? [chX(V.day), chY(now().mass)] : [NaN, NaN]; }, pick: function(x){ return G && G.ch ? clamp(Math.round((x - G.ch.x) / G.ch.w * X.DAYS * 2) / 2, 0, X.DAYS) : null; },
      valuetext: function(v){ return 'day ' + v + ', ' + g2(X.read(S.st.kind, S.st.L, v).mass) + ' dry mass'; }, tag: function(){ return film ? '' : 'day ' + Math.round(V.day * 2) / 2; }, tagSide: function(){ return G && G.ch && chY(now().mass) - G.ch.y < 40 ? 'down' : 'up'; }, bounds: function(){ return G && G.ch ? [G.ch.cx + 4, 0, G.ch.cx + G.ch.cw - 4, G.H] : [0, 0, 1e4, 1e4]; },
      onInput: function(v){ first(); stopFilm(); unfollow(); S.st.day = v; S.st.did = 'day'; V.day = v; tour.did('day'); words(); run(); } });
    bPlay.addEventListener('click', function(){ first(); tour.did('play'); play(); });
    bTag.addEventListener('click', function(){ first(); tour.did('tag'); follow(); });
    // a tap on a CO2 molecule in the air marks its carbon
    scene.addEventListener('click', function(e){ if(S.q || !G || e.target.closest('button,input,.tk2-knob,.tk2-drag')) return; var r = cv.getBoundingClientRect(), z = r.width / G.W, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, best = null, bd = 34; P.forEach(function(p){ if(p.k !== 'in' || p.a > 0.75) return; var d = Math.hypot(p.x - x, p.y - y); if(d < bd){ bd = d; best = p; } }); if(best) follow(best); });
    function first(){ cue.hide(true); }
    function syncPre(){ [].forEach.call(pre.children, function(b){ var on = EX.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function sync(){
      var st = S.st, lamp = st.view === 'all' || st.view === 'lamp' && !(S.q && S.q.done); kL.hide(!lamp); if(lamp) kL.value(LIGHTS.indexOf(st.L)); kD.hide(st.view !== 'all'); syncPre();
      bPlay.innerHTML = K.icon('play') + '<span>' + (K.reduced() ? 'Next 2 days' : 'Grow 10 days') + '</span>';
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ var v = S.st.view; scene.style.height = (v === 'rec' ? (ph ? 330 : 420) : land ? 330 : v === 'lab' ? (ph ? (S.q.done ? 330 : 292) : 440) : ph ? 380 : 460) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 88 : 96)), land ? 320 : ph ? 505 : 600, land ? 340 : ph ? 620 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var st = S.st, all = st.view === 'all', lamp = all || st.view === 'lamp', nar = W < 620, side = all && W >= 800, g = { W: W, H: H, nar: nar, side: side, ch: null, jars: null, rec: null };
      function chart(x, y, w, h){ var l = nar ? 30 : 44, t = nar ? 24 : 34; return { cx: x, cy: y, cw: w, ch: h, x: x + l, y: y + t, w: w - l - (nar ? 14 : 22), h: h - t - (nar ? 20 : 28) }; }
      if(st.view === 'rec'){ g.rec = { cx: nar ? 6 : 18, cy: nar ? 6 : 16, cw: W - (nar ? 12 : 36), ch: H - (nar ? 12 : 34) }; var q = g.rec; q.x = q.cx + (nar ? 42 : 62); q.w = q.cx + q.cw - q.x - (nar ? 14 : 24); q.y = q.cy + (nar ? 56 : 70); q.h = q.cy + q.ch - q.y - (nar ? 34 : 42); G = g; g.bench = H - 14; bg = null; sync(); paint(); return; }
      var strip = all && !side ? (nar ? 142 : 210) : 0; g.lampY = lamp ? 70 : 14; g.bench = H - strip - (strip ? 20 : Math.max(26, H * 0.06)); g.px = side ? W * 0.315 : W * 0.5;
      g.sh = clamp(H * 0.13, nar ? 50 : 56, 92); g.sw = clamp(g.sh * 3.7, 214, Math.min(W - 24, 350)); g.ph = clamp((H - strip) * 0.165, 50, 122); g.pw = g.ph * 1.36; g.potY = g.bench + 8 - g.sh - g.ph; g.sy = g.potY + g.ph * 0.13; g.lh = clamp(H * 0.072, 32, 50); g.h = (g.sy - g.lampY - g.lh - 6) * 0.86;
      g.wide = clamp((side ? W * 0.4 : W * 0.62) / g.h / 0.72, 1, 1.24); g.span = side ? W * 0.27 : W * 0.44;
      if(lamp){ var tw = Math.min(side ? 380 : 420, (side ? Math.min(g.px * 2 - 90, 2 * (W * 0.625 - 104 - g.px)) : W - (nar ? 96 : 150))); g.tr = [g.px - tw / 2, 54, g.px + tw / 2, 54]; kL.place(g.tr); }
      if(side){ var x0 = W * 0.625, w0 = W - x0 - 18, hh = g.bench - 16; g.ch = chart(x0, 16, w0, hh * 0.56); g.jars = { x: x0, w: w0, y: 16 + hh * 0.56 + 14, h: hh * 0.44 - 6 }; }
      else if(all){ var y0 = H - strip + 2, hw = (W - 18) * 0.52; g.ch = chart(6, y0, hw, strip - 8); g.jars = { x: 12 + hw, w: W - hw - 18, y: y0, h: strip - 8 }; }
      if(S.q && S.q.p.id === 'jar') g.dome = Math.min(W * 0.36, g.h * 0.62 + 20);
      G = g; bg = null; P = []; sync(); paint(); if(cue.active()) cue.place();
    }
    function chX(d){ return G.ch.x + G.ch.w * d / X.DAYS; }
    function chY(m){ return G.ch.y + G.ch.h * (1 - m / V.ymax); }
    function now(){ return X.run(V.kind, V.G, V.day, V.m0); }

    /* ================================================================ motion */
    var raf = 0, was = false, last = 0, clock = 0, seen = true, film = null, F = null, P = [], acc = { in: 0, out: 0, o2: 0, wat: 0 };
    function peak(){ var a = X.run(V.kind, V.G, X.DAYS, V.m0).mass; return Math.max(a, V.m0) * 1.18; }
    function still(v){ return Math.abs(v) < 1e-4; }
    function moving(){ return !K.reduced() && (V.G !== X.gross(S.st.L) || V.day !== S.st.day); }
    function cut(){ var st = S.st; V.kind = st.kind; V.G = X.gross(st.L); V.lit = glow(st.L); V.day = st.day; V.m0 = st.m0; V.ymax = peak(); }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function run(){ if(K.reduced()){ if(!film) cut(); paint(); if(G && G.ch) kD.value(V.day); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ cut(); paint(); return; }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, st = S.st, k = 1 - Math.exp(-dt * 7); last = t; clock += dt;
      V.G += (X.gross(st.L) - V.G) * k; if(still(V.G - X.gross(st.L))) V.G = X.gross(st.L); V.lit += (glow(st.L) - V.lit) * k; 
      if(film){ film.t += dt; V.day = Math.min(film.to, film.t * film.v); if(!S.q) words(V.day); if(V.day >= film.to){ film.hold = (film.hold || 0) + dt; if(film.hold > 0.25) endFilm(); } }
      else { V.day += (st.day - V.day) * k; if(still(V.day - st.day)) V.day = st.day; } var mv = moving(); if(!film && !S.q && (mv || was)) words(); was = mv;
      var y = peak(); V.ymax += (y - V.ymax) * k; if(G.rec) { paint(); return; } drift(dt); if(F) F.t += dt;
      paint(); if(S.st.view === 'all') kD.value(V.day); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function play(){
      unfollow(); var st = S.st; cause.take(null);
      if(K.reduced()){ st.day = st.day >= X.DAYS ? 0 : Math.min(X.DAYS, st.day + 2); st.did = 'day'; cut(); fade(); words(); kD.value(st.day); paint(); return; }
      st.did = null; st.day = X.DAYS; film = { t: 0, v: 1.25, to: X.DAYS, d: -1 }; V.day = 0; run(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'play' });
    }
    function endFilm(){ var cb = film && film.done; film = null; V.day = S.st.day; kD.value(V.day); words(); if(cb) cb(); }
    function stopFilm(){ if(!film) return; var to = film.to; film = null; S.st.day = to; words(); }
    function preset(id){ first(); stopFilm(); unfollow(); var kind = V.kind; EX = fresh(id); S.st = EX; if(kind !== EX.kind){ cut(); P = []; fade(); } tour.did('preset'); if(EX.kind === 'seed' && !K.reduced()){ V.day = 0; film = { t: 0, v: 1.5, to: 10, d: -1 }; } sync(); words(); kD.value(V.day); run(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }

    /* ---- the molecules in the air. One drawn molecule stands for very many; in and out keep their true proportion */
    var an = null; // the plant's anchors of the last frame
    function rates(){ var q = S.q && !S.q.done && S.q.p.view !== 'lamp' && S.q.p.scene, lf = V.kind === 'seed' ? X.leaf('seed', V.day) : 1; return { out: V.day < 0.4 && V.kind === 'seed' ? 0 : 1.9, in: 1.9 * V.G * lf / X.R, q: q }; }
    function spot(i){ var l = an.leaves[i % an.leaves.length]; return l ? [l[0], l[1]] : [G.px, G.sy - 10]; }
    function born(k){ var r = Math.random(), p = { k: k, a: 0, s: Math.random(), rot: Math.random() * 6 }, sp = G.dome ? G.dome * 0.86 : G.span, top = G.lampY + G.lh, l; if(!an) return;
      if(k === 'in'){ p.leaf = Math.floor(Math.random() * 60); p.x0 = G.px - sp * (0.86 + 0.14 * r); p.y0 = mix(top + 30, G.sy - 12, 0.12 + 0.8 * Math.random()); p.T = 2.7; }
      else if(k === 'out'){ if(V.kind === 'seed' && V.day < 3.4 || r < 0.34){ p.x0 = G.px + (Math.random() - 0.4) * G.pw * 0.5; p.y0 = G.sy + G.ph * (0.2 + 0.4 * Math.random()); p.root = true; } else if(r < 0.52){ l = an.stem(0.2 + 0.6 * Math.random()); p.x0 = l[0]; p.y0 = l[1]; } else { l = spot(Math.floor(Math.random() * 60)); p.x0 = l[0]; p.y0 = l[1]; } p.x1 = G.px + sp * (0.72 + 0.3 * Math.random()); p.y1 = mix(top + 34, G.sy - 40, Math.random() * 0.8); p.T = 3.2; }
      else if(k === 'o2'){ l = spot(Math.floor(Math.random() * 60)); p.x0 = l[0]; p.y0 = l[1]; p.x1 = p.x0 + (Math.random() - 0.65) * 90; p.y1 = p.y0 - 60 - 60 * Math.random(); p.T = 2.4; }
      else { p.T = 2.6; p.leaf = Math.floor(Math.random() * 60); }
      P.push(p);
    }
    function where(p){ // the place of a molecule after the share p.a of its way
      var a = p.a, e, l; if(p.k === 'in'){ l = spot(p.leaf); e = ease(a) * 0.5 + a * 0.5; p.x = mix(p.x0, l[0], e); p.y = mix(p.y0, l[1], e) + Math.sin(a * 7 + p.s * 6) * 9 * (1 - a); p.al = clamp(a * 7, 0, 1) * clamp((1 - a) * 8, 0, 1); }
      else if(p.k === 'wat'){ var s = a * 1.25; if(s < 0.3){ p.x = G.px + (p.s - 0.5) * G.pw * 0.5 * (1 - s / 0.3); p.y = mix(G.sy + G.ph * 0.6, G.sy, s / 0.3); } else { l = an.stem(clamp((s - 0.3) / 0.95 * (0.5 + p.s * 0.5), 0, 1)); p.x = l[0]; p.y = l[1]; } p.al = clamp(a * 6, 0, 1) * clamp((1 - a) * 6, 0, 1); }
      else { var u = p.root ? clamp(a / 0.25, 0, 1) : 1, b = p.root ? clamp((a - 0.25) / 0.75, 0, 1) : a, ys = p.root ? G.sy - 4 : p.y0; e = b * (1.6 - 0.6 * b); p.x = mix(p.x0, p.x1, e) + Math.sin(a * 6 + p.s * 6) * 5; p.y = p.root && b === 0 ? mix(p.y0, ys, u) : mix(ys, p.y1, e) - Math.sin(b * PI) * (p.k === 'out' ? 16 : 0); p.al = clamp(a * 6, 0, 1) * clamp((1 - a) * 4, 0, 1); }
    }
    function drift(dt){
      if(!an) return; var R = rates(), n = { in: R.in, out: R.out, o2: G.nar ? 0 : R.in * 0.45, wat: R.in * 0.6 }; Object.keys(n).forEach(function(k){ if(n[k] < 0.004){ acc[k] = 0; return; } acc[k] += dt * n[k]; while(acc[k] >= 1){ acc[k] -= 1; born(k); } });
      P = P.filter(function(p){ p.a += dt / p.T * (n[p.k] < 0.05 ? 5 : 1); if(p.a >= 1) return false; where(p); return true; });
    }
    function frozen(){ // motion off: the same crowd, standing still
      var R = rates(), k, i, n, sv = Math.random; P = []; if(!an) return; var sd = 7; Math.random = function(){ sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; try{ [['in', R.in * 2.7], ['out', R.out * 3.2], ['wat', R.in * 1.5]].forEach(function(q){ k = q[0]; n = q[1] < 0.02 ? 0 : Math.max(1, Math.round(q[1])); for(i = 0; i < n; i++){ born(k); var p = P[P.length - 1]; p.a = 0.12 + 0.72 * (i + 0.5) / n; where(p); } }); }finally{ Math.random = sv; }
    }

    /* ---- one marked carbon, from the air into the plant and sometimes out again */
    var fTimer = 0;
    function unfollow(){ clearInterval(fTimer); if(F){ F = null; cause.take(null); bTag.classList.remove('is-on'); } }
    function follow(from){
      stopFilm(); unfollow(); cause.take(null); var st = S.st, lf = X.leaf(st.kind, V.day), inn = V.G * lf / X.R, burn = inn < 0.05 ? 1 : clamp(1 / inn, 0.2, 0.6), pl = ['stem', 'root', 'leaf'], d = pl[Math.floor(Math.random() * 3)]; if(st.kind === 'seed' && V.day < 4) d = 'root';
      F = { t: 0, own: inn < 0.05, burn: Math.random() < burn, at: d, leaf: from ? from.leaf : 1 + Math.floor(Math.random() * 5), y0: from ? from.y : null, x0: from ? from.x : null, side: Math.random() < 0.5 ? -1 : 1, s: 0.3 + 0.4 * Math.random() }; if(F.own) F.burn = true;
      bTag.classList.add('is-on'); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'follow' });
      if(K.reduced()){ var T0 = F.own ? [1, 3.9, 7.5] : [1.2, 3, 6.6].concat(F.burn ? [9.2] : []), i = 0; F.t = T0[0]; paint(); fTimer = setInterval(function(){ if(!F || ++i >= T0.length){ clearInterval(fTimer); return; } F.t = T0[i]; fade(); paint(); }, 1700); } else run();
    }
    function trip(){ // where it is and what holds it. Times in seconds
      var f = F, t = f.t, l = spot(f.leaf), sj = clamp((G.sy - l[1]) / G.h, 0.05, 0.95), j = an.stem(sj), end = f.at === 'stem' ? an.stem(f.s) : f.at === 'root' ? [G.px + f.side * G.pw * 0.13, G.sy + G.ph * 0.42] : spot(f.leaf + 2), foot = an.stem(0), p, w, a0 = f.x0 == null ? [G.px - (G.dome || G.span) * 0.95, G.lampY + G.lh + 60] : [f.x0, f.y0];
      function go(a, b, k){ return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; }
      if(f.own){ j = an.stem(0.55); if(t < 1.6) return { p: j, w: 'sugar', say: 'carbon in the plant’s own sugar' }; if(t < 3.4) return { p: go(j, end, ease((t - 1.6) / 1.8)), w: 'sugar', say: 'carbon in the plant’s own sugar' }; if(t < 4.6) return { p: end, w: 'burn', say: 'burned in ' + { stem: 'the stem', root: 'the root', leaf: 'a leaf' }[f.at] }; t -= 4.6; }
      else {
        if(t < 2.4){ p = go(a0, l, ease(t / 2.4)); p[1] += Math.sin(t * 3) * 7 * (1 - t / 2.4); return { p: p, w: 'co2', say: 'carbon in CO₂' }; }
        if(t < 3.8) return { p: l, w: 'sugar', say: 'now in sugar' };
        if(t < 6.2){ w = (t - 3.8) / 2.4; p = w < 0.3 ? go(l, j, w / 0.3) : f.at === 'root' ? (w < 0.8 ? an.stem(mix(sj, 0, (w - 0.3) / 0.5)) : go(foot, end, (w - 0.8) / 0.2)) : f.at === 'stem' ? an.stem(mix(sj, f.s, (w - 0.3) / 0.7)) : go(j, end, (w - 0.3) / 0.7); return { p: p, w: 'sugar', say: 'now in sugar' }; }
        if(!f.burn){ if(!f.told){ f.told = 1; tell('That carbon came in as CO₂ and is now part of the ' + { stem: 'stem', root: 'root', leaf: 'new leaf' }[f.at] + '. This is what dry mass is made of.'); } return { p: end, w: 'built', say: 'built into the ' + { stem: 'stem', root: 'root', leaf: 'leaf' }[f.at], end: 1 }; }
        if(t < 7.6) return { p: end, w: 'burn', say: 'burned in ' + { stem: 'the stem', root: 'the root', leaf: 'a leaf' }[f.at] }; t -= 7.6;
      }
      if(!f.told){ f.told = 1; tell(f.own ? 'With no CO₂ coming in, the plant burns its own sugar. This carbon left as CO₂, and the plant got lighter.' : 'That carbon came in as CO₂, was sugar for a while, and left as CO₂ again. Plants breathe out too, also in the light.'); }
      w = clamp(t / 2.8, 0, 1); var a = f.at === 'root' ? [end[0], G.sy - 4] : end; p = f.at === 'root' && w < 0.2 ? go(end, a, w / 0.2) : go(a, [G.px + (G.dome || G.span) * (G.nar ? 0.62 : 0.8), G.lampY + G.lh + 74], f.at === 'root' ? (w - 0.2) / 0.8 : w); return { p: p, w: 'co2', say: 'back in the air as CO₂', out: 1, end: w >= 1 };
    }
    function tell(t){ setTimeout(function(){ if(F){ cause.take(t); say(t); } }, 0); }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, col, al, px, ink){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 4, G.W - w - 4); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = ink || '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return [x0, y - h / 2, w, h]; }
    function card(c, x, y, w, h, r, col){ c.save(); c.shadowColor = 'rgba(8,16,24,.45)'; c.shadowBlur = 14 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }
    function lg(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(v, i){ g.addColorStop(i / (a.length - 1), v); }); return g; }
    function atom(c, x, y, r, a, b){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    var MO = {}; function mol(k){ // molecules as small bitmaps: carbon dark, oxygen red, hydrogen white, on a glow in the color of the idea
      var key = k + dpr; if(MO[key]) return MO[key]; var S0 = 40, o = document.createElement('canvas'), c = o.getContext('2d'); o.width = o.height = S0 * dpr; c.scale(dpr, dpr); c.translate(20, 20);
      var hal = { in: '#4FE3CB', out: '#FFA25C', o2: null, wat: '#7FC4FF', gold: '#FFE27A' }[k]; if(hal){ var g = c.createRadialGradient(0, 0, 3, 0, 0, 19); g.addColorStop(0, hal + 'CC'); g.addColorStop(0.55, hal + '55'); g.addColorStop(1, hal + '00'); c.fillStyle = g; c.fillRect(-20, -20, 40, 40); }
      function O(x, y, r){ atom(c, x, y, r, '#FF9A8A', '#C22A1E'); } if(k === 'in' || k === 'out' || k === 'gold'){ O(-7.4, 0, 4.7); O(7.4, 0, 4.7); atom(c, 0, 0, 5.4, k === 'gold' ? '#FFF3B8' : '#8A98A3', k === 'gold' ? '#E39A00' : '#20292F'); } if(k === 'o2'){ c.globalAlpha = 0.85; O(-3.4, 0, 4.3); O(3.4, 0, 4.3); } if(k === 'wat'){ O(0, -1, 4.2); atom(c, -4.2, 3, 2.6, '#fff', '#C8D6E2'); atom(c, 4.2, 3, 2.6, '#fff', '#C8D6E2'); }
      return (MO[key] = o);
    }
    function put(c, k, x, y, z, rot, al){ var o = mol(k), w = 40 * z; c.save(); c.globalAlpha = al == null ? 1 : al; c.translate(x, y); c.rotate(rot || 0); c.drawImage(o, -w / 2, -w / 2, w, w); c.restore(); }
    function sugar(c, x, y, r){ c.save(); c.translate(x, y); var g = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.6); g.addColorStop(0, 'rgba(255,226,122,.8)'); g.addColorStop(1, 'rgba(255,226,122,0)'); c.fillStyle = g; c.fillRect(-r * 3, -r * 3, r * 6, r * 6); c.beginPath(); for(var i = 0; i < 6; i++){ var a = i * PI / 3 + PI / 6; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#FFF8E2'; c.fill(); c.lineWidth = 2; c.strokeStyle = MASS; c.stroke(); for(i = 0; i < 6; i++){ a = i * PI / 3 + PI / 6; atom(c, Math.cos(a) * r, Math.sin(a) * r, i ? 2.6 : 4.8, i === 1 ? '#FF9A8A' : i ? '#8A98A3' : '#FFF3B8', i === 1 ? '#C22A1E' : i ? '#20292F' : '#E39A00'); } c.restore(); }

    function drawBg(){ // wall, window frame, shelf, bench, the scale, the back of the pot
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, b = G.bench, i, x, y; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = lg(c, 0, 0, 0, b, ['#7FA69C', '#A9C5B4', '#C2D3BC']); c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(40,70,64,.13)'; c.lineWidth = 1; // tongue and groove boards
      for(x = 0; x < W; x += 58){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, b); c.stroke(); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(x + 1, 0, 2, b); }
      if(!G.rec && !G.nar){ var sy = b * 0.60, xs = G.side ? 0 : W * 0.02, sw = G.side ? G.px - G.span * 0.62 : W * 0.2; if(sw > 90){ c.fillStyle = 'rgba(30,45,40,.25)'; c.fillRect(xs, sy + 8, sw, 7); c.fillStyle = '#8D6238'; c.fillRect(xs, sy, sw, 9); c.fillStyle = '#B78550'; c.fillRect(xs, sy, sw, 3);
        [[0.18, 46, '#B9653B'], [0.46, 36, '#D9C7A0'], [0.72, 54, '#6E8FA6']].forEach(function(q, i){ var px = xs + sw * q[0], h = q[1], w = h * 0.8; c.fillStyle = lg(c, px - w / 2, 0, px + w / 2, 0, [hex(q[2], '#FFFFFF', 0.25), q[2], hex(q[2], '#1E2A2A', 0.35)]); if(i === 0){ c.beginPath(); c.moveTo(px - w * 0.5, sy - h * 0.8); c.lineTo(px + w * 0.5, sy - h * 0.8); c.lineTo(px + w * 0.36, sy); c.lineTo(px - w * 0.36, sy); c.closePath(); c.fill(); c.fillRect(px - w * 0.56, sy - h, w * 1.12, h * 0.24); } else { round(c, px - w * 0.42, sy - h, w * 0.84, h, 6); c.fill(); c.fillStyle = 'rgba(40,40,40,.35)'; c.fillRect(px - w * 0.36, sy - h - 5, w * 0.72, 6); } }); } }
      c.fillStyle = lg(c, 0, b - 8, 0, H, ['#B78550', '#9A6B3C', '#6E4824']); c.fillRect(0, b - 8, W, H - b + 8); c.fillStyle = 'rgba(255,230,180,.35)'; c.fillRect(0, b - 8, W, 2.5); c.strokeStyle = 'rgba(70,42,16,.35)'; for(y = b + 12, i = 0; y < H; y += 17, i++){ c.beginPath(); c.moveTo(0, y); for(x = 0; x <= W; x += 60) c.lineTo(x, y + Math.sin(x * 0.012 + i * 2) * 2.2); c.stroke(); }
      if(G.rec){ card(c, G.rec.cx, G.rec.cy, G.rec.cw, G.rec.ch, 10, PAPER); return v; }
      body(c); return v;
    }
    function body(c){ // the brass scale, still parts
      var x = G.px - G.sw / 2, y = G.bench + 8 - G.sh, w = G.sw, h = G.sh, i; c.fillStyle = 'rgba(30,18,6,.35)'; c.beginPath(); c.ellipse(G.px, y + h + 1, w * 0.54, 7, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(x + w * 0.05, y + 9); c.lineTo(x + w * 0.95, y + 9); c.lineTo(x + w, y + h - 6); c.quadraticCurveTo(x + w, y + h, x + w - 6, y + h); c.lineTo(x + 6, y + h); c.quadraticCurveTo(x, y + h, x, y + h - 6); c.closePath(); c.fillStyle = lg(c, x, 0, x + w, 0, ['#7C5A1E', '#E2BF62', '#F6E2A0', '#C99A3C', '#7C5A1E']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#5B3F10'; c.stroke();
      round(c, G.px - G.pw * 0.66, y, G.pw * 1.32, 10, 4); c.fillStyle = lg(c, 0, y, 0, y + 10, ['#FBEBB4', '#B98A32']); c.fill(); c.stroke();
      var r = h * 0.41, cy = y + 11 + (h - 11) / 2; c.beginPath(); c.arc(G.px, cy, r + 3, 0, 7); c.fillStyle = '#5B3F10'; c.fill(); c.beginPath(); c.arc(G.px, cy, r, 0, 7); c.fillStyle = '#FFFDF4'; c.fill(); c.strokeStyle = INK; for(i = 0; i <= 8; i++){ var a = dial(i); c.lineWidth = i % 4 ? 1 : 2; c.beginPath(); c.moveTo(G.px + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); c.lineTo(G.px + Math.cos(a) * r * (i % 4 ? 0.76 : 0.66), cy + Math.sin(a) * r * (i % 4 ? 0.76 : 0.66)); c.stroke(); }
    }
    function dial(m){ return PI * (0.80 + 1.4 * m / 8); }
    function sky(c){ // the window: night, so the lamp is the only light
      if(G.rec || !G.side && !(G.W > 640)) return; var w = G.side ? Math.min(150, G.px - G.span * 0.55 - 40) : 110, x = 22, y = G.tr ? 86 : 62, h = G.bench * 0.60 - y - 74; if(w < 70 || h < 60) return; c.save(); round(c, x - 7, y - 7, w + 14, h + 14, 4); c.fillStyle = '#EFE7D3'; c.fill(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lg(c, 0, y, 0, y + h, ['#0C1B3A', '#1F3A63', '#3C5B7C']); c.fillRect(x, y, w, h);
      for(var i = 0; i < 22; i++){ c.globalAlpha = 0.45 + 0.4 * Math.sin(clock * (0.6 + rnd(i, 3)) + i); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + rnd(i, 1) * w, y + rnd(i, 2) * h * 0.8, 0.8 + rnd(i, 4) * 0.7, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#FFF6D8'; c.beginPath(); c.arc(x + w * 0.68, y + h * 0.28, w * 0.1, 0, 7); c.fill(); c.fillStyle = '#17305A'; c.beginPath(); c.arc(x + w * 0.63, y + h * 0.26, w * 0.095, 0, 7); c.fill();
      c.fillStyle = 'rgba(190,205,225,.28)'; for(i = 0; i < 2; i++){ var cx0 = x + ((clock * (3 + i * 2) + i * 90) % (w + 90)) - 45, y0 = y + h * (0.45 + i * 0.2); c.beginPath(); c.ellipse(cx0, y0, 34, 8, 0, 0, 7); c.ellipse(cx0 + 14, y0 - 6, 18, 8, 0, 0, 7); c.fill(); } c.restore(); c.fillStyle = '#EFE7D3'; c.fillRect(x + w / 2 - 2.5, y, 5, h); c.fillRect(x, y + h / 2 - 2.5, w, 5);
    }
    function lamp(c){ // the lamp and its light; the only light in the room
      var x = G.px, y = G.lampY, w = G.lh * 1.9, h = G.lh, l = V.lit, g; if(l > 0.01){ c.save(); c.globalCompositeOperation = 'screen'; g = c.createLinearGradient(0, y + h, 0, G.bench); g.addColorStop(0, 'rgba(255,238,176,' + 0.62 * l + ')'); g.addColorStop(1, 'rgba(255,226,150,' + 0.12 * l + ')'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.46, y + h); c.lineTo(x + w * 0.46, y + h); c.lineTo(x + G.span * 0.86, G.bench); c.lineTo(x - G.span * 0.86, G.bench); c.closePath(); c.fill();
        g = c.createRadialGradient(x, y + h, 0, x, y + h, G.span * 0.9); g.addColorStop(0, 'rgba(255,244,200,' + 0.75 * l + ')'); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.fillRect(x - G.span, y, G.span * 2, G.span); c.restore(); }
    }
    function lampHead(c){ var x = G.px, y = G.lampY, w = G.lh * 1.9, h = G.lh, l = V.lit; c.strokeStyle = '#20302F'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, G.tr ? G.tr[1] : 0); c.lineTo(x, y); c.stroke(); c.beginPath(); c.moveTo(x - w * 0.14, y); c.lineTo(x + w * 0.14, y); c.bezierCurveTo(x + w * 0.2, y + h * 0.3, x + w * 0.5, y + h * 0.35, x + w * 0.5, y + h * 0.88); c.lineTo(x - w * 0.5, y + h * 0.88); c.bezierCurveTo(x - w * 0.5, y + h * 0.35, x - w * 0.2, y + h * 0.3, x - w * 0.14, y); c.closePath(); c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, ['#0F4A47', '#2E8F86', '#7ECDBF', '#1F736C', '#0C3C3A']); c.fill(); c.strokeStyle = '#082A29'; c.lineWidth = 1.4; c.stroke();
      c.beginPath(); c.ellipse(x, y + h * 0.88, w * 0.5, h * 0.13, 0, 0, 7); c.fillStyle = hex('#4A5552', '#FFF7D2', clamp(l * 1.6, 0, 1)); c.fill(); c.stroke(); }

    function pot(c, r){ // soil and roots behind the glass
      var x = G.px - G.pw / 2, y = G.potY, w = G.pw, h = G.ph, i; function shape(){ c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w * 0.92, y + h - 6); c.quadraticCurveTo(x + w * 0.915, y + h, x + w * 0.88, y + h); c.lineTo(x + w * 0.12, y + h); c.quadraticCurveTo(x + w * 0.085, y + h, x + w * 0.08, y + h - 6); c.closePath(); }
      c.save(); shape(); c.fillStyle = 'rgba(225,240,240,.35)'; c.fill(); c.clip(); c.fillStyle = lg(c, 0, G.sy, 0, y + h, ['#6B4526', '#523319', '#3E2611']); c.fillRect(x, G.sy, w, h); for(i = 0; i < 60; i++){ c.fillStyle = ['#8A5F38', '#3A220E', '#A98A62', '#2E1B0B'][i % 4]; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(x + rnd(i, 1) * w, G.sy + 4 + rnd(i, 2) * h * 0.85, 1 + rnd(i, 3) * 2.4, 0.8 + rnd(i, 4) * 1.6, rnd(i, 5) * 3, 0, 7); c.fill(); } c.globalAlpha = 1;
      var o = { x0: x + w * 0.11, x1: x + w * 0.89, y1: y + h - 5, w: w, h: h * 0.82, wd: Math.max(2, w * 0.022) }; if(V.kind === 'seed'){ var a = clamp((V.day - 0.6) / 7, 0, 1); if(a > 0){ o.grow = a * 0.62; A.root(c, G.px, G.sy + 12, o); } if(V.day < 3.6) A.seed(c, G.px, G.sy + 12, clamp(w * 0.075, 7, 12), { rot: 0.3 }); } else { o.grow = r.gr * 0.98; A.root(c, G.px, G.sy, o); }
      c.restore(); return shape;
    }
    function glass(c, shape){ shape(); c.lineWidth = 2; c.strokeStyle = 'rgba(235,250,250,.85)'; c.stroke(); c.save(); shape(); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(G.px - G.pw * 0.40, G.potY); c.lineTo(G.px - G.pw * 0.30, G.potY); c.lineTo(G.px - G.pw * 0.27, G.potY + G.ph); c.lineTo(G.px - G.pw * 0.35, G.potY + G.ph); c.closePath(); c.fill(); c.restore(); c.fillStyle = 'rgba(245,255,255,.8)'; c.beginPath(); c.ellipse(G.px, G.potY, G.pw / 2, 3.2, 0, 0, 7); c.lineWidth = 1.6; c.stroke(); }
    function look(r){ var rel = r.org / V.m0, o = rel / 7.1, dr = clamp((0.945 - rel) / 0.42, 0, 1); return { gr: clamp(Math.pow(Math.max(o, 0.135), 0.42), 0.3, 1.02), dr: V.kind === 'seed' ? 0 : dr }; }
    function plant(c, r, lk){
      if(V.kind === 'seed'){ var dk = 1 - ease(V.lit / 0.4), sz = 0.62 + 0.3 * dk; return A.sprout(c, { x: G.px, y: G.sy, h: G.h * sz, age: clamp((V.day - 1.2) / 8.8, 0, 1), dark: dk, leaf: dk > 0.8 ? 1 : 0.25 + 0.75 * clamp((V.day - 2.6) / 5, 0, 1), t: clock, lit: V.lit }); }
      return A.bean(c, { x: G.px, y: G.sy, h: G.h, grow: lk.gr, green: 1 - 0.8 * lk.dr, droop: lk.dr * 0.8, t: K.reduced() ? 1 : clock, lit: V.lit, wide: G.wide });
    }
    function crate(c, kind){ // roots, tubers and bulbs in a cellar box, on the scale in place of the pot
      var x = G.px - G.sw * 0.44, w = G.sw * 0.88, y1 = G.potY + G.ph, h = G.ph * 0.72, i, C = { potatoes: ['#C59A5B', '#8A6230'], onions: ['#E0A64A', '#9A5E1C'], carrots: ['#F08A34', '#B4541A'], beets: ['#9A2C54', '#5B1230'], 'sweet potatoes': ['#C96A3E', '#86391B'], turnips: ['#F1E8EE', '#A8649A'] }[kind], R = h * 0.36; c.fillStyle = '#5E3F20'; c.fillRect(x, y1 - h, w, h);
      for(i = 0; i < 22; i++){ var rw = Math.floor(i / 8), px = x + R * 0.9 + (i % 8 + (rw % 2) * 0.5) * (w - R * 1.8) / 7.6, py = y1 - h * 0.45 - rw * R * 0.95 + rnd(i, 2) * 5; if(px > x + w - R * 0.7) continue; c.save(); c.translate(px, py); c.rotate((rnd(i, 3) - 0.5) * 0.9); var g = c.createRadialGradient(-R * 0.3, -R * 0.4, 1, 0, 0, R * 1.2); g.addColorStop(0, hex(C[0], '#FFFFFF', 0.35)); g.addColorStop(0.6, C[0]); g.addColorStop(1, C[1]); c.fillStyle = g; c.beginPath(); if(kind === 'carrots'){ c.moveTo(-R * 1.5, 0); c.quadraticCurveTo(-R * 0.2, -R * 0.62, R * 1.1, -R * 0.42); c.quadraticCurveTo(R * 1.4, 0, R * 1.1, R * 0.42); c.quadraticCurveTo(-R * 0.2, R * 0.62, -R * 1.5, 0); } else if(kind === 'potatoes' || kind === 'sweet potatoes') c.ellipse(0, 0, R * (kind === 'potatoes' ? 1.05 : 1.3), R * 0.72, 0, 0, 7); else { c.arc(0, 0, R * 0.85, 0, 7); c.moveTo(-R * 0.16, -R * 0.8); c.lineTo(0, -R * 1.25); c.lineTo(R * 0.16, -R * 0.8); } c.fill(); c.lineWidth = 1; c.strokeStyle = C[1]; c.stroke(); c.restore(); }
      for(i = 0; i < 3; i++){ c.fillStyle = lg(c, 0, y1 - h * 0.62 + i * h * 0.215, 0, y1 - h * 0.62 + (i + 1) * h * 0.2, ['#CDA06A', '#A87842']); round(c, x - 5, y1 - h * 0.62 + i * h * 0.215, w + 10, h * 0.18, 2); c.fill(); c.strokeStyle = '#6E4824'; c.lineWidth = 1; c.stroke(); } an = { leaves: [[G.px - w * 0.2, y1 - h, 8], [G.px + w * 0.2, y1 - h, 8]], stem: function(u){ return [G.px + (u - 0.5) * w * 0.6, y1 - h * 1.05]; } };
    }
    function dome(c){ var x = G.px, w = G.dome, y1 = G.potY + G.ph + 2, y0 = G.lampY + G.lh + 4; c.beginPath(); c.moveTo(x - w, y1); c.lineTo(x - w, y0 + w * 0.7); c.bezierCurveTo(x - w, y0, x - w * 0.5, y0, x, y0); c.bezierCurveTo(x + w * 0.5, y0, x + w, y0, x + w, y0 + w * 0.7); c.lineTo(x + w, y1); c.closePath(); c.fillStyle = 'rgba(214,238,240,.13)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(236,250,250,.85)'; c.stroke(); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x - w * 0.86, y1 - 20); c.lineTo(x - w * 0.86, y0 + w * 0.7); c.quadraticCurveTo(x - w * 0.84, y0 + w * 0.3, x - w * 0.55, y0 + w * 0.16); c.stroke(); round(c, x - w - 8, y1 - 2, w * 2 + 16, 8, 4); c.fillStyle = '#5E3F20'; c.fill(); }

    function plates(c, r){ // needle, and what it says
      var y = G.bench + 8 - G.sh, h = G.sh, cy = y + 11 + (h - 11) / 2, rr = h * 0.41, q = S.q, open = q && !q.done, px = clamp(G.sw * 0.062, 14, 20), lw = (G.sw / 2 - rr - 3), a = G.px - G.sw / 2 + lw * 0.53, b = G.px + G.sw / 2 - lw * 0.53, big, small, m = q && q.p.view !== 'lamp' ? (q.done && q.p.type === 'fate' && q.trend ? 4 + q.trend * 2.4 * ease(V.day / 10) : 4) : r.mass * (q ? 1 / Math.max(1, V.m0) * 1.2 : 1);
      c.strokeStyle = '#B3261E'; c.lineCap = 'round'; c.lineWidth = Math.max(2, rr * 0.08); var an0 = dial(clamp(open && !q.shown && q.p.view === 'lamp' ? 4 : m, 0, 8)); c.beginPath(); c.moveTo(G.px - Math.cos(an0) * rr * 0.18, cy - Math.sin(an0) * rr * 0.18); c.lineTo(G.px + Math.cos(an0) * rr * 0.8, cy + Math.sin(an0) * rr * 0.8); c.stroke(); atom(c, G.px, cy, rr * 0.12, '#F6E2A0', '#5B3F10');
      if(q && q.p.view !== 'lamp'){ if(q.p.type !== 'fate') return; big = open ? '?' : q.p.id === 'jar' ? 'same' : q.trend > 0 ? 'heavier' : q.trend < 0 ? 'lighter' : 'same'; small = q.p.id === 'jar' ? 'whole jar' : 'dry mass'; } else { big = open && !q.shown ? '?' : g2(r.mass); small = V.kind === 'seed' && V.day < 3 ? 'seed, dry' : 'plant, dry'; }
      function plate(x){ var w = lw * 0.86; round(c, x - w / 2, cy - px * 1.28, w, px * 2.52, 5); c.fillStyle = 'rgba(255,250,232,.93)'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#7C5A1E'; c.stroke(); } plate(b); if(!q) plate(a);
      text(c, small, b, cy - px * 0.62, px * 0.78, '#3A2605', 'center', 800); text(c, big, b, cy + px * 0.5, px * 1.08, '#2A1800', 'center', 900); if(!q){ text(c, 'soil, dry', a, cy - px * 0.62, px * 0.78, '#3A2605', 'center', 800); text(c, M.fixed(r.soil, 1) + ' g', a, cy + px * 0.5, px * 1.08, '#2A1800', 'center', 900); }
    }
    function paperChart(c, r){
      var q = G.ch, n = G.nar, px = n ? 11 : 13.5, i, d, y, step = V.ymax > 5.5 ? 2 : V.ymax > 2.6 ? 1 : V.ymax > 1.1 ? 0.5 : V.ymax > 0.55 ? 0.2 : 0.1, lead = V.kind === 'seed' ? 'Dry mass, seedling' : 'Dry mass, plant';
      card(c, q.cx, q.cy, q.cw, q.ch, 7, PAPER); if(!n){ c.fillStyle = '#8A9BA5'; [0.2, 0.8].forEach(function(t){ round(c, q.cx + q.cw * t - 11, q.cy - 5, 22, 9, 3); c.fill(); }); } text(c, n ? 'Dry mass (g)' : lead + ' (g)', q.cx + (n ? 8 : 14), q.cy + (n ? 12 : 18), n ? 12 : 15, INK, 'left', 900);
      for(i = 0; i <= V.ymax; i += step){ y = chY(i); c.strokeStyle = i ? 'rgba(60,90,110,.16)' : 'rgba(40,60,75,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + q.w, y); c.stroke(); if(y > q.y + 2) text(c, step < 1 ? M.fixed(i, 1) : String(i), q.x - 6, y, px, '#4A5B66', 'right', 700); }
      for(d = 0; d <= 10; d += n ? 5 : 2) text(c, d === 0 ? (n ? 'day 0' : 'day 0') : String(d), chX(d), q.y + q.h + (n ? 10 : 14), px, '#4A5B66', 'center', 700);
      y = chY(V.m0); c.setLineDash([5, 5]); c.strokeStyle = '#7B8A94'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + q.w, y); c.stroke(); c.setLineDash([]); if(!n) { var up = r.mass > V.m0; text(c, 'start, ' + g2(V.m0), q.x + q.w - (Math.abs(r.change) < V.ymax * 0.12 ? 24 : 0), y + (up ? 12 : -11), px - 0.5, '#5A6A75', 'right', 800); }
      function curve(a, b){ c.beginPath(); for(i = 0; i <= 40; i++){ var t = mix(a, b, i / 40); c[i ? 'lineTo' : 'moveTo'](chX(t), chY(X.run(V.kind, V.G, t, V.m0).mass)); } } if(V.day < 9.99){ curve(V.day, 10); c.setLineDash([2, 6]); c.lineCap = 'round'; c.lineWidth = n ? 2 : 3; c.strokeStyle = 'rgba(122,74,18,.45)'; c.stroke(); c.setLineDash([]); } if(V.day > 0.01){ curve(0, V.day); c.lineWidth = n ? 3.2 : 4.5; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = MASS; c.stroke(); }
    }
    function jars(c, r){ // where the new mass came from, or where the lost mass went
      var J = G.jars, n = G.nar, ch = r.change, up = ch >= 0, z = Math.abs(ch) < 0.005, px = n ? 11.5 : 14, hd = n ? 17 : 24, vals = [r.air, r.water, r.minerals], nm = up ? ['CO₂', 'water', 'soil'] : ['CO₂', 'water', 'soil'], col = [['#53636D', '#1C262C'], ['#8CC5F0', '#2B6FB0'], ['#A37748', '#54351A']];
      card(c, J.x, J.y, J.w, J.h, n ? 7 : 9, 'rgba(23,40,44,.86)'); var t = z ? (n ? 'No change' : 'Nothing gained, nothing lost') : up ? (n ? '+' + g2(ch) + ' from' : 'The new ' + g2(ch) + ' came from') : (n ? '−' + g2(-ch) + ', into' : 'The lost ' + g2(-ch) + ' went into'); text(c, t, J.x + J.w / 2, J.y + hd * 0.72 + 2, n ? 13 : 16, '#fff', 'center', 900);
      var jw = Math.min((J.w - (n ? 18 : 40)) / 3 - (n ? 5 : 18), J.h * 0.62), gap = (J.w - 3 * jw) / 4, y0 = J.y + hd + (n ? 22 : 38), y1 = J.y + J.h - (n ? 20 : 28), jh = y1 - y0, top = Math.max(0.35, V.ymax - (up ? V.m0 : 0)) ;
      vals.forEach(function(v, i){ var x = J.x + gap + i * (jw + gap), a = Math.abs(v), f = clamp(a / top, 0, 1) * (jh - 5), k; c.save(); round(c, x, y0, jw, jh, [3, 3, 8, 8]); c.fillStyle = 'rgba(225,242,244,.16)'; c.fill(); c.clip(); if(f > 0.3){ c.fillStyle = lg(c, x, 0, x + jw, 0, [col[i][0], col[i][1]]); c.fillRect(x, y1 - f, jw, f); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y1 - f, jw, 2); for(k = 0; k < 40; k++){ var yy = y1 - rnd(k, i + 5) * (jh - 5); if(yy < y1 - f + 3) continue; c.fillStyle = k % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + rnd(k, i + 8) * jw, yy, i === 1 ? 1.4 : 2.2, 0, 7); c.fill(); } } c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x + jw * 0.12, y0, jw * 0.12, jh); c.restore(); round(c, x, y0, jw, jh, [3, 3, 8, 8]); c.lineWidth = 2; c.strokeStyle = 'rgba(232,248,250,.85)'; c.stroke();
        text(c, z || a < 0.005 ? '0 g' : g2(a), x + jw / 2, y0 - (n ? 9 : 12), px, '#fff', 'center', 900); text(c, nm[i], x + jw / 2, y1 + (n ? 10 : 14), px, '#DDEBEA', 'center', 800); });
    }
    function flows(c, r){ // the two labels: CO2 in, CO2 out
      if(S.q && S.q.p.view !== 'lamp'){ var sc = S.q.p.scene || {}, e = G.nar ? 12.5 : 15, yy = G.lampY + G.lh + (G.nar ? 6 : 14); if(sc.a) pill(c, 'CO₂ in ' + sc.a, G.nar ? 6 : 22, yy, IN, 'left', e); if(sc.b) pill(c, 'CO₂ out ' + sc.b, G.W - (G.nar ? 6 : 22), yy + (G.nar && sc.a ? 27 : 0), OUT, 'right', e); return; }
      var n = G.nar, px = n ? 12 : 15, k = V.m0 >= 1 || r.inDay > 0.1 ? 1 : 1, y = G.lampY + G.lh + (n ? 42 : G.W > 1100 ? 20 : 38), u = n ? ' g/day' : ' g a day', ri = r.inDay * k, ro = r.outDay; pill(c, 'CO₂ in ' + (ri < 0.0005 ? '0' : M.fixed(ri, ri < 0.1 ? 3 : 2)) + u, n ? 5 : G.side ? G.px - G.span - 30 : 20, y, IN, 'left', px); pill(c, 'CO₂ out ' + M.fixed(ro, ro < 0.1 ? 3 : 2) + u, n ? G.W - 5 : G.side ? Math.min(G.px + G.span + 40, G.ch.cx - 12) : G.W - 20, y, OUT, 'right', px);
    }
    function rec(c){
      var q = G.rec, p = S.q.p, n = G.nar, px = n ? 12 : 14, i, lo = Math.min.apply(null, p.pts.map(function(a){ return a[1]; })), hi = Math.max.apply(null, p.pts.map(function(a){ return a[1]; })), big = hi - lo > 190 ? 50 : hi - lo > 80 ? 20 : 10; lo = Math.floor((lo - 4) / big) * big; hi = Math.ceil((hi + 4) / big) * big; function x(h){ return q.x + q.w * h / 48; } function y(m){ return q.y + q.h * (1 - (m - lo) / (hi - lo)); }
      text(c, 'Dry mass of the plant (mg)', q.cx + (n ? 10 : 18), q.cy + (n ? 16 : 22), n ? 13.5 : 17, INK, 'left', 900); var fine = big === 50 ? 10 : big / 2; if(q.h / ((hi - lo) / fine) < 7) fine = big; for(i = lo; i <= hi + 0.01; i += fine){ c.strokeStyle = i % big ? 'rgba(60,90,110,.12)' : 'rgba(60,90,110,.32)'; c.lineWidth = 1; c.beginPath(); c.moveTo(q.x, y(i)); c.lineTo(q.x + q.w, y(i)); c.stroke(); if(i % big === 0) text(c, String(i), q.x - 8, y(i), px, '#4A5B66', 'right', 800); }
      for(i = 0; i <= 48; i += 2){ c.strokeStyle = i % 6 ? 'rgba(60,90,110,.09)' : 'rgba(60,90,110,.3)'; c.beginPath(); c.moveTo(x(i), q.y); c.lineTo(x(i), q.y + q.h); c.stroke(); if(i % (n ? 12 : 6) === 0) text(c, String(i), x(i), q.y + q.h + (n ? 12 : 15), px, '#4A5B66', 'center', 800); } text(c, 'hour', q.x - 8, q.y + q.h + (n ? 12 : 15), px, '#4A5B66', 'right', 800);
      var sy = q.y - (n ? 22 : 26), sh = n ? 15 : 18, done = S.q.done, segs = [0, p.on, p.off, 24 + p.on, 24 + p.off, 48]; if(p.lamp || done) for(i = 0; i < 5; i++){ var on = i % 2 === 1; c.fillStyle = on ? '#FFD75E' : '#2C3A52'; c.fillRect(x(segs[i]), sy, x(segs[i + 1]) - x(segs[i]), sh); var lb = on ? 'lamp on' : 'off'; c.font = '900 ' + (px - 1) + 'px ' + font; if(c.measureText(lb).width < x(segs[i + 1]) - x(segs[i]) - 6) text(c, lb, (x(segs[i]) + x(segs[i + 1])) / 2, sy + sh / 2 + 0.5, px - 1, on ? '#4A3300' : '#fff', 'center', 900); }
      c.lineCap = c.lineJoin = 'round'; for(i = 1; i < p.pts.length; i++){ var a = p.pts[i - 1], b = p.pts[i]; c.beginPath(); c.moveTo(x(a[0]), y(a[1])); c.lineTo(x(b[0]), y(b[1])); c.lineWidth = n ? 3.5 : 5; c.strokeStyle = done ? (b[1] > a[1] ? IN : OUT) : MASS; c.stroke(); }
      if(done) p.pts.forEach(function(a, i){ if(i === 3) return; atom(c, x(a[0]), y(a[1]), n ? 4 : 5.5, '#fff', MASS); var peak0 = i === 0 || i === 2 || i === 5; text(c, String(a[1]), clamp(x(a[0]), q.x + 16, q.x + q.w - 14), y(a[1]) + (peak0 ? -14 : 15), px, INK, 'center', 900); });
    }

    function paint(){
      if(!G) return; var c = cx, q = S.q; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(G.rec){ rec(c); return; }
      var r = now(), lk = look(r), store = q && q.p.id === 'store'; sky(c); lamp(c);
      if(store) crate(c, storeKind(q.p.text)); else { var sh = pot(c, lk); an = plant(c, r, lk); glass(c, sh); }
      if(K.reduced()) frozen();
      // the room is as dark as the lamp makes it
      c.fillStyle = 'rgba(9,18,38,' + 0.48 * (1 - clamp(V.lit, 0, 1)) + ')'; c.fillRect(0, 0, G.W, G.H); if(V.lit < 0.35){ var g = c.createRadialGradient(G.px, G.sy - G.h * 0.35, 10, G.px, G.sy - G.h * 0.35, G.span); g.addColorStop(0, 'rgba(150,180,220,' + 0.2 * (1 - V.lit / 0.35) + ')'); g.addColorStop(1, 'rgba(150,180,220,0)'); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); }
      lampHead(c); if(G.dome) dome(c); plates(c, r); var z = G.nar ? 0.72 : 0.92; P.forEach(function(p){ put(c, p.k, p.x, p.y, p.k === 'wat' ? z * 0.62 : z, p.rot + p.a * 1.5, p.al * (F && p.k !== 'wat' ? 0.45 : 1)); });
      if(G.ch) paperChart(c, r); if(G.jars) jars(c, r); if(!store || q.p.scene.b) flows(c, r); if(kL && G.tr && !kL.el.hidden && G.W > 300){ var e = G.nar ? 11.5 : 13; var kx = LIGHTS.indexOf(S.st.L); if(kx > 0) text(c, 'off', G.tr[0] - 12, G.tr[1], e, '#fff', 'right', 900); if(kx < LIGHTS.length - 1) text(c, G.nar ? 'sun' : 'full sun', G.tr[2] + 12, G.tr[1], e, '#fff', 'left', 900); }
      if(F){ var t = trip(), al = t.out ? clamp((F.t < 0 ? 1 : 1), 0, 1) : 1; if(t.w === 'co2') put(c, 'gold', t.p[0], t.p[1], z * 1.35, Math.sin(clock) * 0.3, al); else if(t.w === 'burn'){ sugar(c, t.p[0], t.p[1], G.nar ? 9 : 11); c.strokeStyle = '#FFA25C'; c.lineWidth = 3; c.beginPath(); c.arc(t.p[0], t.p[1], 17 + 3 * Math.sin(clock * 7), 0, 7); c.stroke(); } else sugar(c, t.p[0], t.p[1], G.nar ? 9 : 11); var hi = t.p[1] - 30 < G.lampY + G.lh + (G.nar ? 50 : 60); pill(c, t.say, t.p[0], t.p[1] + (hi ? 32 : -30), GOLD, 'center', G.nar ? 12.5 : 14.5, '#3A2600'); }
    }
    function storeKind(t){ return ['sweet potatoes', 'potatoes', 'onions', 'carrots', 'beets', 'turnips'].filter(function(k){ return t.indexOf(k) >= 0; })[0]; }

    /* ---- words */
    function words(d){
      var st = S.st, q = S.q; if(q){ cv.setAttribute('aria-label', q.p.view === 'rec' ? 'A record of dry mass in milligrams over 48 hours. ' + q.p.pts.filter(function(a, i){ return i !== 3; }).map(function(a){ return 'Hour ' + a[0] + ': ' + a[1]; }).join('. ') + '.' : q.p.view === 'lamp' ? 'A plant under a lamp you can drag. CO₂ in is ' + M.fixed(X.gross(st.L) / X.R, 1) + ' times CO₂ out.' : 'A plant on a potting bench under a lamp.'); return; }
      var mv = d == null && !film && moving(), t = X.line({ kind: st.kind, L: mv ? X.HALF * V.G / (X.GMAX - V.G) : st.L, day: mv ? V.day : d == null ? st.day : d, did: d == null && !film ? st.did : null }); cause.say(t); if(mv) return; /* while the picture still turns, the line says what it shows now */ var r = X.read(st.kind, st.L, st.day);
      cv.setAttribute('aria-label', 'A potting bench at night. A ' + (st.kind === 'seed' ? 'bean seedling' : 'bean plant') + ' in a glass pot on a brass scale under a lamp at ' + st.L + '% of full sun. Day ' + st.day + ': dry mass ' + g2(r.mass) + ', soil ' + M.fixed(r.soil, 1) + ' g. CO₂ in ' + M.fixed(r.inDay, 2) + ' g a day, CO₂ out ' + M.fixed(r.outDay, 2) + ' g a day.'); if(!film) say(cause.text()); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-pm-lamp', text: (window.innerWidth || 1024) < 600 ? 'Drag the lamp' : 'Drag the lamp: dim or bright', side: 'below', at: function(){ if(!G || !G.tr) return [0, 0]; return [mix(G.tr[0], G.tr[2], LIGHTS.indexOf(S.st.L) / (LIGHTS.length - 1)), G.tr[1] + 16]; } });
    var tour = K.tour({ key: 'gbi-pm', label: 'Show me how', steps: [
      { id: 'lamp', text: 'Drag the lamp down to off. Watch the two CO₂ labels and the scale.', target: function(){ return kL.el.querySelector('.tk2-knob'); } },
      { id: 'tag', text: 'Mark one carbon atom and see where it ends up.', target: function(){ return bTag; } },
      { id: 'preset', text: 'Open “Seed in the dark”. It gets taller. Does it get heavier?', target: function(){ return pre.querySelector('[data-id="seeddark"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ unfollow(); stopFilm(); preset('sun'); } tour.start(true); }
    var ref = el('div', 'pm-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This ' + (st.kind === 'seed' ? 'seedling' : 'plant') + ' in numbers</h3>' + T.dataTable(['Day', 'Dry mass', 'CO₂ in so far', 'CO₂ out so far', 'Soil'], [0, 2, 4, 6, 8, 10].map(function(d){ var r = X.read(st.kind, st.L, d); return [String(d), g2(r.mass), g2(r.inSum), g2(r.outSum), g2(r.soil)]; }), 'Lamp at ' + st.L + '% of full sun');
      ref.innerHTML = o + '<h3 class="ls-title-l">The equation</h3><p>Photosynthesis: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Respiration runs the other way.</p><p>For 1 g of sugar: 1.47 g of CO₂ and 0.60 g of water go in, 1.07 g of O₂ comes out. Of the atoms in that gram, 0.93 g came from CO₂ and 0.07 g (the hydrogen) from water.</p>' +
        '<h3 class="ls-title-l">Dry mass</h3><p>What is left when all water is dried off. In a lab you must dry the plant to weigh it, so each plant can be weighed only once. The scale here skips that step and leaves water, pot and soil out.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p>About 45% of dry plant mass is carbon, 45% oxygen and 6% hydrogen. The other 4% are minerals from the soil (Ha, Morrow and Algiers, <i>Botany</i>). Around 1640 Jan van Helmont grew a willow from 5 to 169 pounds in five years, and 200 pounds of dry soil lost about 2 ounces.</p><p>In sunflower leaves, CO₂ in and out balance at about 2% of full sun (<i>Annals of Botany</i>, 2016). A whole plant also feeds its stem and roots, so it needs more. This tool sets the balance at 4%.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The rates are chosen, not measured: respiration burns 5% of the plant a day, and full sun makes sugar worth 25% of it a day. The lamp shines day and night. All new dry mass counts as sugar, plus 4% minerals. Leaves do not shade each other, water and minerals never run out, and photorespiration is left out. The seed’s first leaves open between day 3 and day 6.</p><p>One drawn molecule stands for very many. CO₂ in and CO₂ out keep their true proportion.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same bench */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'pm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|µg|cm|kg|hours?|days?)\b)/g, '$1\u00A0'); }
    function stOf(p){ if(p.type === 'set') return { view: 'lamp', kind: p.kind, L: p.start, day: p.kind === 'seed' ? p.D : 0, m0: p.m0 }; if(p.view === 'rec') return { view: 'rec', kind: 'plant', L: 20, day: 5, m0: 1 }; var sc = p.scene; return { view: 'lab', kind: sc.seed ? 'seed' : 'plant', L: p.id === 'rates' ? 20 : sc.L, day: sc.seed ? 7 : 6, m0: 1 }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; film = null; F = null; clearInterval(fTimer); cut(); P = []; G = null; bg = null; layout(true); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'pm-form'), msg = el('div', 'pm-msg'), sol = el('ol', 'pm-sol'), act = el('div', 'pm-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'pm-num', '<span class="pm-lab">Your answer</span><span class="pm-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'pm-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pm-op', '<input type="radio" name="pm-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri pm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done || p.view === 'rec'), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; q.shown = false; if(film){ film = null; } if(S.st.kind !== 'seed') S.st.day = 0; };
      function answer(){ if(set) return S.st.L; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(set) grow(p.D, false);
      });
      function grow(D, end){ // let the days pass on the scale
        var st = S.st; q.shown = true; st.day = D; if(K.reduced()){ cut(); fade(); paint(); return; } V.day = 0; film = { t: 0, v: D / 3.2, to: D, d: -1 }; run(); if(end) film.end = true; }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.options || set ? '' : M.fixed(p.key, Math.abs(p.key - Math.round(p.key)) < 0.005 ? 0 : p.type === 'grams' ? 2 : 1).replace('-', '−');
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown){ S.st.L = p.way; } Z.n++; if(q.first && !shown) Z.right++;
        var ans = set ? (shown ? 'the lamp at ' + p.way + '% of full sun' : 'your lamp setting does it') : inp ? kv + (p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = (set && !shown ? p.solution.slice(1) : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'pm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event(COURSE + '-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); q.trend = p.type !== 'fate' ? 0 : p.id === 'rates' ? Math.sign(p.net) : p.id === 'jar' ? 0 : -1; layout(true); if(set) grow(p.D, true); else if(p.type === 'fate'){ if(p.id === 'rates') S.st.L = p.scene.L; grow(10, true); } else { fade(); paint(); } words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){} Z.cur = null;
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); stopFilm(); unfollow(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(EX); cue.show(); }
      refHtml(); if(user) T.event(COURSE + '-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'pm-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__pm = { S: S, V: function(){ return V; }, G: function(){ return G; }, now: now, busy: function(){ return !!film || V.G !== X.gross(S.st.L) || V.day !== S.st.day; }, F: function(){ return F; }, follow: follow, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset };
  });
})();
