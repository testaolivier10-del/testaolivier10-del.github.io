/* Positive Screen Lab (developmentalpsychology/tools/positive-screen-lab.html): docs/tools-v2-positive-screen-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: how many positive results are real depends on how rare the condition is. A town at dusk stands for 100,000
   pregnancies (a window is 100 of them). Blood samples run through one test, and everyone with a positive result stands in one
   room as a person: green blue those who have the condition, ochre the false alarms. Second tab: what each next step can say.

   Every number on the picture is in V.o (whole pregnancies). While a setting changes, V.o runs from the old counts to the new
   ones, and windows, room, labels and cause line all read V.o, so they cannot disagree.
   Model: DvpMath.positiveScreenLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.positiveScreenLab;
  if(!T || !X) return;
  var SLUG = 'positive-screen-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea, in both themes: green blue has the condition, ochre does not, plum the share that is real
  var HAS = '#0E7480', HASL = '#3FB7C2', NOT = '#94600F', NOTL = '#DDA23C', SAY = '#5B2A62', INK = '#2A2233', GRAY = '#8FA6CC';
  var SKIN = ['#F7D5BC', '#EBBB97', '#D09A6E', '#A56F49', '#77492F'], HAIR = ['#C79A5B', '#6B4426', '#2E1D14', '#1F1410', '#17100D'];

  /* ================================================================ a pregnant person, standing (40 wide, 84 tall, feet at 82) */
  function person(c, i, col, f){
    var sk = SKIN[Math.floor(rnd(i, 3) * 5)], hr = HAIR[clamp(SKIN.indexOf(sk) + (rnd(i, 4) < 0.4 ? 1 : 0), 0, 4)], st = Math.floor(rnd(i, 5) * 3), ed = hex(col, '#1E1A2A', 0.38), g; c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(40,25,30,.2)'; c.beginPath(); c.ellipse(20, 81.5, 13, 2.4, 0, 0, 7); c.fill();
    if(st === 0){ c.fillStyle = hr; c.beginPath(); c.moveTo(11.5, 12); c.quadraticCurveTo(9, 26, 12, 33); c.lineTo(28, 33); c.quadraticCurveTo(31, 26, 28.5, 12); c.closePath(); c.fill(); }
    if(st === 2){ c.fillStyle = hr; c.beginPath(); c.arc(20, 4.4, 3.9, 0, 7); c.fill(); }
    c.lineWidth = 5; c.strokeStyle = '#3C3A52'; c.beginPath(); c.moveTo(16.5, 62); c.lineTo(16, 78); c.moveTo(24, 62); c.lineTo(24.5, 78); c.stroke(); c.lineWidth = 4.4; c.strokeStyle = '#2B2333'; c.beginPath(); c.moveTo(15, 80); c.lineTo(17, 80); c.moveTo(24, 80); c.lineTo(26.5, 80); c.stroke();
    c.beginPath(); c.moveTo(14.5, 26); c.quadraticCurveTo(20, 23.5, 25.5, 26); c.bezierCurveTo(28.5, 31, 27.5, 35, 30.5, 42); c.bezierCurveTo(34, 50, 31, 57, 29.5, 67); c.lineTo(11.5, 67); c.bezierCurveTo(10.5, 52, 12.5, 40, 11.8, 32); c.closePath(); g = c.createLinearGradient(10, 26, 32, 66); g.addColorStop(0, hex(col, '#FFFFFF', 0.28)); g.addColorStop(0.5, col); g.addColorStop(1, hex(col, '#1E1A2A', 0.2)); c.fillStyle = g; c.fill(); c.lineWidth = 1.1; c.strokeStyle = ed; c.stroke();
    // one hand on the bump, one arm down
    c.lineWidth = 5; c.strokeStyle = hex(col, '#1E1A2A', 0.14); c.beginPath(); c.moveTo(13.6, 30); c.quadraticCurveTo(9.4, 39, 10.6, 47); c.moveTo(26, 30); c.quadraticCurveTo(30.5 + f, 37, 25 + f, 43); c.stroke(); c.fillStyle = sk; c.beginPath(); c.arc(10.8, 50, 2.6, 0, 7); c.fill(); c.beginPath(); c.arc(23.6 + f, 44.6, 2.6, 0, 7); c.fill();
    c.fillRect(17.6, 20, 4.8, 6); c.beginPath(); c.ellipse(20, 13, 7.6, 8.8, 0, 0, 7); c.fill(); c.lineWidth = 0.8; c.strokeStyle = hex(sk, '#5A2A12', 0.4); c.stroke();
    c.fillStyle = hr; c.beginPath(); c.moveTo(12, 14.5); c.bezierCurveTo(11, 3, 29, 3, 28, 14.5); c.quadraticCurveTo(25.5, 8.4, 20, 8.6); c.quadraticCurveTo(14, 8.4, 12, 14.5); c.closePath(); c.fill(); c.fillStyle = '#2A1B16'; c.beginPath(); c.arc(17.2, 14, 0.95, 0, 7); c.arc(22.9, 14, 0.95, 0, 7); c.fill(); c.lineWidth = 0.9; c.strokeStyle = hex(sk, '#7A1F1A', 0.6); c.beginPath(); c.moveTo(18.2, 18); c.quadraticCurveTo(20, 18.7, 21.8, 18); c.stroke();
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(){ return { view: 'town', age: 25, cond: 't21', test: 'cf', res: 'pos' }; }
    var EX = { town: fresh(), womb: { view: 'womb', week: 12, pick: 'screen' } }, tab = 'town', S = { mode: 'explore', q: null, st: EX.town }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, PRESET = 'a25';
    var V = { o: X.town(EX.town), t: 1 };

    /* ---- the stage */
    var WHY = { town: 'The rarer the condition, the larger the share of false alarms', womb: 'A screen gives a chance. A diagnostic test gives an answer' };
    var stage = el('div', 'ps-stage'), head = K.head({ purpose: WHY.town, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'town', items: [{ value: 'town', label: 'Who tests positive?', short: 'Positive?' }, { value: 'womb', label: 'What next?', short: 'What next?' }], onChange: function(v){ setTab(v); } });
    function group(cls, label, list, fn){ var g = el('div', cls); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); list.forEach(function(p){ var b = el('button', cls === 'ps-tog' ? 'ps-t' : 'ps-p', p[2] ? '<span class="ps-long">' + p[1] + '</span><span class="ps-short">' + p[2] + '</span>' : p[1]); b.type = 'button'; b.dataset.id = p[0]; b.setAttribute('aria-label', p[1]); b.addEventListener('click', function(){ fn(p[0]); }); g.appendChild(b); }); return g; }
    function mark(g, id){ [].forEach.call(g.children, function(b){ var on = b.dataset.id === id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    var PRE = [['a25', 'Age 25', '25'], ['a40', 'Age 40', '40'], ['t13', 'Trisomy 13', 'T13'], ['old', 'An older blood test', 'Older test'], ['neg', 'A negative result', 'Negative']];
    var pre = group('ps-pre', 'Examples', PRE, function(id){ preset(id); }), tests = group('ps-pre ps-tests', 'What to do next', X.STEPS.map(function(k){ return [k, X.STEP[k].label, X.STEP[k].short]; }), function(id){ pickTest(id); });
    var tog = group('ps-tog', 'The condition that is looked for', [['t21', 'Trisomy 21', 'T21'], ['t18', 'Trisomy 18', 'T18'], ['t13', 'Trisomy 13', 'T13']], function(id){ setCond(id); });
    var scene = el('div', 'ps-scene', '<svg class="ps-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ps-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), row = el('div', 'ps-row'); row.appendChild(pre); row.appendChild(tests); row.appendChild(tog);
    var below = el('div', 'ps-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why this many positive results are real' }), why = el('div', 'ps-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- controls on the picture */
    var kA = K.drag(layer, { key: 'dvp-ps-age', label: 'Mother’s age', min: 20, max: 40, step: 1, value: 25, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' years, 1 in ' + X.n0(X.oneIn(S.st.cond || 't21', v)); }, onInput: function(v){ var st = S.st; if(st.view !== 'town') return; if(!st.did || st.did.age == null || !held) st.did = { age: st.age }; held = true; st.age = v; PRESET = null; first(); if(S.q && S.q.touched) S.q.touched(); tour.did('age'); jump(true); } }), held = false;
    kA.el.addEventListener('pointerdown', function(){ held = false; }, true); kA.el.addEventListener('focusin', function(){ held = false; });
    var kW = K.drag(layer, { key: 'dvp-ps-week', label: 'Week of pregnancy', min: 10, max: 22, step: 1, value: 12, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return 'week ' + v; }, onInput: function(v){ var st = S.st; if(st.view !== 'womb') return; st.week = v; first(); A.need = X.open(st.pick, v) ? A.need : 0; words(); run(); paintIfStill(); } });
    function preset(id){
      first(); var st = fresh(); if(id === 'a40') st.age = 40; if(id === 't13') st.cond = 't13'; if(id === 'old') st.test = 'old'; if(id === 'neg') st.res = 'neg'; EX.town = S.st = st; PRESET = id; tour.did(id); jump(false); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'preset-' + id });
    }
    function setCond(c){ var st = S.st; if(st.cond === c) return; first(); st.did = { cond: st.cond }; st.cond = c; PRESET = null; tour.did(c); jump(false); }
    function pickTest(k){ var st = S.st; if(st.pick === k && A.need === 1) return; first(); st.pick = k; A.need = K.reduced() ? 1 : 0; if(K.reduced()) fade(); sync(); words(); run(); paintIfStill(); }
    function first(){ cue.hide(true); }
    function agesOn(){ return S.st.view === 'town' && !S.st.fix && (!S.q || S.q.p.make && !S.q.done); }
    function sync(){
      var st = S.st, town = st.view === 'town', on = agesOn(); kA.hide(!on); kW.hide(st.view !== 'womb' || !!S.q); if(town && st.age) kA.value(st.age); if(st.view === 'womb') kW.value(st.week);
      pre.hidden = !town; tog.hidden = !town || !!S.q; tests.hidden = town; mark(pre, PRESET); mark(tog, st.cond); mark(tests, st.pick);
      [].forEach.call(tog.children, function(b){ b.disabled = st.test === 'old' && b.dataset.id !== 't21'; if(b.disabled) b.title = 'The older test’s numbers here are for trisomy 21'; else b.removeAttribute('title'); });
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, v = S.st.view, ph = vw < 600, up = vw >= 1000 || vh <= 540 && vw >= 700, home = up || S.q ? row : layer.el; if(tog.parentNode !== home) home.appendChild(tog); if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ scene.style.height = (S.q.p.make ? (ph ? 500 : 600) : v === 'two' ? (ph ? 400 : 340) : v === 'womb' ? (ph ? 330 : 430) : (ph ? 380 : 480)) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 90 : 104)), ph ? 490 : 580, ph ? 600 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var st = S.st, nar = W < 620, g = { W: W, H: H, nar: nar, view: st.view }, on = agesOn(), inTog = tog.parentNode === layer.el && !tog.hidden && !S.q;
      if(st.view === 'town'){
        var y = inTog ? 50 : 0; g.sky = y + (on ? (nar ? 74 : 80) : (nar ? 38 : 44)); g.townY = Math.round(H * (nar ? (on ? 0.47 : 0.42) : (H < 540 ? 0.44 : 0.46))); g.band = nar ? 52 : 60; g.room = g.townY + g.band; g.pill = nar ? 13 : 15; g.crY = g.room + (nar ? 70 : 52); g.crH = H - g.crY - 8;
        g.age = nar ? [38, y + 52, W - 38, y + 52] : [Math.max(236, W * 0.2), y + 31, Math.min(W - 70, W * 0.72), y + 31]; g.ageY = nar ? y + 20 : y + 31; kA.place(g.age); g.win = windows(g);
      } else if(st.view === 'two'){ var v2 = W < 700; g.rooms = v2 ? [[0, 0, W, H / 2 - 3], [0, H / 2 + 3, W, H / 2 - 3]] : [[0, 0, W / 2 - 4, H], [W / 2 + 4, 0, W / 2 - 4, H]]; }
      else {
        g.foot = S.q ? 0 : nar ? 76 : 84; var side = W >= 900 && !S.q ? 250 : 0, slipOn = !S.q || S.q.done && /cvs|amnio|scan/.test(st.pick), cardW = nar || !slipOn ? 0 : Math.min(230, W * 0.26), aw = W - side - cardW - 20, ah = H - g.foot - (nar ? (S.q ? 20 : 122) : 24); g.k = Math.min(aw / 640, ah / 440); g.wx = side + (aw - 640 * g.k) / 2 + 6; g.wy = (nar ? 8 : 14) + Math.max(0, (ah - 440 * g.k) / 2); g.side = side;
        g.card = !slipOn ? null : nar ? (S.q ? null : [12, H - g.foot - 106, W - 24, 98]) : [W - cardW - 16, Math.max(20, H * 0.14), cardW, Math.min(H - g.foot - 60, 270)]; g.wk = [nar ? 34 : 70, H - 40, W - (nar ? 34 : 70), H - 40]; kW.place(g.wk);
      }
      G = g; scene.classList.toggle('is-day', st.view === 'womb'); bg = null; SPR = {}; sync(); paint(); if(cue.active()) cue.place();
    }
    /* 1,000 windows in blocks of flats: the largest windows that fit, and an order in which they turn green blue */
    function windows(g){
      var W = g.W, H = g.townY - g.sky - 16, p, cols, out = [], blocks = [], i, j;
      for(p = 22; p > 5; p -= 0.25){ cols = Math.floor((W - 16) / p * 0.85); if(1000 / cols * 1.34 * p * 1.12 <= H) break; }
      var x = 8, left = cols, k = 0, avg = 1000 / cols, tot = 0; while(left > 0){ var w = Math.min(left, 4 + Math.floor(rnd(k, 1) * 4)); if(left - w < 3) w = left; blocks.push({ c: w, r: Math.max(3, Math.round(avg * (0.68 + rnd(k, 2) * 0.62))) }); left -= w; k++; }
      blocks.forEach(function(b){ tot += b.c * b.r; }); for(i = 0; Math.abs(tot - 1000) > 0 && i < 4000; i++){ var b = blocks[Math.floor(rnd(i, 9) * blocks.length)], d = tot < 1000 ? 1 : -1; if(b.r + d < 3 || b.r + d > avg * 1.34) continue; if(Math.abs(tot + d * b.c - 1000) < Math.abs(tot - 1000)){ b.r += d; tot += d * b.c; } else if(i > 600) break; }
      var gap = (W - 16 - cols * p) / Math.max(1, blocks.length - 1), n = 0, py = p * 1.12, base = g.townY - 6; blocks.forEach(function(b, q){ b.x = x; b.w = b.c * p; b.h = b.r * py + 5; b.y = base - b.h; for(i = 0; i < b.r; i++) for(j = 0; j < b.c; j++) if(n < 1000){ out.push([x + j * p + p * 0.18, b.y + 5 + i * py + py * 0.1, p * 0.64, py * 0.7]); n++; } x += b.w + gap; });
      for(q = blocks[blocks.length - 1]; n < 1000; n++){ var u = n - (1000 - (1000 - tot)), bb = blocks[u % blocks.length]; out.push([bb.x + p * 0.18 + p * (Math.floor(u / blocks.length) % bb.c), bb.y - py * 0.86, p * 0.64, py * 0.7]); bb.top = true; } // the last few go on the roofs
      var q, ord = M.shuffle(M.rng(77), out.map(function(_, i){ return i; })); return { list: out, blocks: blocks, ord: ord, p: p };
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, now0 = 0, seen = true, tw = null, idle = 0, A = { need: 0 }, crowd = null;
    function numbers(st){ return st.fix || X.town(st); }
    function jump(drag){ // the counts run from the old setting to the new one
      var st = S.st, b = numbers(st); sync(); if(K.reduced()){ V.o = b; tw = null; fade(); words(); paint(); return; }
      tw = { t: 0, d: drag ? 0.16 : 0.75, a: V.o, b: b }; words(); run();
    }
    var KEYS = ['has', 'tp', 'fp', 'miss'];
    function blend(a, b, e){ var o = { N: b.N }; KEYS.forEach(function(k){ o[k] = Math.round(Math.exp(mix(Math.log(a[k] + 1), Math.log(b[k] + 1), e)) - 1); }); o.tp = Math.min(o.tp, o.has); o.miss = o.has - o.tp; o.not = o.N - o.has; o.pos = o.tp + o.fp; o.clear = o.not - o.fp; o.neg = o.clear + o.miss; o.ppv = o.pos ? o.tp / o.pos : 0; return o; }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function paintIfStill(){ if(K.reduced()){ A.need = X.open(S.st.pick, S.st.week) ? 1 : 0; paint(); } }
    function run(){ idle = 0; if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; idle += dt; var st = S.st;
      if(tw){ idle = 0; tw.t += dt / tw.d; if(tw.t >= 1){ V.o = tw.b; tw = null; } else V.o = blend(tw.a, tw.b, ease(tw.t)); words(); }
      if(st.view === 'womb'){ var go = X.open(st.pick, st.week) ? 1 : 0; if(A.need !== go){ idle = 0; A.need = go > A.need ? Math.min(1, A.need + dt / 1.5) : Math.max(0, A.need - dt / 0.4); } if(A.week == null) A.week = st.week; if(Math.abs(A.week - st.week) > 0.01){ idle = 0; A.week += clamp(st.week - A.week, -dt * 14, dt * 14); } else A.week = st.week; }
      if(idle < 1.2 || (tick.odd = !tick.odd)) paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function pillW(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.3; }
    function pill(c, t, x, y, col, al, px){ var w = pillW(c, t, px), h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 3, G.W - w - 3); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return [x0, x0 + w]; }
    function shade(c, x, y, w, h, r, col){ c.save(); c.shadowColor = 'rgba(30,25,45,.3)'; c.shadowBlur = 12 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }
    function lin(c, y0, y1, a){ var g = c.createLinearGradient(0, y0, 0, y1); a.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }

    function roomBg(c, x, y, w, h){ // a warm waiting room: wall, rail, floor, a window and a plant
      c.fillStyle = lin(c, y, y + h, [[0, '#F6E7D8'], [1, '#EBD3BF']]); c.fillRect(x, y, w, h); var fl = y + h * 0.46; c.fillStyle = lin(c, fl, y + h, [[0, '#B98B63'], [1, '#D3A87C']]); c.fillRect(x, fl, w, y + h - fl); c.fillStyle = '#FBF4EA'; c.fillRect(x, fl - 7, w, 7); c.strokeStyle = 'rgba(100,60,30,.2)'; c.lineWidth = 1; for(var i = 1; i < 9; i++){ var yy = fl + (y + h - fl) * Math.pow(i / 9, 1.4); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, st = S.st, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      if(st.view === 'town'){
        var ty = G.townY; c.fillStyle = lin(c, 0, ty, [[0, '#27305C'], [0.45, '#5B4E86'], [0.8, '#C77F8C'], [1, '#F2B583']]); c.fillRect(0, 0, W, ty);
        for(i = 0; i < W / 14; i++){ c.fillStyle = 'rgba(255,255,255,' + (0.25 + rnd(i, 4) * 0.6) + ')'; c.beginPath(); c.arc(rnd(i, 1) * W, rnd(i, 2) * ty * 0.45, 0.6 + rnd(i, 3) * 0.9, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(70,50,95,.55)'; c.beginPath(); c.moveTo(0, ty); for(i = 0; i <= 12; i++) c.lineTo(W * i / 12, ty - (ty - G.sky) * (0.45 + 0.35 * rnd(i, 8))); c.lineTo(W, ty); c.closePath(); c.fill();
        G.win.blocks.forEach(function(b, q){ var col = ['#2F2A50', '#372F59', '#2A2C52', '#3D3358'][q % 4]; if(b.top){ c.fillStyle = hex(col, '#000000', 0.12); c.fillRect(b.x, b.y - G.win.p * 1.05, b.w, G.win.p * 1.1); } c.fillStyle = col; c.fillRect(b.x - 2, b.y, b.w + 4, b.h + 6); c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(b.x - 4, b.y - 2, b.w + 8, 3); if(!b.top && rnd(q, 6) < 0.5){ c.fillStyle = col; c.fillRect(b.x + b.w * 0.6, b.y - 9, 7, 9); } });
        c.fillStyle = '#241F3E'; c.fillRect(0, ty - 6, W, 6);
        // the laboratory bench between town and room
        c.fillStyle = lin(c, ty, G.room, [[0, '#DDE6EC'], [1, '#C3D0D9']]); c.fillRect(0, ty, W, G.band); c.fillStyle = '#93A5B2'; c.fillRect(0, ty + G.band * 0.66, W, 5); c.fillStyle = '#75889680'; for(i = 0; i < W; i += 22) c.fillRect(i, ty + G.band * 0.66 + 5, 9, 3); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, ty, W, 2);
        roomBg(c, 0, G.room, W, H - G.room);
      } else if(st.view === 'two') G.rooms.forEach(function(r){ roomBg(c, r[0], r[1], r[2], r[3]); });
      else {
        c.fillStyle = lin(c, 0, H, [[0, '#E9EFE6'], [1, '#D3E0D6']]); c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.35)'; for(i = 0; i < W; i += 60) c.fillRect(i, 0, 28, H);
        if(G.foot){ c.fillStyle = '#F7F1E4'; c.fillRect(0, H - G.foot, W, G.foot); c.fillStyle = 'rgba(60,50,30,.16)'; c.fillRect(0, H - G.foot, W, 2); }
      }
      return v;
    }

    function sprite(i, role, px, f){
      var key = i + role + Math.round(px * 2) + f; if(SPR[key]) return SPR[key]; if((SPR.n = (SPR.n || 0) + 1) > 1500) SPR = { n: 0 };
      var u = px / 84, o = document.createElement('canvas'), c = o.getContext('2d'); o.width = Math.max(1, Math.ceil(40 * u * dpr)); o.height = Math.max(1, Math.ceil(84 * u * dpr)); c.scale(o.width / 40, o.height / 84); person(c, i, role === 'has' ? HASL : role === 'not' ? NOTL : GRAY, f); return (SPR[key] = o);
    }
    /* n people in a box, filled column by column from the left: first those who have the condition */
    function people(c, a, b, x, y, w, h, gray){
      var n = a + b, k, cols, rows; if(!n) return; for(k = Math.min(62, h / 2.02); k > 2; k *= 0.97){ cols = Math.floor(w / k); rows = Math.floor((h - k * 2.1) / (k * 1.02)) + 1; if(rows > 0 && cols * rows >= n) break; }
      cols = Math.ceil(n / rows); if(cols * k < w * 0.7 && rows > 1){ rows = Math.max(1, Math.min(rows, Math.ceil(n / Math.floor(w / k)))); cols = Math.ceil(n / rows); }
      var px = k * 2.1, pw = px * 40 / 84, dx = Math.min(k * 1.5, w / cols), x0 = x + (w - dx * cols) / 2, y0 = y + h - px - (rows - 1) * k * 1.02, r, q, few = n <= 260 && !K.reduced(), edge = x0 + dx * (a / rows);
      for(r = 0; r < rows; r++) for(q = 0; q < cols; q++){ var i = q * rows + r; if(i >= n) continue; var f = few && ((now0 * 0.35 + rnd(i, 31) * 9) % 5) < 0.6 ? 1.5 : 0; c.drawImage(sprite((i * 7 + r) % 24, gray ? 'gray' : i < a ? 'has' : 'not', px, f), x0 + q * dx + (dx - pw) / 2 + (r % 2 ? dx * 0.16 : -dx * 0.16), y0 + r * k * 1.02, pw, px); }
      return { edge: edge, k: k };
    }

    function bench(c, o, open){ // samples run into the machine; negative ones go on, positive ones drop into the room
      var W = G.W, y = G.townY, h = G.band, st = S.st, t = st.fix ? { find: S.q.p.find, flag: S.q.p.flag } : X.test(st), by = y + h * 0.66, mw = G.nar ? 206 : 372, mx = W / 2 - mw / 2, i, sp = 34, off = (now0 * 26) % sp, u = G.nar ? 0.8 : 0.86;
      function tube(x, yy, cap){ c.save(); c.translate(x, yy); c.scale(u, u); round(c, -4, -22, 8, 22, 4); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); round(c, -4, -14, 8, 14, 4); c.fillStyle = '#B5303C'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#6B7C88'; round(c, -4, -22, 8, 22, 4); c.stroke(); round(c, -5, -26, 10, 6, 2); c.fillStyle = cap; c.fill(); c.restore(); }
      for(i = -1; i * sp + off < mx; i++) tube(i * sp + off, by, '#6E7FC4'); for(i = Math.floor((mx + mw) / sp); i * sp + off < W + sp; i++) if(i * sp + off > mx + mw) tube(i * sp + off, by, '#FFFFFF');
      shade(c, mx, y - 8, mw, h + 4, 12, '#F7FAFC'); round(c, mx, y - 8, mw, h + 4, 12); c.lineWidth = 2; c.strokeStyle = '#8397A5'; c.stroke(); round(c, mx + 8, y - 1, mw - 16, h - 12, 7); c.fillStyle = '#22303C'; c.fill();
      var name = st.fix && !S.q.p.real ? 'An invented screen' : st.test === 'old' || st.fix && S.q.p.st && S.q.p.st.test === 'old' ? 'Older blood test' : 'Cell-free DNA', f1 = G.nar ? 13 : 16, f2 = G.nar ? 11 : 13.5; text(c, name, W / 2, y + h * 0.24, f1, '#fff', 'center', 900); text(c, G.nar ? 'finds ' + pcx(t.find) + ', false alarm ' + pcx(t.flag) : 'finds ' + pcx(t.find) + ', false alarm in ' + pcx(t.flag) + ' of the others', W / 2, y + h * 0.54, f2, '#BFE3EA', 'center', 700);
      // the way down, and a sample on it now and then
      if(open !== 'neg'){ c.fillStyle = '#8397A5'; c.fillRect(W / 2 - 15, y + h - 5, 30, 12); c.fillStyle = '#E8F0F4'; c.fillRect(W / 2 - 11, y + h - 5, 22, 12); if(!K.reduced()){ var ph = (now0 % 1.8) / 1.8; if(ph < 0.55){ c.save(); c.beginPath(); c.rect(W / 2 - 14, y + h + 5, 28, 60); c.clip(); c.globalAlpha = 1 - ph / 0.55; tube(W / 2, y + h + 6 + ph * 70, open === 'gray' ? GRAY : rnd(Math.floor(now0 / 1.8), 5) < o.ppv ? HASL : NOTL); c.restore(); } } }
      var wr = W - (mx + mw); if(wr > 180) text(c, open ? 'negative' : X.n0(o.neg) + ' negative', W - 12, y + 11, 12.5, '#3B4C58', 'right', 900); if(wr > 180) text(c, 'blood samples', 12, y + 11, 12.5, '#3B4C58', 'left', 900);
    }
    function pcx(v){ return String(+(v * 100).toFixed(2)) + '%'; }
    function townPaint(c){
      var st = S.st, q = S.q, p = q && q.p, o = V.o, W = G.W, nar = G.nar, w = G.win, hid = !!q && !q.done && !p.make, gray = hid, name = p ? p.name : X.COND[st.cond].name, i, share = o.has / o.N * 1000, pm = G.pill;
      // windows
      var full = Math.floor(share), part = share - full; for(i = 0; i < 1000; i++){ var r = w.list[i]; c.fillStyle = ['#FFDF98', '#FFD27A', '#F8C46B', '#FFE9B4'][i % 4]; c.fillRect(r[0], r[1], r[2], r[3]); }
      for(i = 0; i <= full && i < 1000; i++){ r = w.list[w.ord[i]]; var a = i < full ? 1 : part; if(a <= 0) break; c.fillStyle = 'rgba(80,235,245,.35)'; c.beginPath(); c.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] * 1.5, 0, 7); c.fill(); c.fillStyle = '#17A9B8'; c.fillRect(r[0] - 1, r[1] + r[3] * (1 - a) - 1, r[2] + 2, r[3] * a + 2); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.strokeRect(r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2); }
      if(!K.reduced()) for(i = 0; i < 3; i++){ var cw = 46 + i * 16, xx = ((rnd(i, 1) * (W + 200) + now0 * (4 + i * 2)) % (W + 200)) - 100, yy = G.sky * 0.5 + i * 15; c.fillStyle = 'rgba(255,225,220,.16)'; [[0, 0, 0.3], [0.35, -0.12, 0.36], [0.75, 0, 0.28]].forEach(function(b){ c.beginPath(); c.ellipse(xx + b[0] * cw, yy + b[1] * cw, b[2] * cw, b[2] * cw * 0.42, 0, 0, 7); c.fill(); }); }
      // the sky line: age, and what the windows are
      if(agesOn()){ text(c, 'Mother’s age: ' + st.age, nar ? 12 : 18, G.ageY, nar ? 14.5 : 17, '#fff', 'left', 900); text(c, '20', G.age[0] - (nar ? 22 : 28), G.age[1], 13, '#fff', 'center', 800); text(c, '40', G.age[2] + (nar ? 22 : 28), G.age[1], 13, '#fff', 'center', 800); if(nar) text(c, '1 window = 100', W - 12, G.ageY, 12, '#FFE9C2', 'right', 800); else if(W - G.age[2] > 190) text(c, '1 window = 100', W - 18, G.ageY, 13.5, '#FFE9C2', 'right', 800); }
      else text(c, X.n0(o.N) + ' pregnancies' + (p.make ? ', age ' + st.age : p.st ? ', age ' + p.st.age : ''), nar ? 12 : 18, G.sky * 0.5, nar ? 13.5 : 16, '#fff', 'left', 900);
      var lab = q && !p.make ? '1 in ' + X.n0(p.one) + (nar && name === 'the condition' ? ' has it' : ' has ' + name) : X.n0(o.has) + (nar ? ' have ' + name : ' of 100,000 pregnancies have ' + name); if(q && !p.make) pill(c, lab, W - 12, G.sky * 0.5, HAS, 'right', nar ? 12.5 : 14.5); else pill(c, lab, nar ? W / 2 : 18, G.sky + (nar ? 6 : -9), HAS, nar ? 'center' : 'left', nar ? 13 : 15);
      bench(c, o, st.res === 'neg' ? 'neg' : gray ? 'gray' : '');
      // the room
      var neg = st.res === 'neg', y1 = G.room + (nar ? 20 : 27), y2 = nar ? G.room + 49 : y1, box = people(c, neg ? Math.round(o.miss / 100) : o.tp, neg ? Math.round(o.clear / 100) : o.fp, nar ? 8 : 18, G.crY, W - (nar ? 16 : 36), G.crH, gray);
      if(hid){ pill(c, neg ? 'Negative results (1 person = 100)' : 'Everyone with a positive result', W / 2, y1 + (nar ? 14 : 0), '#4A4458', 'center', pm); return; }
      if(neg){ pill(c, (o.miss ? X.n0(o.miss) : 'None') + ' missed', nar ? 10 : 18, y2, HAS, 'left', pm); pill(c, X.n0(o.clear) + (nar ? ' do not have it' : ' do not have ' + name), W - (nar ? 10 : 18), y2, NOT, 'right', pm); sign(c, nar ? 'Negative (1 person = 100)' : 'Negative results (1 person = 100)', W / 2, y1); }
      else { pill(c, X.n0(o.tp) + (nar ? ' have it' : ' have ' + name), nar ? 10 : 18, y2, HAS, 'left', pm); pill(c, X.n0(o.fp) + ' false alarms', W - (nar ? 10 : 18), y2, NOT, 'right', pm); sign(c, p && p.make && !q.done ? '? of 100 are real' : X.of100(o.ppv) + ' are real', W / 2, y1); }
    }
    function sign(c, t, x, y){ var px = G.nar ? 14 : 18, w; c.font = '900 ' + px + 'px ' + font; w = c.measureText(t).width + px * 1.6; shade(c, x - w / 2, y - px, w, px * 2, 7, '#FFFDF8'); round(c, x - w / 2, y - px, w, px * 2, 7); c.lineWidth = 2.5; c.strokeStyle = SAY; c.stroke(); c.fillStyle = SAY; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 0.8); }
    function twoPaint(c){
      var q = S.q, p = q.p; [p.a, p.b].forEach(function(o, i){ var r = G.rooms[i], nar = r[2] < 520, sm = r[3] < 260, pm = nar ? 12.5 : 14.5, y = r[1] + 18; text(c, i ? p.nb : p.na, r[0] + r[2] / 2, y, nar ? 14 : 17, INK, 'center', 900); var y2 = y + (sm ? 26 : 34); c.save(); c.beginPath(); c.rect(r[0], r[1], r[2], r[3]); c.clip(); people(c, o.tp, o.fp, r[0] + 10, y2 + 18, r[2] - 20, r[3] - (y2 - r[1]) - 26, !q.done); c.restore();
        if(q.done){ pill(c, X.n0(o.tp) + ' real', r[0] + 10, y2, HAS, 'left', pm); pill2(c, X.n0(o.fp) + ' false alarms', r[0] + r[2] - 10, y2, NOT, pm); } else text(c, X.n0(o.pos) + ' positive results', r[0] + r[2] / 2, y2, pm, '#5A4A40', 'center', 800); });
    }
    function pill2(c, t, x, y, col, px){ pill(c, t, x - pillW(c, t, px), y, col, 'left', px); }

    /* ---- the second tab: where each sample comes from */
    var IMG = {}; function img(n){ if(!IMG[n]){ var i = new Image(), sc = document.querySelector('script[src*="scene-fx"]'); i.src = (sc ? sc.src.replace(/scene-fx\.js.*$/, '') : '../../assets/course/') + 'people/cast-' + n + '.webp'; i.onload = function(){ if(S.st.view === 'womb') paint(); }; IMG[n] = i; } return IMG[n]; }
    function seated(c, n, w, pose, x, y, h, flip){ var i = img(n); if(!i.complete || !i.naturalWidth) return; c.save(); c.translate(x, y); if(flip) c.scale(-1, 1); c.drawImage(i, pose * w, 0, w, 330, -h * w / 330 / 2, -h, h * w / 330, h); c.restore(); }
    function wombPaint(c){
      var st = S.st, q = S.q, p = q && q.p, done = !q || q.done, pick = st.pick, wk = A.week == null || K.reduced() ? st.week : A.week, grow = clamp((wk - 10) / 12, 0, 1), need = K.reduced() ? (X.open(pick, st.week) ? 1 : 0) : A.need, e = ease(need), nar = G.nar, H = G.H, W = G.W, bob = K.reduced() ? 0 : Math.sin(now0 * 1.1) * 4, px = clamp(14 / G.k, 13, 34);
      if(G.side){ // the counselor and Dalia
        var fy = H - G.foot - 6; c.fillStyle = 'rgba(120,90,60,.18)'; c.beginPath(); c.ellipse(G.side * 0.52, fy, G.side * 0.46, 11, 0, 0, 7); c.fill(); var h = Math.min(330, fy * 0.7); [[0.3, '#7A8FB0'], [0.76, '#A88B6A']].forEach(function(a){ c.fillStyle = a[1]; round(c, G.side * a[0] - 32, fy - h * 0.34, 64, h * 0.13, 6); c.fill(); c.fillRect(G.side * a[0] - 26, fy - h * 0.24, 6, h * 0.24); c.fillRect(G.side * a[0] + 20, fy - h * 0.24, 6, h * 0.24); }); seated(c, 'female2', 219, 9, G.side * 0.3, fy, h, false); seated(c, 'female', 220, 9, G.side * 0.76, fy, h, true); pill(c, 'counselor', G.side * 0.27, fy - h * 0.8, '#4A5B68', 'center', 12.5); pill(c, 'Dalia, 27', G.side * 0.78, fy - h * 0.8, '#4A5B68', 'center', 12.5);
        text(c, 'Her screen for trisomy 21', 18, 24, 14.5, INK, 'left', 900); text(c, 'is positive.', 18, 43, 14.5, INK, 'left', 900);
      }
      c.save(); c.translate(G.wx, G.wy); c.scale(G.k, G.k); // 640 by 440
      var cx0 = 320, cy = 246, R = mix(0.84, 1, grow), i, g;
      function egg(rx, ry){ c.beginPath(); c.ellipse(cx0, cy, rx * R, ry * R, 0, 0, 7); }
      // skin of the belly, wall of the uterus, fluid
      c.fillStyle = '#E9BE9D'; c.beginPath(); c.moveTo(20, 440); c.bezierCurveTo(10, 200, 130, 40, 320, 40); c.bezierCurveTo(510, 40, 630, 200, 620, 440); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = '#D6A27D'; c.stroke();
      egg(222, 176); g = c.createRadialGradient(cx0, cy, 120, cx0, cy, 230); g.addColorStop(0, '#E79C98'); g.addColorStop(1, '#C96F72'); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = '#A95458'; c.stroke();
      egg(194, 149); g = c.createRadialGradient(cx0 - 50, cy - 50, 20, cx0, cy, 210); g.addColorStop(0, '#F2FAF8'); g.addColorStop(1, '#BFE0E2'); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#E9C9C0'; c.stroke();
      if(!K.reduced()) for(i = 0; i < 7; i++){ var by = 1 - ((now0 * 0.05 + rnd(i, 3)) % 1); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(cx0 + (rnd(i, 4) - 0.5) * 230 * R, cy + (by - 0.5) * 190 * R, 2 + rnd(i, 5) * 3, 0, 7); c.fill(); }
      // placenta on the left wall, with its villi; the mother's vessels behind it
      var pxx = cx0 - 176 * R, pyy = cy - 34 * R; c.lineCap = 'round'; c.strokeStyle = '#B3202E'; c.lineWidth = 9; c.beginPath(); c.moveTo(pxx - 34, pyy - 70 * R); c.bezierCurveTo(pxx - 62, pyy + 20, 70, 300, 66, 380); c.stroke(); c.strokeStyle = '#5E6E7A'; c.lineWidth = 3; if(pick === 'screen'){ c.beginPath(); c.moveTo(48, 250); c.lineTo(78, 306); c.stroke(); }
      c.save(); c.translate(pxx + 14, pyy); c.rotate(-0.16); c.scale(R, R); c.fillStyle = '#8E2F3C'; c.beginPath(); c.moveTo(-26, -76); for(i = 0; i <= 9; i++){ var ty = -76 + i * 17; c.quadraticCurveTo(26 + (i % 2) * 9, ty + 4, 12 + 8 * Math.sin(i / 9 * PI), ty + 14); } c.quadraticCurveTo(-20, 90, -30, 78); c.quadraticCurveTo(-46, 0, -26, -76); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = '#6A1F2B'; c.stroke(); c.strokeStyle = 'rgba(255,170,160,.55)'; c.lineWidth = 2.5; for(i = 0; i < 6; i++){ c.beginPath(); c.moveTo(-26, -52 + i * 21); c.quadraticCurveTo(-6, -58 + i * 21, 12, -48 + i * 21); c.stroke(); } c.restore();
      // the fetus, in proportion to its week
      var fs = mix(0.5, 1.08, grow), fx = cx0 + 32, fy2 = cy + 26 + bob, sk = '#E2A981', se = '#A86B48'; c.strokeStyle = '#D9C2D6'; c.lineWidth = 8; c.beginPath(); c.moveTo(pxx + 34 * R, pyy + 6); c.bezierCurveTo(cx0 - 100, cy + 40 * R, cx0 - 70, cy + 130 * R, fx - 2 * fs, fy2 + 44 * fs); c.stroke(); c.strokeStyle = '#B98BB0'; c.lineWidth = 2; c.setLineDash([7, 7]); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(fx, fy2); c.scale(fs, fs); c.lineJoin = 'round'; c.fillStyle = sk; c.strokeStyle = se; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(-6, -18); c.bezierCurveTo(52, -34, 86, 14, 66, 56); c.bezierCurveTo(54, 84, 4, 84, -14, 56); c.bezierCurveTo(-24, 34, -22, 4, -6, -18); c.closePath(); c.fill(); c.stroke(); // trunk and back
      var kick = K.reduced() ? 0 : Math.max(0, Math.sin(now0 * 0.9)) * 6; [[21, se], [16, sk]].forEach(function(a){ c.lineWidth = a[0]; c.strokeStyle = a[1]; c.beginPath(); c.moveTo(38, 60); c.quadraticCurveTo(-18 - kick, 40, -34 - kick, 66); c.quadraticCurveTo(-26 - kick, 88, -44 - kick, 92); c.stroke(); }); [[15, se], [10.5, sk]].forEach(function(a){ c.lineWidth = a[0]; c.strokeStyle = a[1]; c.beginPath(); c.moveTo(16, 4); c.quadraticCurveTo(-4, 30, -30, 14); c.stroke(); });
      c.lineWidth = 2.6; c.strokeStyle = se; c.beginPath(); c.moveTo(-48, -26); c.bezierCurveTo(-56, -18, -52, -10, -44, -8); c.bezierCurveTo(-34, 2, -16, 2, -2, -6); c.bezierCurveTo(34, -22, 28, -84, -14, -84); c.bezierCurveTo(-50, -84, -62, -52, -48, -26); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.arc(-34, -38, 5, 0.3, PI - 0.3); c.stroke(); c.beginPath(); c.arc(4, -34, 7, -1.9, 1.9); c.stroke(); c.beginPath(); c.moveTo(-46, -17); c.lineTo(-38, -16); c.stroke(); c.restore();
      if(!q || done || p.id !== 'sample') tools(c, pick, e, { cx: cx0, cy: cy, R: R, px: pxx, py: pyy });
      // names where they belong
      function lab(t, x, y, col, tx, tyy){ if(tx != null){ c.beginPath(); c.moveTo(x, y); c.lineTo(tx, tyy); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = col; c.stroke(); } c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px; round(c, x - w / 2, y - px * 0.85, w, px * 1.7, px * 0.85); c.fillStyle = '#FFFDF8'; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 1); }
      lab('placenta', cx0 - 122 * R, cy - 96 * R, '#7A2431', pxx + 22, pyy - 26); lab('fluid', cx0 + 112 * R, cy + 88 * R, '#1F6A72'); lab('mother’s blood', 124, 408, '#98202C', 70, 362);
      c.restore();
      if(!nar && !G.side) text(c, p ? 'Week ' + p.week : 'Week ' + st.week, 16, 24, 16, INK, 'left', 900); else if(p) text(c, 'Week ' + p.week, 12, 20, 14, INK, 'left', 900);
      if(G.card && done && (!q || /cvs|amnio|scan/.test(pick))) slip(c, G.card, pick, X.open(pick, st.week), e); if(G.foot) weeks(c);
    }
    function tools(c, pick, e, o){ // what the test does in the picture
      if(e <= 0.01) return;
      function syringe(x0, y0, x1, y1, len, fill, col){ var a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0), tip = d * e; c.save(); c.translate(x0, y0); c.rotate(a); c.translate(tip - d, 0); c.strokeStyle = '#5E6E7A'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(d, 0); c.stroke(); round(c, -len, -13, len, 26, 5); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); var f = clamp((e - 0.62) / 0.38, 0, 1); c.fillStyle = col; c.fillRect(-len * 0.96 * f - 0, -10, len * 0.92 * f, 20); c.lineWidth = 2; c.strokeStyle = '#5E6E7A'; round(c, -len, -13, len, 26, 5); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-len * (0.1 + 0.86 * f), 0); c.lineTo(-len * 1.35 - 6, 0); c.moveTo(-len * 1.35 - 6, -12); c.lineTo(-len * 1.35 - 6, 12); c.stroke(); c.restore(); }
      if(pick === 'amnio') syringe(496, 96, o.cx + 118 * o.R, o.cy - 46 * o.R, 74, 1, '#F0D27A');
      else if(pick === 'cvs') syringe(176, 88, o.px + 22, o.py - 44 * o.R, 66, 1, '#A23A48');
      else if(pick === 'scan'){ c.save(); c.globalAlpha = 0.4 * e; var sw = K.reduced() ? 0 : Math.sin(now0 * 1.6) * 0.05; c.fillStyle = '#7FB7E8'; c.beginPath(); c.moveTo(320, 52); c.arc(320, 52, 330 * e, PI * (0.3 + sw), PI * (0.7 + sw)); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; for(var i = 1; i < 5; i++){ var rr = ((i / 5 + (K.reduced() ? 0 : now0 * 0.25)) % 1) * 320 * e; c.beginPath(); c.arc(320, 52, rr, PI * (0.3 + sw), PI * (0.7 + sw)); c.stroke(); } c.restore(); c.save(); c.translate(320, 40 - (1 - e) * 30); round(c, -34, -10, 68, 20, 9); c.fillStyle = '#E8EDF1'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5E6E7A'; c.stroke(); round(c, -13, -44, 26, 36, 8); c.fill(); c.stroke(); c.restore(); }
      else if(pick === 'screen'){ // small pieces of DNA leave the placenta and float in the blood
        for(i = 0; i < 9; i++){ var u = K.reduced() ? (i + 0.5) / 9 : (now0 * 0.09 + i / 9) % 1, v = 1 - u, bx = o.px - 34, by = o.py - 70 * o.R, x = v * v * v * bx + 3 * v * v * u * (o.px - 62) + 3 * v * u * u * 70 + u * u * u * 66, y = v * v * v * by + 3 * v * v * u * (o.py + 20) + 3 * v * u * u * 300 + u * u * u * 380; c.globalAlpha = e; c.save(); c.translate(x, y); c.rotate(i + u * 3); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, -6, 6, 0); c.stroke(); c.strokeStyle = HASL; c.lineWidth = 2.8; c.stroke(); c.restore(); } c.globalAlpha = 1;
        c.save(); c.translate(42, 234); round(c, -15, -66, 30, 84, 13); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); var hh = 58 * e; round(c, -12, 15 - hh, 24, hh, 11); c.fillStyle = '#B5303C'; c.fill(); for(i = 0; i < 6; i++) if(e > 0.5 + i * 0.07){ c.fillStyle = HASL; c.beginPath(); c.arc(-6 + (i % 3) * 6, 5 - i * 8, 2.6, 0, 7); c.fill(); } c.lineWidth = 2.4; c.strokeStyle = '#5E6E7A'; round(c, -15, -66, 30, 84, 13); c.stroke(); round(c, -18, -78, 36, 15, 5); c.fillStyle = '#6E7FC4'; c.fill(); c.stroke(); c.restore(); }
    }
    function slip(c, r, pick, on, e){ // what comes back: a paper with a chance, an answer, a picture, or nothing new
      var nm = S.q ? S.q.p.name : 'trisomy 21', no = +nm.replace(/\D/g, ''), x = r[0], y = r[1], w = r[2], h = r[3], wide = G.nar, d = X.STEP[pick], n = Math.round(X.town({ cond: 't21', age: 27, test: 'cf' }).ppv * 100), i; shade(c, x, y, w, h, 10, '#FFFEFA'); c.fillStyle = SAY; round(c, x, y, wide ? 6 : w, wide ? h : 6, 3); c.fill(); var tx = wide ? x + 116 : x + 16, big = wide ? 19 : 23;
      if(!on){ text(c, 'Not now', wide ? x + 20 : tx, y + (wide ? 34 : 36), big, SAY, 'left', 900); wrap(c, d.label + ' is done ' + X.span(pick) + '.', wide ? x + 20 : tx, y + (wide ? 60 : 66), w - (wide ? 40 : 30), 14.5, 19); return; }
      var gx = wide ? x + 18 : x + 16, gy = wide ? y + 10 : y + h - Math.min(h - 128, w - 32) - 14, gs = wide ? 78 : Math.min(h - 128, w - 32), T1 = { screen: 'A chance', cvs: 'An answer', amnio: 'An answer', scan: 'Signs', none: 'Still a chance' }[pick], T2 = { screen: 'At 27, about ' + n + ' of 100 positive results are real.', cvs: 'The chromosomes of the cells are counted.', amnio: 'The chromosomes of the cells are counted.', scan: 'It shows structures. It cannot rule ' + nm + ' in or out.', none: 'About ' + n + ' of 100, as before. She goes on without certainty.' }[pick];
      text(c, T1, tx, y + (wide ? 24 : 36), big, SAY, 'left', 900); wrap(c, T2, tx, y + (wide ? 47 : 64), w - (wide ? 130 : 30), 14, 18);
      if(pick === 'screen' || pick === 'none'){ for(i = 0; i < 100; i++){ c.beginPath(); c.arc(gx + (i % 10 + 0.5) * gs / 10, gy + (Math.floor(i / 10) + 0.5) * gs / 10, gs / 10 * 0.36, 0, 7); c.fillStyle = i < n * (pick === 'none' ? 1 : e) ? HAS : i < n ? '#E3DED6' : NOTL; c.fill(); } }
      else if(pick === 'scan'){ round(c, gx, gy, gs, gs, 6); c.fillStyle = '#14181D'; c.fill(); c.save(); c.clip(); c.globalAlpha = e; c.strokeStyle = 'rgba(225,235,240,.8)'; c.lineWidth = gs * 0.035; c.beginPath(); c.arc(gx + gs * 0.36, gy + gs * 0.42, gs * 0.18, 0, 7); c.stroke(); c.beginPath(); c.ellipse(gx + gs * 0.66, gy + gs * 0.58, gs * 0.24, gs * 0.15, 0.4, 0, 7); c.stroke(); for(i = 0; i < 90; i++){ c.fillStyle = 'rgba(210,225,235,' + (0.1 + rnd(i, 3) * 0.35) + ')'; c.fillRect(gx + rnd(i, 1) * gs, gy + rnd(i, 2) * gs, 2, 2); } c.restore(); }
      else { // the 23 pairs, 21 still open: the test says two or three
        c.save(); c.beginPath(); c.rect(gx, gy, gs, gs); c.clip(); var a = gs / 6; for(i = 0; i < 23; i++){ var qx = gx + (i % 6 + 0.5) * a, qy = gy + (Math.floor(i / 6) + 0.5) * gs / 4, hh = gs / 4 * (0.76 - i * 0.021), on2 = e > i / 26, m21 = i === no - 1; [-1, 1].forEach(function(k){ round(c, qx + k * a * 0.16 - a * 0.09, qy - hh / 2, a * 0.18, hh, a * 0.09); c.fillStyle = on2 ? (m21 ? HAS : '#A79BB8') : '#EAE6E0'; c.fill(); }); if(m21 && on2){ c.lineWidth = 2; c.strokeStyle = HAS; round(c, qx - a * 0.46, qy - gs / 8 + 1, a * 0.92, gs / 4 - 2, 5); c.stroke(); } } c.restore(); if(!wide) text(c, no + ': two or three?', gx + gs * 0.0, gy - 10, 12.5, HAS, 'left', 900); }
    }
    function wrap(c, t, x, y, w, px, lh){ c.font = '700 ' + px + 'px ' + font; var L = [''], i = 0; t.split(' ').forEach(function(q){ var n = L[i] ? L[i] + ' ' + q : q; if(c.measureText(n).width > w && L[i]) L[++i] = q; else L[i] = n; }); L.forEach(function(l, k){ text(c, l, x, y + k * lh, px, INK, 'left', 700); }); }
    function weeks(c){ // the calendar: when each test is done
      var r = G.wk, st = S.st, nar = G.nar, d = X.STEP[st.pick], x = function(w){ return r[0] + (r[2] - r[0]) * (w - 10) / 12; }, y = r[1], i; c.fillStyle = 'rgba(91,42,98,.16)'; round(c, x(d.from) - 12, y - 14, x(d.to) - x(d.from) + 24, 28, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = SAY; c.stroke();
      for(i = 10; i <= 22; i++) if(!nar || i % 2 === 0) text(c, String(i), x(i), y + 27, nar ? 12 : 13.5, i === st.week ? SAY : '#6A6172', 'center', i === st.week ? 900 : 700); text(c, 'Week ' + st.week + (nar ? '' : ' of the pregnancy'), nar ? 12 : r[0] - 12, y - 27, nar ? 13.5 : 15, SAY, 'left', 900); text(c, st.pick === 'none' ? 'No more tests: at any time' : d.label + ': ' + X.span(st.pick), r[2] + (nar ? 22 : 12), y - 27, nar ? 12 : 14, SAY, 'right', 800);
    }

    function paint(){ if(!G) return; var c = cx; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(S.st.view === 'town') townPaint(c); else if(S.st.view === 'two') twoPaint(c); else wombPaint(c); }

    /* ---- words: the cause line and the reader's version */
    function words(){
      var st = S.st, q = S.q, t; if(q){ var p = q.p; t = st.view === 'town' ? 'A town of ' + X.n0(p.o ? p.o.N : 100000) + ' pregnancies above, a test in the middle, and everyone with a ' + (st.res === 'neg' ? 'negative' : 'positive') + ' result below.' : st.view === 'two' ? 'Two rooms. ' + p.na + ': ' + X.n0(p.a.pos) + ' positive results. ' + p.nb + ': ' + X.n0(p.b.pos) + ' positive results.' : 'A pregnancy at week ' + p.week + ': the placenta, the fluid and the mother’s blood.'; cv.setAttribute('aria-label', t); return; }
      cause.say(st.view === 'town' ? X.line(st, st.did, tw ? V.o : null) : X.line2(st.pick, st.week)); t = cause.text(); if(tw) return;
      cv.setAttribute('aria-label', st.view === 'town' ? 'A town of 100,000 pregnancies at age ' + st.age + '. ' + t : 'Week ' + st.week + ' of a pregnancy, ' + X.STEP[st.pick].label + '. ' + t); say(t); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'dvp-ps-age', text: 'Drag the age', side: 'below', at: function(){ return at(knobEl(kA)); } });
    var tour = K.tour({ key: 'dvp-ps', label: 'Show me how', steps: [
      { id: 'age', text: 'Drag the age. More windows light up, and the room below fills with real results.', target: function(){ return knobEl(kA); } },
      { id: 't13', text: 'Now a rarer condition: trisomy 13. The test is as good, but most of the room are false alarms.', target: function(){ return pre.querySelector('[data-id="t13"]'); } },
      { id: 'next', text: 'What next? See what each further step can say, and when it is done.', target: function(){ return tabs.el.querySelector('[data-v="womb"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ if(tab !== 'town'){ tabs.value('town'); setTab('town'); } preset('a25'); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); show(EX[v]); head.purpose(WHY[v]); if(v === 'womb') tour.did('next'); T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'ps-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q && st.view === 'town'){ var a = X.town(st), nm = X.COND[st.cond].name; o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">These 100,000 pregnancies</h3>' + T.dataTable(['', 'Have ' + nm, 'Do not', 'Together'], [['Positive', X.n0(a.tp), X.n0(a.fp), X.n0(a.pos)], ['Negative', X.n0(a.miss), X.n0(a.clear), X.n0(a.neg)], ['Together', X.n0(a.has), X.n0(a.not), X.n0(a.N)]], 'Age ' + st.age + ', 1 in ' + X.n0(X.oneIn(st.cond, st.age))); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Screening test:</b> gives a chance. <b>Diagnostic test:</b> looks at the chromosomes of cells and gives an answer.</p><p><b>Detection rate (sensitivity):</b> of those who have the condition, the share with a positive result.</p><p><b>False positive rate:</b> of those who do not have it, the share with a positive result.</p><p><b>Positive predictive value:</b> of all positive results, the share that is real. It changes with how common the condition is.</p><p><b>Trisomy:</b> three copies of a chromosome. Trisomy 21 is Down syndrome, trisomy 18 Edwards syndrome, trisomy 13 Patau syndrome.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul><li>Cell-free DNA: a meta-analysis (Gil and others, 2017). It finds 99.7% for trisomy 21, 97.9% for trisomy 18 and 99.0% for trisomy 13, with 0.04% false positives each. For trisomy 13 there were few cases, so the true rate could lie anywhere from 66 to 100%.</li><li>Trisomy 21 by age and the older test (the quad screen: 81% found, 3.8 to 4.9% false positives): <i>American Family Physician</i>, 2020.</li><li>Trisomy 18 and 13 by age: Snijders and others, 1995, at 16 weeks.</li><li>CVS at 10 to 13 weeks, loss in about 1 in 455. Amniocentesis from 15 weeks, loss in about 1 in 900: <i>American Family Physician</i>, 2020.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All pregnancies in the town have the same age, one fetus and one test. The table gives ages 20, 25, 30, 35 and 40, and the ages between are filled in. Some laboratories report “no result” when there is too little DNA from the placenta, which is left out here. In life, scans and family history also change the chance. In rare cases the placenta has other chromosomes than the fetus, so a CVS result may need a second look.</p>' +
        '<h3 class="ls-title-l">What this tool does not say</h3><p>It does not say what anyone should choose. Some people want an answer, some do not, and people see life with a trisomy differently. A genetic counselor explains the numbers, and also what living with the condition is like today. This is a study tool, not advice on a real result.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ps-q'), det = el('div', 'ls-drill-det'), pick = null;
    function stOf(p){ if(p.view === 'two') return { view: 'two' }; if(p.view === 'womb') return { view: 'womb', week: p.week, pick: p.pick }; if(p.make) return { view: 'town', age: p.start, cond: p.cond, test: 'cf', res: 'pos' }; return { view: 'town', fix: p.o, res: p.res || 'pos', cond: 't21' }; }
    function show(st){ S.st = st; tw = null; if(st.view === 'town') V.o = numbers(st); if(st.view === 'womb'){ A.week = st.week; A.need = 0; if(K.reduced()) A.need = 1; } G = null; bg = null; sync(); layout(true); words(); run(); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'ps-form'), msg = el('div', 'ps-msg'), sol = el('ol', 'ps-sol'), act = el('div', 'ps-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ var lab = p.type === 'share' ? 'Share that is real' : 'Number of pregnancies'; num = el('label', 'ps-num', '<span class="ps-lab">' + lab + '</span><span class="ps-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit === '%' ? '%' : '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'ps-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ps-op', '<input type="radio" name="ps-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ps-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done || p.view === 'womb' && p.type === 'next' && p.id === 'week'); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(make) return S.st.age; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make) seeTop();
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.type === 'share' ? X.pc(p.key / 100) : X.n0(p.key);
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(make && shown) S.st.age = p.way; q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? 'at age ' + S.st.age + ', ' + X.of100(X.town(S.st).ppv) + ' positive results are real' : inp ? kv + (p.unit === '%' ? '%' : ' ' + (p.key === 1 ? 'pregnancy' : p.unit)) : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/<\/?b>/g, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + (/[.”]$/.test(ans) ? '' : '.') + '</span></p>';
        sol.innerHTML = (make && !shown ? ['The test did not change. More pregnancies with ' + p.name + ' make more of the positive results real.'] : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'ps-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('developmentalpsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(p.pickEnd) S.st.pick = p.pickEnd; if(p.view === 'womb' && !p.pickEnd) S.st.pick = p.pick; A.need = K.reduced() ? 1 : 0; if(make) jump(false); else { fade(); sync(); } bg = null; run(); layout(p.view === 'womb'); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(q.done){ Z.cur = null; }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); if(tab === 'town') cue.show(); }
      refHtml(); if(user) T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ps-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.town); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__ps = { S: S, V: function(){ return V; }, G: function(){ return G; }, busy: function(){ return !!tw; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset };
  });
})();
