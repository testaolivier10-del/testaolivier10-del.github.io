/* Cohort Lab (developmentalpsychology/tools/cohort-lab.html): docs/tools-v2-cohort-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a gap between ages can come from growing older, from birth year, or from who stayed. An avenue is the axis of age: people
   walk from 20 to 80 as the years pass, each group (one birth year) with a balloon whose height is its mean score. The white line through
   all balloons is the snapshot of this year. The colored trail is one group, followed. Second tab: twelve people, some leave, and the mean lies.

   What is drawn is read from V (the year, the world, the ages), which runs to the setting in S.st, and the numbers on the balloons and in
   the sentence come from the same score(). Model: DvpMath.cohortLab. Kit: LevlKit2 on the Tool Studio. People: MakeHuman, CC0. */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.cohortLab;
  if(!T || !X) return;
  var SLUG = 'cohort-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function copy(w){ return { k: w.k, a: w.a, c: w.c, p: w.p }; }
  // a birth year is a color, from plum (early) through brick and gold to green and blue (late); the snapshot is white on slate
  var INK = '#2A2233', SLATE = '#33475B', RAMP = ['#5B2A62', '#7A2F6B', '#96355F', '#AE4450', '#BF5A3E', '#C67A2C', '#B8921F', '#8E9A2B', '#5C9440', '#33895C', '#1C7E78', '#1F6C94', '#3557A3'];
  function tone(b){ return RAMP[clamp(Math.round((b - 1885) / 10), 0, 12)]; }

  /* ================================================================ people: a rendered figure, the shirt in the color of the birth year, older from 60 on */
  var BODY = [['female-cF', 'femaleold-cH', 1, 0.94], ['adult-cA', 'adultold-cE', 1, 1], ['female2-cG', 'femaleold-cH', 0.52, 0.94], ['adult2-cC', 'adultold-cE', 0.52, 1], ['adult3-cD', 'adultold-cE', 0.92, 1], ['girl-cL', 'child-cK', 1, 0.8], ['toddler-cK', 'toddler-cK', 1, 0.62]], IMG = {}, SPR = {}, onArt = function(){};
  function img(n){ if(!IMG[n]){ var i = new Image(), sc = document.querySelector('script[src*="scene-fx"]'); i.src = (sc ? sc.src.replace(/scene-fx\.js.*$/, '') : '../../assets/course/') + 'people/' + n + '.webp'; i.onload = function(){ onArt(); }; IMG[n] = i; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }
  function figure(kind, old, col, px){
    var key = kind + (old ? 'o' : 'y') + col + px; if(SPR[key]) return SPR[key]; var B = BODY[kind], im = img(B[old ? 1 : 0]); if(!im) return null; var h = Math.max(8, px), w = Math.round(h * im.naturalWidth / im.naturalHeight), o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true }), W0 = Math.min(im.naturalWidth, w * 2), H0 = Math.round(W0 * im.naturalHeight / im.naturalWidth), t = document.createElement('canvas'), q = t.getContext('2d', { willReadFrequently: true });
    t.width = W0; t.height = H0; q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, W0, H0); var d = q.getImageData(0, 0, W0, H0), a = d.data, cr = parseInt(col.substr(1, 2), 16), cg = parseInt(col.substr(3, 2), 16), cb = parseInt(col.substr(5, 2), 16), i, sk = B[2];
    // the shirt: between chin and hip, and not skin. Its light and shade are kept
    var ref = shirt(B[old ? 1 : 0]);
    for(i = 0; i < a.length; i += 4){ if(a[i + 3] < 8) continue; var y = i / 4 / W0 / H0, r = a[i], g = a[i + 1], b = a[i + 2], l = (r + g + b) / 3; if(y > 0.12 && y < 0.56 && ref(r, g, b, y)){ var v = clamp(l / ref.l, 0.35, 1.55); a[i] = clamp(cr * v + (v > 1 ? (v - 1) * 70 : 0), 0, 255); a[i + 1] = clamp(cg * v + (v > 1 ? (v - 1) * 70 : 0), 0, 255); a[i + 2] = clamp(cb * v + (v > 1 ? (v - 1) * 70 : 0), 0, 255); } else if(old && sk < 1 && r - b > 20 && y < 0.62){ a[i] = r * sk; a[i + 1] = g * sk * 0.86; a[i + 2] = b * sk * 0.82; } }
    q.putImageData(d, 0, 0); o.width = w; o.height = h; c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, w, h); return (SPR[key] = o);
  }
  var SH = { 'girl-cL': function(r, g, b){ return r - g > 60 && b - g > -12 && r - b > 40; }, 'child-cK': function(r, g, b){ return b - r > 50; }, 'toddler-cK': function(r, g, b){ return b - r > 50; }, 'female-cF': function(r, g, b){ return r - g > 45 && b - g > 8; }, 'female2-cG': function(r, g, b){ return r - b > 70 && g - b > 45; }, 'adult-cA': function(r, g, b, y){ return b - r > 22 && (y < 0.43 || r + g + b > 330); }, 'adult2-cC': function(r, g, b){ return g - r > 14 && g - b > 4; }, 'adult3-cD': function(r, g, b){ return b - g > 28 && r - g > 4; }, 'femaleold-cH': function(r, g, b){ return g - r > 24; }, 'adultold-cE': function(r, g, b, y){ return y > 0.13 && (y < 0.43 || r + g + b > 430) && Math.abs(r - g) < 22 && r - b < 58 && r - b > 4 && g > r - 20; } }, SL = { 'girl-cL': 118, 'child-cK': 130, 'toddler-cK': 130, 'female-cF': 128, 'female2-cG': 150, 'adult-cA': 150, 'adult2-cC': 82, 'adult3-cD': 100, 'femaleold-cH': 105, 'adultold-cE': 175 };
  function shirt(n){ var f = SH[n]; f.l = SL[n]; return f; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { town: { view: 'town', id: 'birth', w: X.WORLD.birth, Y: 1965, b: 1945, lives: false }, club: { view: 'club', age: 65, who: 'weak' } }, tab = 'town', S = { mode: 'explore', q: null, st: EX.town }, G = null, dpr = 1, font = 'sans-serif', bg = null, PRESET = 'birth';
    var V = { w: copy(X.WORLD.birth), Y: 1965, age: 65, lives: 0, out: [] }, tw = null, play = 0;

    /* ---- the stage */
    var WHY = { town: 'A gap between ages is not always aging', club: 'When the weaker ones leave, the mean hides the loss' };
    var stage = el('div', 'co-stage'), head = K.head({ purpose: WHY.town, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'town', items: [{ value: 'town', label: 'Age or birth year?', short: 'Age or birth?' }, { value: 'club', label: 'Who stayed?', short: 'Who stayed?' }], onChange: function(v){ setTab(v); } });
    function group(cls, label, list, fn){ var g = el('div', cls); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); list.forEach(function(p){ var b = el('button', 'co-p', '<span class="co-long">' + p[1] + '</span><span class="co-short">' + p[2] + '</span>'); b.type = 'button'; b.dataset.id = p[0]; b.setAttribute('aria-label', p[1]); b.addEventListener('click', function(){ fn(p[0]); }); g.appendChild(b); }); return g; }
    function mark(g, id){ [].forEach.call(g.children, function(b){ var on = b.dataset.id === id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    var pre = group('co-pre', 'Five towns', X.ORDER.map(function(k){ return [k, X.WORLD[k].label, X.WORLD[k].short]; }), function(id){ preset(id); }), wpre = group('co-pre', 'Who leaves the club', [['weak', 'The weaker leave', 'Weaker'], ['any', 'Anyone leaves', 'Anyone'], ['none', 'Nobody leaves', 'Nobody']], function(id){ leave(id); });
    var bar = el('div', 'co-bar'), fol = el('label', 'co-fol', '<span class="co-folt">Follow: born</span><select aria-label="Follow the group born in"></select>'), sel = fol.querySelector('select'), bLives = el('button', 'co-b', '<span class="co-long">Show all lives</span><span class="co-short">All lives</span>'), bPlay = el('button', 'co-b is-main', K.icon('play') + '<span>Play</span>');
    X.BIRTHS.forEach(function(b){ if(X.followable(b)){ var o = el('option', '', String(b)); o.value = b; sel.appendChild(o); } }); sel.addEventListener('change', function(){ follow(+sel.value); });
    [bLives, bPlay].forEach(function(b){ b.type = 'button'; }); bLives.setAttribute('aria-label', 'Show all lives'); bLives.addEventListener('click', function(){ var st = S.st; first(); st.lives = !st.lives; tour.did('lives'); sync(); if(K.reduced()){ V.lives = st.lives ? 1 : 0; fade(); } wake(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'lives' }); }); bPlay.addEventListener('click', function(){ togglePlay(); });
    [fol, bLives, bPlay].forEach(function(x){ bar.appendChild(x); });
    var row = el('div', 'co-row'); [pre, wpre, bar].forEach(function(x){ row.appendChild(x); });
    var scene = el('div', 'co-scene', '<svg class="co-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="co-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What this study shows' }), why = el('div', 'co-why'); why.appendChild(cause.el);
    var below = el('div', 'co-below'); below.hidden = true; var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls */
    var kY = K.drag(layer, { key: 'dvp-co-year', label: 'Year', min: X.Y0, max: X.Y1, step: 1, value: X.Y0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return String(v); }, onInput: function(v){ if(S.st.view !== 'town') return; stop(); first(); year(v); if(v >= 1985) tour.did('year'); } });
    var kA = K.drag(layer, { key: 'dvp-co-age', label: 'Age of the members', min: 65, max: 85, step: 1, value: 65, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' years'; }, onInput: function(v){ if(S.st.view !== 'club') return; stop(); first(); S.st.age = v; words(); wake(); } });
    function year(v){ S.st.Y = v; words(); wake(); }
    function preset(id){ stop(); first(); var st = EX.town; st.id = id; st.w = X.WORLD[id]; PRESET = id; if(st.Y < 1985) st.Y = 1995; if(id === 'year' && st.Y < 2005) st.Y = 2010; tw = { t: 0, a: copy(V.w), b: copy(st.w) }; if(K.reduced()){ V.w = tw.b; tw = null; fade(); } sync(); words(); tour.did('case'); wake(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function leave(id){ stop(); first(); var st = EX.club; st.who = id; if(st.age < 75) st.age = 82; if(K.reduced()) fade(); sync(); words(); wake(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'leave-' + id }); }
    function follow(b){ if(S.q && !S.q.p.free || S.q || !X.followable(b)) return; first(); S.st.b = b; sync(); words(); wake(); }
    function first(){ cue.hide(true); }
    function togglePlay(){ first(); var st = S.st, town = st.view === 'town'; if(K.reduced()){ if(town){ st.Y = st.Y >= X.Y1 ? X.Y0 : Math.min(X.Y1, st.Y + 10); } else st.age = st.age >= 85 ? 65 : st.age + 5; fade(); sync(); words(); wake(); return; } if(play){ stop(); return; } if(town && st.Y >= X.Y1){ st.Y = X.Y0; V.Y = X.Y0; } if(!town && st.age >= 85){ st.age = 65; V.age = 65; settleClub(); } play = 1; A.p = town ? st.Y : st.age; sync(); wake(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'play' }); }
    function stop(){ if(play){ play = 0; sync(); } }
    var A = { p: 0 };
    function sync(){
      var st = S.st, q = S.q, town = st.view === 'town', clubE = st.view === 'club'; kY.hide(!town); kA.hide(!clubE); if(town) kY.value(st.Y); if(clubE) kA.value(st.age); pre.hidden = !town || !!q; wpre.hidden = !clubE || !!q; mark(pre, PRESET); mark(wpre, EX.club.who); fol.hidden = bLives.hidden = !town; sel.value = String(EX.town.b); bLives.classList.toggle('is-on', !!st.lives); bLives.setAttribute('aria-pressed', st.lives ? 'true' : 'false');
      var end = town ? st.Y >= X.Y1 : st.age >= 85, t = K.reduced() ? (end ? 'Again' : 'Next step') : play ? 'Pause' : 'Play'; if(bPlay.dataset.t !== t){ bPlay.dataset.t = t; bPlay.innerHTML = K.icon(play ? 'pause' : 'play') + '<span>' + t + '</span>'; bPlay.setAttribute('aria-label', t === 'Play' ? 'Play the years' : t); }
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, up = vw >= 1000 || vh <= 540 && vw >= 640, home = up || S.q ? row : layer.el; if(bar.parentNode !== home) home.appendChild(bar); if(vw >= 1000){ scene.style.height = ''; return; }
      if(vh <= 540 && vw >= 640){ scene.style.height = clamp(vh - 84, 300, 420) + 'px'; return; }
      if(S.q){ var v = S.q.p.view; scene.style.height = (v === 'town' ? (ph ? 440 : 540) : v === 'grid' ? (ph ? 300 : 360) : (ph ? 400 : 420)) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 110 : 120)), ph ? 440 : 560, ph ? 560 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, low = H < 400, v = S.st.view, g = { W: W, H: H, nar: nar, low: low, view: v }, inBar = bar.parentNode === layer.el && !S.q;
      g.strip = v === 'town' || v === 'club' ? (low ? 58 : 66) : 0; g.floor = H - g.strip; g.x0 = nar ? 42 : W < 900 ? 74 : 96; g.x1 = W - (nar ? 26 : W < 900 ? 60 : 84); g.ph = clamp((g.floor) * (low ? 0.27 : 0.32), 52, nar ? 100 : 185); g.base = g.floor - (low ? 30 : nar ? 40 : 46); g.top = (inBar ? 58 : 14) + (nar ? 70 : 44) + (v === 'club' ? 16 : 0); g.bot = g.base - g.ph - (low ? 14 : 24); g.r = nar ? 13 : low ? 13 : clamp(W / 62, 15, 19);
      g.trk = [g.x0, H - (low ? 34 : 40), g.x1, H - (low ? 34 : 40)]; if(v === 'town') kY.place(g.trk); if(v === 'club') kA.place(g.trk); g.sy = inBar ? 58 : 14;
      G = g; bg = null; SPR = {}; sync(); paint(); if(cue.active()) cue.place();
    }
    function xa(age){ return G.x0 + (G.x1 - G.x0) * (age - 20) / 60; }
    function ys(v){ return mix(G.bot, G.top, (v - 22) / 58); }
    scene.addEventListener('click', function(e){ if(S.st.view !== 'town' || S.q || e.target.closest && e.target.closest('.tk2-drag,.co-bar')) return; var z = scene.getBoundingClientRect(), k = z.width / G.W || 1, x = (e.clientX - z.left) / k, y = (e.clientY - z.top) / k, best = null; if(y > G.base + 30 || y < G.top - 30) return; X.BIRTHS.forEach(function(b){ var a = V.Y - b; if(a < 18 || a > 82 || !X.followable(b)) return; var d = Math.abs(xa(a) - x); if(!best || d < best.d) best = { b: b, d: d }; }); if(best && best.d < 44) follow(best.b); });

    /* ================================================================ motion */
    var raf = 0, last = 0, now0 = 0, seen = true, idle = 0;
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function settleClub(){ var c = X.club(S.st.view === 'club' ? S.st.age : V.age, EX.club.who); V.out = c.list.map(function(p){ return p.gone ? 1 : 0; }); }
    function settle(){ var st = S.st; if(st.view === 'town'){ V.Y = st.Y; V.w = copy(st.w); V.lives = st.lives ? 1 : 0; } if(st.view === 'club'){ V.age = st.age; settleClub(); } }
    function wake(){ idle = 0; if(K.reduced()){ settle(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ settle(); paint(); return; }
      var dt = last ? Math.min(0.2, (t - last) / 1000) : 0.016, st = S.st; last = t; now0 += dt; idle += dt;
      if(play){ idle = 0; A.p += dt * (st.view === 'town' ? 5.5 : 2); var end = st.view === 'town' ? X.Y1 : 85; if(A.p >= end){ A.p = end; play = 0; } var n = Math.floor(A.p); if(st.view === 'town'){ V.Y = A.p; if(n !== st.Y){ st.Y = n; kY.value(n); words(); } } else { V.age = A.p; if(n !== st.age){ st.age = n; kA.value(n); words(); } } if(!play) sync(); }
      if(st.view === 'town'){
        if(!play && V.Y !== st.Y){ idle = 0; var d = st.Y - V.Y; V.Y = Math.abs(d) < 0.15 ? st.Y : V.Y + d * (1 - Math.exp(-dt / 0.045)); }
        if(tw){ idle = 0; tw.t += dt / 0.9; var e = ease(tw.t); ['k', 'a', 'c', 'p'].forEach(function(q){ V.w[q] = mix(tw.a[q], tw.b[q], e); }); if(tw.t >= 1) tw = null; }
        var L = st.lives ? 1 : 0; if(V.lives !== L){ idle = 0; V.lives = clamp(V.lives + (L > V.lives ? dt / 1.1 : -dt / 0.35), 0, 1); }
      }
      if(st.view === 'club'){ if(!play && V.age !== st.age){ idle = 0; var d2 = st.age - V.age; V.age = Math.abs(d2) < 0.05 ? st.age : V.age + d2 * (1 - Math.exp(-dt / 0.045)); } X.club(st.age, st.who).list.forEach(function(p, i){ var g = p.gone ? 1 : 0, o = V.out[i] || 0; if(o !== g){ idle = 0; V.out[i] = g > o ? Math.min(1, o + dt / 1.2) : Math.max(0, o - dt / 0.5); } }); }
      if(idle < 1.2 || (tick.odd = !tick.odd)) paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function lin(c, y0, y1, a){ var g = c.createLinearGradient(0, y0, 0, y1); a.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function pillW(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.3; }
    function pill(c, t, x, y, col, al, px, ink){ var w = pillW(c, t, px), h = px * 1.72, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 3, G.W - w - 3); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = ink || '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = ink || '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return [x0, x0 + w]; }
    function cloud(c, x, y, w, a){ c.fillStyle = 'rgba(255,255,255,' + a + ')'; [[0, 0, 0.3], [0.32, -0.1, 0.36], [0.7, 0, 0.28]].forEach(function(b){ c.beginPath(); c.ellipse(x + b[0] * w, y + b[1] * w, b[2] * w, b[2] * w * 0.48, 0, 0, 7); c.fill(); }); }
    function balloon(c, x, y, r, col, t, sway, hx, hy, on){ // string, skin, shine, number
      var bx = x + sway; c.strokeStyle = 'rgba(60,60,80,.65)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(bx, y + r * 1.22); c.quadraticCurveTo(bx - sway * 0.8, mix(y, hy, 0.6), hx, hy); c.stroke(); c.fillStyle = hex(col, '#000000', 0.15); c.beginPath(); c.moveTo(bx - 4, y + r * 1.3); c.lineTo(bx, y + r * 1.08); c.lineTo(bx + 4, y + r * 1.3); c.closePath(); c.fill(); var g = c.createRadialGradient(bx - r * 0.35, y - r * 0.4, r * 0.1, bx, y, r * 1.25); g.addColorStop(0, hex(col, '#FFFFFF', 0.45)); g.addColorStop(0.45, col); g.addColorStop(1, hex(col, '#1B1428', 0.25)); c.fillStyle = g; c.beginPath(); c.ellipse(bx, y, r, r * 1.12, 0, 0, 7); c.fill(); if(on){ c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = INK; c.beginPath(); c.ellipse(bx, y, r + 2.6, r * 1.12 + 2.6, 0, 0, 7); c.stroke(); } if(t != null) text(c, t, bx, y + 1, Math.min(r * 0.98, 16), '#fff', 'center', 900, null); return bx;
    }

    function drawBg(){ // the town: sky, hills, houses; the avenue with its milestones of age
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, f = G.floor, b = G.base, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); var hz = b - G.ph * 0.42;
      c.fillStyle = lin(c, 0, hz, [[0, '#9CCDE8'], [0.6, '#D3EAF2'], [1, '#F7EEDB']]); c.fillRect(0, 0, W, hz + 2);
      c.fillStyle = '#A9C9BE'; c.beginPath(); c.moveTo(0, hz); for(i = 0; i <= 10; i++) c.lineTo(W * i / 10, hz - G.ph * (0.16 + 0.24 * rnd(i, 4))); c.lineTo(W, hz); c.fill();
      c.fillStyle = lin(c, hz, b, [[0, '#8DBB6E'], [1, '#6FA455']]); c.fillRect(0, hz - 1, W, b - hz + 2); c.fillStyle = lin(c, b - G.ph * 0.1, f, [[0, '#E3D4BC'], [1, '#CDB997']]); c.fillRect(0, b - G.ph * 0.1, W, f - b + G.ph * 0.1); c.fillStyle = '#B7A27E'; c.fillRect(0, b - G.ph * 0.1 - 4, W, 5); c.strokeStyle = 'rgba(120,95,60,.25)'; c.lineWidth = 1; for(i = -2; i < W / 46 + 2; i++){ c.beginPath(); c.moveTo(i * 46, b - G.ph * 0.1); c.lineTo(i * 46 - 20, f); c.stroke(); }
      return v;
    }
    function town(c, Y){ // houses are added and trees grow as the years pass
      var W = G.W, hz = G.base - G.ph * 0.42, n = Math.round(W / 62), i, u = G.ph / 130; for(i = 0; i < n; i++){ var born = 1950 + rnd(i, 51) * 72, g = ease((Y - born) / 4); if(g <= 0) continue; var x = (i + 0.2 + rnd(i, 52) * 0.5) * W / n, tall = born > 1985 && rnd(i, 55) < 0.55, w = (tall ? 26 : 36) * u * 1.15, h = (tall ? 58 + rnd(i, 53) * 34 : 22 + rnd(i, 53) * 10) * u * g, col = ['#D9B99A', '#C9CDD6', '#D8A48F', '#E6D7B4', '#B9C6CF'][Math.floor(rnd(i, 54) * 5)]; c.globalAlpha = 0.86; c.fillStyle = col; c.fillRect(x, hz + 4 - h, w, h); if(!tall){ c.fillStyle = ['#9B5A4A', '#7D6A5E', '#8C4B3C'][i % 3]; c.beginPath(); c.moveTo(x - 3 * u, hz + 4 - h); c.lineTo(x + w / 2, hz + 4 - h - 15 * u * g); c.lineTo(x + w + 3 * u, hz + 4 - h); c.fill(); } c.fillStyle = 'rgba(70,85,110,.45)'; var rows = Math.max(1, Math.floor(h / (13 * u))), q, z; for(q = 0; q < rows; q++) for(z = 0; z < (tall ? 3 : 2); z++) c.fillRect(x + w * (z + 0.35) / (tall ? 3.2 : 2.3), hz + 8 - h + q * 13 * u, 4.4 * u, 6 * u); c.globalAlpha = 1; }
      for(i = 0; i < W / 120; i++){ var tx = (i + 0.4 + rnd(i, 61) * 0.4) * 120, th = (22 + 34 * clamp((Y - 1950 + rnd(i, 62) * 20) / 80, 0.15, 1)) * u, by = G.base - G.ph * 0.13, sw = K.reduced() ? 0 : Math.sin(now0 * 0.7 + i) * 1.2; c.fillStyle = '#7A5638'; c.fillRect(tx - 1.6 * u, by - th * 0.5, 3.2 * u, th * 0.5); [['#4F8F47', 0, -0.72, 0.36], ['#5FA356', -0.2, -0.6, 0.27], ['#6BB060', 0.18, -0.85, 0.25]].forEach(function(q){ c.fillStyle = q[0]; c.beginPath(); c.arc(tx + q[1] * th + sw, by + q[2] * th, q[3] * th, 0, 7); c.fill(); }); }
    }
    /* a person of this birth year at this age, feet at (x, y), an adult h tall */
    function someone(c, b, age, x, y, h, al){ var k = age < 5 ? 6 : age < 15 ? 5 : (Math.round((b - 1885) / 5) * 3 + 1) % 5, old = k === 5 ? (Math.round(b / 5) % 2) : k < 5 && age >= 60 ? 1 : 0, im = figure(k, !!old, tone(b), Math.round(h * dpr)); if(!im) return; var H = h * BODY[k][3] * (age < 15 && age >= 5 ? 0.8 + (age - 5) * 0.02 : 1), w = H * im.width / im.height, ga = c.globalAlpha; c.globalAlpha = ga * al; c.drawImage(im, x - w / 2, y - H, w, H); c.globalAlpha = ga; }
    function walker(c, b, x, age, h, step){
      var kind = (Math.round((b - 1885) / 10) * 3 + 1) % 5, col = tone(b), o = clamp((age - 56) / 10, 0, 1), px = Math.round(h * dpr), B = BODY[kind], bob = K.reduced() ? 0 : Math.abs(Math.sin(step)) * h * 0.018, H = h * B[3] * (1 - 0.03 * clamp((age - 60) / 20, 0, 1)), ga = c.globalAlpha; c.fillStyle = 'rgba(50,40,30,.22)'; c.beginPath(); c.ellipse(x, G.base, h * 0.15, h * 0.025, 0, 0, 7); c.fill();
      c.save(); c.translate(x, G.base - bob); c.rotate(K.reduced() ? 0 : Math.sin(step) * 0.022); [[0, 1 - o], [1, o]].forEach(function(q){ if(q[1] <= 0.01) return; var im = figure(kind, !!q[0], col, px); if(!im) return; c.globalAlpha = ga * (q[0] ? q[1] : Math.min(1, q[1] * 1.6)); var w = H * im.width / im.height; c.drawImage(im, -w / 2, -H, w, H); }); c.restore(); return H;
    }
    function trail(c, w, b, Y, wd, al){ var a, s0 = Math.max(X.Y0, b + 20), e = Math.min(Y, b + 80), k = 0; if(e <= s0) return null; c.beginPath(); for(a = s0; ; a = Math.min(e, a + 0.5)){ var px = xa(a - b), py = ys(X.score(w, b, a)); if(k++) c.lineTo(px, py); else c.moveTo(px, py); if(a >= e) break; } c.globalAlpha = al; c.lineJoin = c.lineCap = 'round'; c.lineWidth = wd + 3; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); c.lineWidth = wd; c.strokeStyle = tone(b); c.stroke(); c.globalAlpha = 1; return [xa(s0 - b), ys(X.score(w, b, s0))]; }
    function townPaint(c){
      var st = S.st, W = G.W, Y = V.Y, w = V.w, nar = G.nar, i, q = S.q, rd = K.reduced(); town(c, Y); for(i = 0; i < 4; i++) cloud(c, ((rnd(i, 71) * (W + 240) + (rd ? 0 : now0) * (5 + i * 2)) % (W + 240)) - 120, G.top * 0.5 + i * 17 + 8, 60 + i * 18, 0.6);
      // score marks in the sky, ages on the milestones
      c.setLineDash([2, 7]); c.strokeStyle = 'rgba(51,71,91,.32)'; c.lineWidth = 1.4; for(i = 30; i <= 70; i += 10){ c.beginPath(); c.moveTo(nar ? 20 : 40, ys(i)); c.lineTo(W - 8, ys(i)); c.stroke(); if(!G.low || i % 20 === 10) text(c, String(i), nar ? 4 : 14, ys(i), nar ? 11 : 13, '#3B4E61', 'left', 800); } c.setLineDash([]); text(c, 'score', nar ? 4 : 14, nar ? ys(30) + 17 : ys(70) - 19, nar ? 11 : 13, '#3B4E61', 'left', 900);
      for(i = 20; i <= 80; i += 10){ var mx = xa(i), my = G.base + (G.low ? 15 : 23), mw = nar ? 30 : 42, mh = nar ? 20 : 24; round(c, mx - mw / 2, my - mh / 2, mw, mh, 7); c.fillStyle = '#F8F2E6'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#9C8763'; c.stroke(); text(c, String(i), mx, my + 1, nar ? 12.5 : 14.5, '#54452B', 'center', 900); } if(!nar) text(c, 'age', G.x0 - 42, G.base + (G.low ? 15 : 23), 14, '#54452B', 'center', 900);
      // the lives, then the snapshot, then the people of this year
      if(V.lives > 0) X.BIRTHS.forEach(function(b){ if(b !== st.b) trail(c, w, b, mix(X.Y0, X.Y1, V.lives), 3, 0.62); });
      c.beginPath(); for(i = 20; i <= 80; i += 2){ var sy = ys(X.score(w, Y - i, Y)); if(i === 20) c.moveTo(xa(i), sy); else c.lineTo(xa(i), sy); } c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = SLATE; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke();
      var t0 = trail(c, w, st.b, Y, 5.5, 1), sw = function(b){ return rd ? 0 : Math.sin(now0 * 0.9 + b) * 2; };
      X.BIRTHS.forEach(function(b){ var a = Y - b; if(a <= 16 || a >= 84) return; var al = clamp(Math.min((a - 16) / 4, (84 - a) / 4), 0, 1), x = xa(a), on = b === st.b, h; c.globalAlpha = al; h = walker(c, b, x, a, G.ph, Y * 3.2 + b); var y = ys(X.score(w, b, Y)); balloon(c, x, y, on ? G.r * 1.12 : G.r, tone(b), String(Math.round(X.score(w, b, Y))), sw(b), x + G.ph * 0.14, G.base - h * 0.52, on); c.globalAlpha = al; pill(c, nar ? String(b) : 'born ' + b, x, G.base - (G.low ? 5 : 3), tone(b), 'center', nar ? 10.5 : G.low ? 11 : 12.5); c.globalAlpha = 1; });
      // signs: the year, the two lines
      var px = nar ? 13 : 15, syy = G.sy + (nar ? 14 : 17), p1 = pill(c, 'Snapshot of ' + Math.round(Y), nar ? 6 : 14, syy, '#FFFFFF', 'left', px, SLATE); if(nar) pill(c, 'Followed: born ' + st.b, 6, syy + 27, tone(st.b), 'left', px); else pill(c, 'Followed: born ' + st.b, p1[1] + 10, syy, tone(st.b), 'left', px);
      if(st.id === 'year' && Y >= 2000 && !(q && !q.done)) pill(c, nar ? '2000: all jump' : 'In 2000 every group jumps', W - (nar ? 6 : 14), syy, '#8C5A00', 'right', px);
    }
    function strip(c, lab, a, b, step, cur, name){ // the calendar under the picture
      var y0 = G.floor, i, x = function(v){ return G.trk[0] + (G.trk[2] - G.trk[0]) * (v - a) / (b - a); }; c.fillStyle = '#FBF6EA'; c.fillRect(0, y0, G.W, G.strip); c.fillStyle = 'rgba(60,50,30,.2)'; c.fillRect(0, y0, G.W, 2); c.fillStyle = '#D8CDB4'; round(c, x(a) - 6, G.trk[1] - 6, x(b) - x(a) + 12, 12, 6); c.fill(); for(i = a; i <= b; i += step) if(!G.nar || (i - a) % (step * 2) === 0) text(c, String(i), x(i), G.trk[1] + (G.low ? 22 : 26), G.nar ? 11.5 : 13, '#4A4458', 'center', 800); if(!G.nar) text(c, lab, 14, G.trk[1], 14, '#4A4458', 'left', 900);
    }

    /* ---- the club */
    function clubPaint(c){
      var st = S.st, W = G.W, nar = G.nar, C = X.club(V.age, st.who), T1 = X.club(st.age, st.who), n = C.list.length, i, rd = K.reduced(), yk = function(v){ return mix(G.bot, G.top, (v - 14) / 38); }, lost = X.LOSS * (V.age - 65); for(i = 0; i < 4; i++) cloud(c, ((rnd(i, 71) * (W + 240) + (rd ? 0 : now0) * (5 + i * 2)) % (W + 240)) - 120, G.top * 0.5 + i * 17 + 8, 60 + i * 18, 0.6); town(c, 2005);
      c.setLineDash([2, 7]); c.strokeStyle = 'rgba(51,71,91,.32)'; c.lineWidth = 1.4; for(i = 20; i <= 50; i += 10){ c.beginPath(); c.moveTo(nar ? 22 : 46, yk(i)); c.lineTo(W - 8, yk(i)); c.stroke(); text(c, String(i), nar ? 4 : 16, yk(i), nar ? 11 : 13, '#3B4E61', 'left', 800); } c.setLineDash([]); text(c, 'kg', nar ? 4 : 16, yk(50) - 17, nar ? 11 : 13, '#3B4E61', 'left', 900);
      var x0 = nar ? 34 : 88, x1 = W - (nar ? 16 : 50), dx = (x1 - x0) / n, h = Math.min(G.ph, dx * 2.7), order = C.list.slice();
      // the mean of those present, eased while people leave; the mean at the start as a dashed line
      var wsum = 0, msum = 0; C.list.forEach(function(p){ var a = 1 - ease(V.out[p.id] || 0); wsum += a; msum += a * p.now; }); var m = msum / wsum, y1 = yk(m), y2 = yk(C.first); c.setLineDash([9, 7]); c.lineWidth = 3; c.strokeStyle = SLATE; c.beginPath(); c.moveTo(x0 - 10, y2); c.lineTo(x1 + 8, y2); c.stroke(); c.setLineDash([]); c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(x0 - 10, y1); c.lineTo(x1 + 8, y1); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
      // people who left walk off to the right and their balloons go gray and small
      order.forEach(function(p, k){ var x = x0 + (k + 0.5) * dx, o = V.out[p.id] || 0, e = ease(o), col = hex(tone(1945 + (k % 3) * 0), '#9AA3AD', e), y = yk(p.now), kind = [0, 1, 2, 3, 4][k % 5]; if(o < 1){ c.globalAlpha = 1 - e; var xx = x + e * dx * 1.6, im = figure(kind, true, '#33895C', Math.round(h * dpr)); c.fillStyle = 'rgba(50,40,30,.22)'; c.beginPath(); c.ellipse(xx, G.base, h * 0.16, h * 0.026, 0, 0, 7); c.fill(); if(im){ var H = h * BODY[kind][3], w = H * im.width / im.height; c.save(); c.translate(xx, G.base); c.rotate(o > 0 && !rd ? Math.sin(o * 26) * 0.04 : 0); c.drawImage(im, -w / 2, -H, w, H); c.restore(); } c.globalAlpha = 1; }
        var ry = yk(p.start), r = nar ? 11.5 : G.r; c.globalAlpha = 1 - e; c.setLineDash([3, 3]); c.lineWidth = 2; c.strokeStyle = '#1C5E40'; c.beginPath(); c.ellipse(x, ry, r, r * 1.12, 0, 0, 7); c.stroke(); c.setLineDash([]); if(y - ry > r * 0.6){ c.beginPath(); c.moveTo(x, ry + r * 0.2); c.lineTo(x, y - r * 1.3); c.lineWidth = 2; c.stroke(); }
        if(o < 1) balloon(c, x, y, r, '#33895C', W < 900 ? String(Math.round(p.now)) : X.f1(Math.round(p.now * 10) / 10), rd ? 0 : Math.sin(now0 * 0.9 + k * 2) * 1.6, x + h * 0.13, G.base - h * 0.5, false); c.globalAlpha = 1; if(o > 0){ c.globalAlpha = e; text(c, W < 900 ? 'left' : 'left at ' + (p.leaves || ''), x, G.base - h * 0.3, nar ? 10.5 : 12.5, '#5A5140', 'center', 800, 'rgba(255,253,246,.85)'); c.globalAlpha = 1; } });
      var px = nar ? 13 : 15, yy = G.sy + (nar ? 14 : 17), p1 = pill(c, 'Mean now: ' + X.f1(Math.round(m * 10) / 10) + ' kg', nar ? 6 : 14, yy, '#FFFFFF', 'left', px, SLATE), t2 = 'Mean at 65: ' + X.f1(C.first) + ' kg'; pill(c, t2, nar ? 6 : p1[1] + 10, nar ? yy + 27 : yy, SLATE, 'left', px); pill(c, V.age < 65.5 ? 'All 12 are here' : 'Each lost ' + X.f1(Math.round(lost * 10) / 10) + ' kg', W - (nar ? 6 : 14), nar ? yy + 27 : yy, '#1C5E40', 'right', px); void T1;
    }

    /* ---- the board: a table of ages, birth year by test year */
    function boardBg(c, W, H){ c.fillStyle = lin(c, 0, H, [[0, '#EFE6D6'], [1, '#DCCBB0']]); c.fillRect(0, 0, W, H); var m = G.nar ? 8 : 18; c.save(); c.shadowColor = 'rgba(40,30,20,.4)'; c.shadowBlur = 16 * dpr; c.shadowOffsetY = 6 * dpr; round(c, m, m, W - m * 2, H - m * 2, 14); c.fillStyle = '#8A6239'; c.fill(); c.restore(); round(c, m + 9, m + 9, W - m * 2 - 18, H - m * 2 - 18, 7); c.fillStyle = lin(c, m, H - m, [[0, '#2F5548'], [1, '#26463B']]); c.fill(); for(var i = 0; i < 14; i++){ c.strokeStyle = 'rgba(255,255,255,.012)'; c.lineWidth = 16; c.beginPath(); c.moveTo(m + 20 + rnd(i, 1) * W * 0.8, m + 20 + rnd(i, 2) * H * 0.8); c.lineTo(m + 60 + rnd(i, 3) * W * 0.8, m + 20 + rnd(i, 4) * H * 0.8); c.stroke(); } return m + 9; }
    function gridPaint(c){
      var q = S.q, p = q.p, g = p.grid, W = G.W, H = G.H, nar = G.nar, m = boardBg(c, W, H), R = g.births.length, C = g.years.length, on = q.done && g.after ? g.after : g.on, isOn = function(i, j){ return on.some(function(o){ return o[0] === i && o[1] === j; }); }, lw = nar ? 74 : 150, top = m + (nar ? 58 : 84), cw = Math.min((W - m * 2 - lw - 16) / C, 230), ch = Math.min((H - top - m - (nar ? 30 : 46)) / R, 210), x0 = m + lw + Math.max(0, (W - m * 2 - lw - 16 - cw * C) / 2), i, j, t = q.done && !K.reduced() ? clamp((now0 - (q.at || 0)) / 0.7, 0, 1) : 1, f = nar ? 14 : 18, name = { cross: 'one column', long: 'one row', seq: 'several rows', lag: 'one age', micro: 'many looks at one spot' };
      text(c, 'tested in', x0 + cw * C / 2, m + (nar ? 16 : 22), nar ? 13 : 16, '#CFE3D8', 'center', 800); for(j = 0; j < C; j++) text(c, String(g.years[j]), x0 + cw * (j + 0.5), top - (nar ? 15 : 20), f + 1, '#FFFDF4', 'center', 900);
      for(i = 0; i < R; i++){ text(c, (nar ? '' : 'born ') + g.births[i], x0 - (nar ? 10 : 18), top + ch * (i + 0.5), nar ? 13.5 : f, '#FFFDF4', 'right', 900); for(j = 0; j < C; j++){ var x = x0 + cw * j + 4, y = top + ch * i + 4, w = cw - 8, h = ch - 8, a = g.years[j] - g.births[i], O = isOn(i, j), v = g.val && g.val[i][j]; round(c, x, y, w, h, 10); c.fillStyle = O ? '#FFE08A' : 'rgba(255,255,255,.09)'; if(O && g.after) c.globalAlpha = t; c.fill(); c.globalAlpha = 1; c.lineWidth = O ? 3 : 1.5; c.strokeStyle = O ? '#FFF6D8' : 'rgba(255,255,255,.35)'; c.stroke(); var col = O ? '#3A2A08' : '#DDEBE3'; var fh = Math.min(h * 0.92, w * 1.25), fx = x + Math.min(w * 0.27, fh * 0.42 + 6), tx = x + w * (O && a >= 0 ? 0.66 : 0.5), al = O && g.after ? t : 1; if(O && a >= 0){ c.save(); round(c, x, y, w, h, 10); c.clip(); someone(c, g.births[i], a, fx, y + h * 0.97, fh, al); c.restore(); } if(v != null){ text(c, String(v), tx, y + h * 0.4, nar ? 20 : 30, col, 'center', 900); text(c, (w < 90 ? '' : 'at age ') + a, tx, y + h * 0.72, nar ? 11.5 : 14, col, 'center', 800); } else if(a >= 0) text(c, O || !g.val ? (nar || w < 110 ? '' : 'age ') + a : '', tx, y + h / 2 + 1, nar ? 16 : 18, col, 'center', 900); } }
      if(nar) text(c, 'born in', x0 - 10, top - 15, 11.5, '#CFE3D8', 'right', 800);
      if(q.done && g.micro){ var bx = x0 + cw * 1.5, by = top + ch * 2.5; for(i = 0; i < 12; i++){ if(i / 12 > t) break; c.fillStyle = '#FFE08A'; c.beginPath(); c.arc(bx - cw * 0.38 + i * cw * 0.069, by + ch * 0.27, nar ? 2.6 : 4.4, 0, 7); c.fill(); } }
      // after the answer: arrows that say what differs along the marked cells
      var foot = H - m - (nar ? 15 : 24), say1 = p.type === 'design' && q.done ? { cross: 'One year: age and birth year change together', long: 'One birth year: only this group grows older', seq: 'Several rows: age and birth year come apart', lag: 'One age: only the birth year differs' }[p.kind] : p.type === 'pick' && q.done ? cap(name[p.kind]) : g.val ? 'mean scores' : 'the numbers are ages'; text(c, say1, x0 + cw * C / 2, foot, nar ? 12.5 : 15.5, q.done && !/numbers|mean/.test(say1) ? '#FFE08A' : '#CFE3D8', 'center', 900);
      if(p.type === 'split' && q.done){ var cells = on, same = null, k; for(k = 0; k < 3; k++) for(i = k + 1; i < 3; i++) if(cells[k][0] === cells[i][0]) same = [cells[k], cells[i]]; var X1 = function(o){ return [x0 + cw * (o[1] + 0.5), top + ch * (o[0] + 0.5)]; }, A0 = X1(same[0]), B0 = X1(same[1]), ageOf = function(o){ return g.years[o[1]] - g.births[o[0]]; }, pr = null; for(k = 0; k < 3; k++) for(i = k + 1; i < 3; i++) if(ageOf(cells[k]) === ageOf(cells[i])) pr = [X1(cells[k]), X1(cells[i])]; [[A0, B0, '#8FE0F0', 'age: ' + Math.abs(g.val[same[0][0]][same[0][1]] - g.val[same[1][0]][same[1][1]])], [pr[0], pr[1], '#FFB59C', 'birth year: ' + (g.val[1][0] == null ? g.val[1][1] - g.val[0][0] : g.val[1][1] - g.val[0][1 - 0] && null)]].forEach(function(l, z){ if(z){ var cs = cells.filter(function(o, a1){ return cells.some(function(o2, a2){ return a1 !== a2 && ageOf(o) === ageOf(o2); }); }); l[3] = 'birth year: ' + Math.abs(g.val[cs[0][0]][cs[0][1]] - g.val[cs[1][0]][cs[1][1]]); } var mxx = (l[0][0] + l[1][0]) / 2, myy = (l[0][1] + l[1][1]) / 2; c.lineWidth = 5; c.strokeStyle = l[2]; c.lineCap = 'round'; c.setLineDash([]); var ax = mix(l[0][0], l[1][0], 0.27), ay = mix(l[0][1], l[1][1], 0.3), bx2 = mix(l[0][0], l[1][0], 0.27 + 0.46 * t), by2 = mix(l[0][1], l[1][1], 0.3 + 0.4 * t); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx2, by2); c.stroke(); pill(c, l[3], mxx, myy, z ? '#A8432B' : '#0E6A7E', 'center', nar ? 12 : 14.5); }); }
    }
    function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
    /* ---- who came back: everybody on the left, those who returned on the right */
    function backPaint(c){
      var q = S.q, p = q.p.club, W = G.W, H = G.H, two = W < 700, m = boardBg(c, W, H), un = p.N <= 40 ? 2 : p.N <= 100 ? 5 : 10, tot = Math.round(p.N / un), ret = Math.round(p.n / un), px = G.nar ? 12.5 : 15, i;
      [[0, 'At ' + p.a + ': ' + p.N + ' people, mean ' + p.m, tot], [1, 'At ' + p.a2 + ': ' + p.n + ' come back, mean ' + p.m2, ret]].forEach(function(b){ var bw = two ? W - m * 2 : (W - m * 2) / 2, bh = two ? (H - m * 2 - 16) / 2 : H - m * 2 - 16, x = m + (two ? 0 : b[0] * bw), y = m + (two ? b[0] * bh : 0); text(c, b[1], x + bw / 2, y + (G.nar ? 18 : 28), G.nar ? 14.5 : 18, '#FFFDF4', 'center', 900); var cols = 1, rows, h = 0, cc; for(cc = 3; cc <= 14; cc++){ var rr = Math.ceil(tot / cc), hh0 = Math.min((bh - (G.nar ? 66 : 116)) / (rr * 0.86 + 0.16), bw * 0.94 / cc * 2.1); if(hh0 > h){ h = hh0; cols = Math.min(cc, tot); rows = rr; } } var dx = Math.min(bw / (cols + 0.6), h * 0.6), sx = x + (bw - dx * cols) / 2, y0 = y + (G.nar ? 34 : 56) + Math.max(0, (bh - (G.nar ? 66 : 116) - h * (rows * 0.86 + 0.16)) / 2); for(i = 0; i < b[2]; i++){ var r = Math.floor(i / cols), stay = i < ret, im = figure((i * 3) % 5, true, stay ? '#3FA873' : '#A9AFB8', Math.round(h * dpr)); if(im){ var hh = h * BODY[(i * 3) % 5][3], w = hh * im.width / im.height; c.drawImage(im, sx + dx * (i % cols + 0.5) - w / 2, y0 + r * h * 0.86 + h - hh, w, hh); } }
        var yy = y + bh - (G.nar ? 14 : 26); if(!b[0]){ var L = 'came back: mean ' + p.s, R2 = q.done || p.ask !== 'left' ? 'left: mean ' + (q.done ? p.left : '?') : 'left: mean ?', g = 10, tw2 = pillW(c, L, px) + pillW(c, R2, px) + g, xx = x + (bw - tw2) / 2, e = pill(c, L, xx, yy, '#1C7A4B', 'left', px); pill(c, R2, e[1] + g, yy, '#5D6670', 'left', px); } else pill(c, q.done ? p.s + ' then, ' + p.m2 + ' now: ' + (p.s - p.m2) + ' lost' : 'the same people, later', x + bw / 2, yy, '#1C7A4B', 'center', px); });
      text(c, '1 figure = ' + un + ' people', W / 2, H - m - 9, G.nar ? 11.5 : 13, '#CFE3D8', 'center', 800);
    }
    function paint(){ if(!G) return; var c = cx, v = S.st.view; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); if(v === 'grid'){ gridPaint(c); return; } if(v === 'back'){ backPaint(c); return; } if(!bg) bg = drawBg(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.restore(); if(v === 'town'){ townPaint(c); strip(c, 'Year', X.Y0, X.Y1, 10); } else { clubPaint(c); strip(c, 'Age', 65, 85, 5); } }
    onArt = function(){ SPR = {}; paint(); };

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, t; if(q){ var p = q.p, g = p.grid; if(st.view === 'town'){ var sn = X.snapshot(st.w, st.Y), f = X.film(st.w, st.b, st.Y); t = 'Year ' + st.Y + '. Snapshot: ' + sn.young + ' at age 20, ' + sn.old + ' at age 80. The group born in ' + st.b + ': ' + f.from + ' at ' + f.a0 + ', ' + f.to + ' at ' + f.a1 + '.'; say(t); } else if(g) t = 'A table of birth years ' + g.births.join(', ') + ' by test years ' + g.years.join(', ') + '. Marked: ' + g.on.map(function(o){ return 'born ' + g.births[o[0]] + ', tested in ' + g.years[o[1]] + ', age ' + (g.years[o[1]] - g.births[o[0]]) + (g.val ? ', score ' + g.val[o[0]][o[1]] : ''); }).join('; ') + '.'; else t = p.club.N + ' people at ' + p.club.a + ', ' + p.club.n + ' of them again at ' + p.club.a2 + '.'; cv.setAttribute('aria-label', t); return; }
      if(st.view === 'town'){ why.style.setProperty('--film-l', hex(tone(st.b), '#1B1428', 0.35)); why.style.setProperty('--film-d', hex(tone(st.b), '#FFFFFF', 0.6)); } else { why.style.setProperty('--film-l', '#0B6A4A'); why.style.setProperty('--film-d', '#A5E6C6'); } cause.say(st.view === 'town' ? X.line(st.id, st.w, st.Y, st.b) : X.line2(st.age, st.who)); t = cause.text(); cv.setAttribute('aria-label', st.view === 'town' ? 'An avenue from age 20 to 80 in ' + st.Y + ', one group for each tenth birth year, each with a balloon at the height of its mean score. ' + t : 'Twelve people of ' + st.age + ', each with a balloon at the height of their grip strength. ' + t); say(t); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [Math.max((r.left + r.width / 2 - z.left) / k, 112), (r.top - z.top) / k + 4]; }
    var cue = K.cue(layer, { key: 'dvp-co-year', text: 'Drag the year', side: 'above', at: function(){ return at(knobEl(kY)); } });
    var tour = K.tour({ key: 'dvp-co', label: 'Show me how', steps: [
      { id: 'year', text: 'Drag the year. Everybody grows older, and the marked group draws its own line.', target: function(){ return knobEl(kY); } },
      { id: 'lives', text: 'Now see the lines that all groups really lived.', target: function(){ return bLives; } },
      { id: 'case', text: 'Try another town. Is its gap made by age, by birth year, or by both?', target: function(){ return pre.querySelector('[data-id="both"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ stop(); if(tab !== 'town'){ tabs.value('town'); setTab('town'); } var st = EX.town; st.id = PRESET = 'birth'; st.w = X.WORLD.birth; st.Y = X.Y0; st.b = 1945; st.lives = false; show(st); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); show(EX[v]); head.purpose(WHY[v]); T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'co-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Three things that make ages differ</h3><p><b>Age effect:</b> people change as they grow older.</p><p><b>Cohort effect:</b> people born in different years differ all their lives, for example because one group had more years of school.</p><p><b>Period effect:</b> something changes everybody in one year, old and young.</p><h3 class="ls-title-l">The designs</h3>' +
        T.dataTable(['', 'Shows', 'Watch for'], [['Cross-sectional', 'ages on one day', 'age and birth year change together'], ['Longitudinal', 'change in the same people', 'who leaves, practice, only one cohort'], ['Sequential', 'several cohorts, each followed', 'slow and costly']], 'In the picture: the white line, one colored line, all lines') +
        '<h3 class="ls-title-l">Is it like this in life?</h3><p>The town, the club and all scores are invented, and each town shows one cause in its pure form. Real life mixes them.</p><ul><li>In the Seattle Longitudinal Study, much of the early decline seen on one day was a difference between generations.</li><li>Researchers still argue how much. Timothy Salthouse (2014) holds that practice explains part of it: people who take a test again do better, so following them can hide a real loss.</li><li>In one large study (Salthouse, 2013) people over 50 who came back had scored a little higher at the start than those who did not. Among young adults it was the other way round. The gap in the club here is much larger, so that it can be seen.</li></ul>' +
        '<h3 class="ls-title-l">A limit of every study</h3><p>Age is the test year minus the birth year. So no table of scores alone can fully separate age, cohort and period. Researchers need more than the numbers: what happened in those years, and to whom. The tool knows the answer only because it made the town.</p><h3 class="ls-title-l">What is simplified</h3><p>Each group stands for thousands of people born in one year. In the first tab nobody leaves and nobody gets better by practice. In the second everybody loses 0.4 kg of grip a year. People leave a study because they move, lose interest or fall ill.</p>' +
        '<h3 class="ls-title-l">Where it comes from</h3><ul><li>Rudolph and others, 2020: age, period and cohort are often mixed up, in research as well.</li><li>Salthouse, 2013 and 2014: who comes back, and what practice does.</li><li>The Seattle study: see the notes on developmental designs.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'co-q'), det = el('div', 'ls-drill-det'), pick = null;
    function stOf(p){ return p.view === 'town' ? { view: 'town', w: p.w, id: p.kind, Y: p.start, b: p.follow, lives: false } : { view: p.view === 'grid' ? 'grid' : 'back' }; }
    function show(st){ stop(); S.st = st; tw = null; if(st.view === 'town'){ V.w = copy(st.w); V.Y = st.Y; V.lives = st.lives ? 1 : 0; } if(st.view === 'club'){ V.age = st.age; settleClub(); } G = null; layout(true); words(); wake(); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'co-form'), msg = el('div', 'co-msg'), sol = el('ol', 'co-sol'), act = el('div', 'co-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'co-num', '<span class="co-lab">' + (p.ask === 'loss' ? 'Real loss' : p.ask === 'left' ? 'Their mean at ' + p.club.a : p.ask === 'age' ? 'From growing older' : 'From birth year') + '</span><span class="co-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'co-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'co-op', '<input type="radio" name="co-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri co-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (p.view !== 'back' && p.type !== 'claim' && p.type !== 'repair' && p.type !== 'pick' || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = q.done ? msg.innerHTML : ''; };
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(p.free) seeTop();
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.f1(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(p.view === 'town'){ if(S.st.Y < 1995) S.st.Y = 1995; if(p.kind === 'year') S.st.Y = Math.max(S.st.Y, 2005); S.st.lives = true; } q.st = S.st; q.at = now0; Z.n++; if(q.first && !shown) Z.right++;
        var ans = inp ? X.f1(p.key) + ' ' + (p.key === 1 ? p.unit.replace(/^points$/, 'point') : p.unit) : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/<\/?b>/g, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + (/[.”]$/.test(ans) ? '' : '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'co-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('developmentalpsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(K.reduced()) fade(); sync(); if(p.view === 'club') layout(true); wake(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(q.done){ Z.cur = null; }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); if(tab === 'town') cue.show(); }
      refHtml(); if(user) T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'co-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.town); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) wake(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) wake(); });

    // read by the checks, never by the page
    window.__co = { S: S, V: V, G: function(){ return G; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, year: function(v){ kY.value(v); year(v); }, age: function(v){ S.st.age = v; sync(); words(); wake(); }, follow: follow, busy: function(){ return !!tw; } };
  });
})();
