/* Reaction Rate Lab (generalchemistry/tools/reaction-rate-lab.html): docs/tools-v2-reaction-rate-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: only collisions that get over the barrier count, so heat and catalysts change the rate.
   One collision: CO and NO2 fly at each other while a ball climbs the energy hill exactly as they do (it turns back where its
   energy runs out). Many collisions: hits of a gas at T roll at the hill of O + O3, and a board of 10,000 shows how many get over.
   Plot the rate: each temperature leaves a point of ln k against 1/T.

   S.st is what is set. hit: { E, side }; many and plot: { T, path }. A is what the picture has got to; words wait for it.
   Model: GchMath.reactionRateLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GchTools, M = window.GchMath, K = window.LevlKit2, X = M && M.reactionRateLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'reaction-rate-lab', PX = 'rl';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  var EL = { C: ['#8A949C', '#3A444C', '#14191D', 0.95], N: ['#8FB4FF', '#2F62D0', '#15337A', 0.92], O: ['#FF8A78', '#D8321F', '#7F150A', 0.9] };
  var BALL = ['#FFD9A8', '#EE8A1D', '#93480A'], WON = ['#C9F2CF', '#37A35A', '#135C2C'];
  var LIGHT = { room0: '#EDF3F5', room1: '#D8E3E8', bench: '#C9B08A', bench2: '#A98C61', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', sheet: '#FFFEF8', sheetS: '#A9B8C1', mute: '#4E5D68', grid: '#DDE5E9', hill0: '#B9C7A6', hill1: '#7F9468', edge: '#4B6138', cat0: '#D9CDF2', cat1: '#A58FD3', cat: '#5B3FA0', e: '#9A4708', eb: '#FFEAD2', p: '#1F6A3C', pb: '#DCEFE2', a: '#0A5F8A', cell: '#D3DCE1', lane: '#F7FBFC', off: '#EDF1F3' };
  var DARK = { room0: '#1C2A33', room1: '#142029', bench: '#5A4A33', bench2: '#3F3424', lab: '#F3F5F4', halo: 'rgba(12,20,26,.88)', sheet: '#1B2831', sheetS: '#5A6D79', mute: '#B8C5CD', grid: '#2B3C47', hill0: '#5B6E4B', hill1: '#33442A', edge: '#A9C292', cat0: '#5A4A86', cat1: '#382C5C', cat: '#CDBDF5', e: '#FFBE86', eb: '#4A3014', p: '#9BDDB2', pb: '#1F4030', a: '#8FD0F2', cell: '#3A4C57', lane: '#22333D', off: '#283842' };
  var LC = [['#0A5F8A', '#8FD0F2'], ['#9A4708', '#FFBE86'], ['#1F6A3C', '#9BDDB2']];

  T.mount(ID, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var TABS = [{ value: 'hit', label: 'One collision', short: 'One hit' }, { value: 'many', label: 'Many collisions', short: 'Many' }, { value: 'plot', label: 'Plot the rate', short: 'Plot' }], tab = 'hit';
    var WHY = { hit: 'Set how hard they hit, and see if they react', many: 'Heat the gas, or add a catalyst, and count who gets over', plot: 'Measure at several temperatures and find the barrier' };
    var EX = { hit: { E: 90, side: 'co' }, many: { T: 300, path: 'none' }, plot: { T: 300, path: 'none' } };
    var S = { mode: 'explore', q: null, st: EX.hit }, G = null, P = LIGHT, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, trail = { none: {}, cl: {} };
    var ORDER = M.shuffle(M.rng(11), M.repeat(X.N, function(i){ return i; }));

    /* ================================================================ the stage */
    var stage = el('div', PX + '-stage'), head = K.head({ purpose: WHY[tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: tab, items: TABS, onChange: function(v){ setTab(v); } });
    var picks = el('div', PX + '-picks'), pickFor = ''; picks.setAttribute('role', 'group');
    var scene = el('div', PX + '-scene', '<svg class="' + PX + '-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="' + PX + '-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', PX + '-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why' }), why = el('div', PX + '-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, picks, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 600); }
    function pill(cls, icon, text, fn){ var b = el('button', PX + '-b ' + cls, (icon ? K.icon(icon) : '') + '<span>' + text + '</span>'); b.type = 'button'; b.setAttribute('aria-label', text); b.title = text; b.addEventListener('click', fn); layer.el.appendChild(b); return b; }
    function drawPicks(){
      var L = S.q ? null : pickList(), k = L ? L.map(function(p){ return p.value; }).join() : ''; picks.hidden = !L; if(!L) return;
      if(k !== pickFor){ pickFor = k; picks.innerHTML = ''; picks.setAttribute('aria-label', L.name || 'Choose'); L.forEach(function(p){ var b = el('button', PX + '-pick', p.short ? '<span class="' + PX + '-long">' + p.label + '</span><span class="' + PX + '-short">' + p.short + '</span>' : p.label); b.type = 'button'; b.setAttribute('data-v', p.value); b.addEventListener('click', function(){ first(); onPick(p.value); T.event('generalchemistry-tool-set', { tool: ID, what: p.value }); }); picks.appendChild(b); }); }
      [].forEach.call(picks.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === pickNow())); });
    }

    /* ---- size: the scene keeps its natural height on a phone and fills the stage on a desktop */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 640; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ scene.style.height = qHeight(ph) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - 96), ph ? 480 : 560, ph ? 560 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      P = dark() ? DARK : LIGHT; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 640; G = { W: W, H: H, nar: nar, stk: W < 660, pad: nar ? 8 : 18 }; bg = null; geo(G); [].concat(cues).forEach(function(c){ if(c.active()) c.place(); }); paint();
    }
    function sheet(c, x, y, w, h, r, f){ c.save(); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rr(c, x, y, w, h, r); c.fillStyle = f || P.sheet; c.fill(); c.restore(); c.lineWidth = 1.5; c.strokeStyle = P.sheetS; c.stroke(); }
    function room(c, by){ // a lab wall and, from by down, the bench
      var W = G.W, H = G.H, g = c.createLinearGradient(0, 0, 0, H), i, r = M.rng(4); g.addColorStop(0, P.room0); g.addColorStop(1, P.room1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(by < H){ g = c.createLinearGradient(0, by, 0, H); g.addColorStop(0, P.bench); g.addColorStop(1, P.bench2); c.fillStyle = g; c.fillRect(0, by, W, H - by); c.strokeStyle = P.bench2; c.lineWidth = 1; for(i = 0; i < 6; i++){ c.globalAlpha = 0.25; var y = by + 5 + r() * (H - by); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + 5, W * 0.6, y - 5, W, y + 2); c.stroke(); } c.globalAlpha = 1; }
    }
    function newBg(){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); drawBg(c); return v; }

    /* ---- text on the picture. "O_3" lowers the 3, "Zn^2+" raises the 2+ */
    function wid(c, t, sz, w){ c.font = (w || 800) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }
    function parts(t){ var o = [], re = /_(\d+)|\^(\d*[+−-])/g, i = 0, m; t = String(t); while((m = re.exec(t))){ if(m.index > i) o.push([t.slice(i, m.index), 0]); o.push([m[1] || m[2], m[1] ? 1 : -1]); i = m.index + m[0].length; } if(i < t.length) o.push([t.slice(i), 0]); return o; }
    function fw(c, t, sz, w){ return parts(t).reduce(function(a, q){ return a + wid(c, q[0], q[1] ? sz * 0.72 : sz, w || 800); }, 0); }
    function txt(c, x, y, t, o){
      var W = fw(c, t, o.s, o.w || 800), x0 = o.al === 'right' ? x - W : o.al === 'left' ? x : x - W / 2; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      [1, 0].forEach(function(halo){ if(halo && !o.halo) return; var xx = x0; parts(t).forEach(function(q){ var z = q[1] ? o.s * 0.72 : o.s, yy = y + (q[1] === 1 ? o.s * 0.27 : q[1] === -1 ? -o.s * 0.32 : 0); c.font = (o.w || 800) + ' ' + z + 'px ' + font; if(halo){ c.lineWidth = 4; c.strokeStyle = o.halo === true ? P.halo : o.halo; c.strokeText(q[0], xx, yy); } else { c.fillStyle = o.fg || P.lab; c.fillText(q[0], xx, yy); } xx += c.measureText(q[0]).width; }); }); return W;
    }
    function tag(c, x, y, t, o){ // a pill; al: which end x is
      var w = fw(c, t, o.s, 900) + o.s * 1.2, h = o.s * 1.6, x0 = o.al === 'right' ? x - w : o.al === 'left' ? x : x - w / 2; if(o.in){ x0 = clamp(x0, o.in[0], o.in[1] - w); } rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = o.bg; c.fill(); c.lineWidth = 1.4; c.strokeStyle = o.st || o.fg || P.lab; c.stroke(); txt(c, x0 + w / 2, y + 0.5, t, { s: o.s, w: 900, fg: o.fg }); return [x0, y - h / 2, w, h];
    }
    function arrow(c, x0, y0, x1, y1, col, w){ var a = Math.atan2(y1 - y0, x1 - x0), h = 4 + w * 2.2; c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * h * 0.8, y1 - Math.sin(a) * h * 0.8); c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - 0.45) * h, y1 - Math.sin(a - 0.45) * h); c.lineTo(x1 - Math.cos(a + 0.45) * h, y1 - Math.sin(a + 0.45) * h); c.closePath(); c.fill(); }
    function ball(c, x, y, R, col, al){ // a shaded sphere from three colors, kept as a picture
      var k = col[1] + Math.round(R * 4), v = SPR[k]; if(!v){ v = SPR[k] = document.createElement('canvas'); var h = Math.ceil(R + 2), d = v.getContext('2d'), g; v.width = v.height = Math.ceil(h * 2 * dpr); d.scale(dpr, dpr); g = d.createRadialGradient(h - R * 0.38, h - R * 0.42, R * 0.08, h, h, R * 1.05); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]); d.beginPath(); d.arc(h, h, R, 0, 7); d.fillStyle = g; d.fill(); d.lineWidth = Math.max(0.7, R * 0.08); d.strokeStyle = col[2]; d.stroke(); v.h = h; }
      if(al != null) c.globalAlpha = al; c.drawImage(v, x - v.h, y - v.h, v.h * 2, v.h * 2); if(al != null) c.globalAlpha = 1;
    }

    /* ---- one clock */
    var raf = 0, last = 0, seen = true, wordKey = '';
    function run(){ if(K.reduced()){ still(); words(); paint(); return; } if(!raf && seen && !document.hidden && !stage.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; step(dt); words(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    function fade(){ if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); }
    function paint(){ if(!G) return; if(!bg) bg = newBg(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.drawImage(bg, 0, 0); cx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(cx); }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    function words(){ var k = wordsKey(); if(k === wordKey) return; wordKey = k; if(!S.q){ var c = chain(); cause.set(c); if(calm()) say(cause.text()); } cv.setAttribute('aria-label', aria()); refLater(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function first(){ cues.forEach(function(c){ c.hide(true); }); }
    function hideCues(){ cues.forEach(function(c){ c.hide(false); }); }
    function setTab(v){ tab = v; if(S.q) return; hideCues(); head.purpose(WHY[v]); show(EX[v]); cueFor(); if(tour.active()) tour.place(); refHtml(); T.event('generalchemistry-tool-mode', { tool: ID, mode: v }); }
    function show(st){ S.st = st; G = null; wordKey = ''; enter(); drawPicks(); layout(true); if(!G) return; if(K.reduced()) still(); words(); paint(); run(); }
    function startTour(){ hideCues(); if(!S.q && tab !== TABS[0].value){ tabs.value(TABS[0].value); setTab(TABS[0].value); hideCues(); } tour.start(true); }
    var ref = el('div', PX + '-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){ ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + reference(); }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ what is set, and what is on screen */
    // view: hit (molecules and hill), many and plot (hill with the gas, and the board or the graph), prof (a hill to read), gas (hill only), graph
    function view(){ var q = S.q; if(!q) return tab; return { hit: 'prof', hill: 'prof', change: 'gas', factor: 'gas', ea: 'graph', lines: 'graph' }[q.p.type]; }
    function pickList(){ var L = tab === 'hit' ? X.SIDES.slice() : [{ value: 'none', label: 'No catalyst' }, { value: 'cl', label: 'Chlorine as catalyst', short: 'With chlorine' }]; L.name = tab === 'hit' ? 'How they meet' : 'Path'; return L; }
    function pickNow(){ return tab === 'hit' ? S.st.side : S.st.path; }
    function onPick(v){ if(tab === 'hit'){ if(S.st.side === v) return; S.st.side = v; relaunch(0.15); } else { if(S.st.path === v) return; S.st.path = v; if(tab === 'plot') trail[v][S.st.T] = 1; } changed(); drawPicks(); }
    function changed(){ wordKey = ''; words(); if(K.reduced()){ still(); words(); paint(); fade(); } else run(); }
    var bAgain = pill('is-again', 'again', 'Crash again', function(){ first(); if(tab === 'hit'){ relaunch(0.2); changed(); } else { trail = { none: {}, cl: {} }; trail[S.st.path][S.st.T] = 1; changed(); } });
    var kE = null, kT = null;
    function controls(){
      if(!kE){
        kE = K.drag(layer, { key: 'gch-rl-e', label: 'Energy of the hit', min: 10, max: X.HIT.max, step: 10, value: 90, track: [0, 1, 0, 0], chip: false, tag: function(v){ return v + ' kJ/mol'; }, tagSide: 'right', valuetext: function(v){ return v + ' kilojoules per mole'; }, onInput: function(v){ first(); S.st.E = v; tour.did('e'); relaunch(0.35); changed(); } });
        kT = K.drag(layer, { key: 'gch-rl-t', label: 'Temperature of the gas', min: X.TMIN, max: X.TMAX, step: 10, value: 300, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' kelvins'; }, onInput: function(v){ first(); S.st.T = v; if(tab === 'plot') trail[S.st.path][v] = 1; changed(); } });
      }
      var V = view(); kE.hide(V !== 'hit'); kT.hide(V !== 'many' && V !== 'plot'); if(V === 'hit') kE.value(S.st.E); if(S.st.T && !S.q) kT.value(S.st.T);
      bAgain.hidden = !(V === 'hit' || V === 'plot'); var t = V === 'plot' ? 'Clear the points' : 'Crash again'; bAgain.querySelector('span').textContent = t; bAgain.setAttribute('aria-label', t); bAgain.title = t;
    }
    /* the hill: V(s) along the way from apart (s = -1.6) through the top (s = 0) to apart again (s = 1.6) */
    function bump(x){ x = Math.abs(x); return x >= 1 ? 0 : Math.pow(Math.cos(Math.PI * x / 2), 2); }
    function prof(){
      var q = S.q; if(!q) return { r: 0, top: X.HIT.Ea, p: X.HIT.dH, E: S.st.E, wall: A.wall, cat: null, lo: -46, hi: 262 };
      var g = q.p.g; return { r: g.r, top: g.top, p: g.p, E: g.E, wall: 0, bad: g.bad, cat: g.cat, lo: -8, hi: Math.max(g.top, g.r + (g.E && q.done ? g.E : 0)) + 14, names: g.names };
    }
    function Vof(o, x, cat){ var top = cat ? o.cat : o.top, v = x <= 0 ? o.r + (top - o.r) * bump(x) : o.p + (top - o.p) * bump(x); if(o.wall){ var w = x <= -1 ? 0 : 330 * Math.pow(Math.sin(Math.PI * Math.min(1, x + 1) / 2), 2) + Math.max(0, x) * 60; v = mix(v, w, o.wall); } return v; }

    /* ================================================================ layout */
    function qHeight(ph){ return ph ? 300 : 430; }
    function geo(g){
      controls(); var W = g.W, H = g.H, p = g.pad, nar = g.nar, V = view(), top = V === 'hit' || V === 'many' || V === 'plot' ? (nar ? 38 : 52) : p; g.V = V; g.top = top;
      if(V === 'hit'){ var lh = Math.round((H - top) * (nar ? 0.34 : 0.38)); g.L = [p, top, W - 2 * p, lh]; g.h = [p, top + lh + (nar ? 8 : 12), W - 2 * p, H - top - lh - (nar ? 16 : 28)]; }
      else if(V === 'many' || V === 'plot'){
        var th = nar ? 58 : 70;
        if(g.stk){ var hh = Math.round((H - top) * (nar ? 0.36 : 0.4)); g.h = [p, top, W - 2 * p, hh]; g.t = [p, top + hh, W - 2 * p, th]; g.b = [p, top + hh + th, W - 2 * p, H - top - hh - th - p]; }
        else { var lw = Math.round((W - 3 * p) * (V === 'plot' ? 0.44 : 0.52)); g.h = [p, top, lw, H - top - th - p]; g.t = [p, H - th - p, lw, th]; g.b = [2 * p + lw, top, W - 3 * p - lw, H - top - p]; }
        kT.place([g.t[0] + (nar ? 34 : 44), g.t[1] + th * 0.42, g.t[0] + g.t[2] - (nar ? 30 : 40), g.t[1] + th * 0.42]);
      } else { g.h = g.b = [p, top, W - 2 * p, H - top - p]; }
      var h = g.h; g.ax = V === 'hit' || V === 'prof' ? (nar ? 40 : 56) : nar ? 12 : 16; g.x0 = h[0] + g.ax; g.x1 = h[0] + h[2];
      var o = V === 'hit' || V === 'prof' ? prof() : null; g.o = o; if(o){ g.y = function(v){ return h[1] + (nar ? 22 : 28) + (h[3] - (nar ? 26 : 34)) * (1 - (v - o.lo) / (o.hi - o.lo)); }; }
      if(V === 'hit'){ kE.place([g.x0, g.y(10), g.x0, g.y(X.HIT.max)]); bAgain.style.left = 'auto'; bAgain.style.right = p + 6 + 'px'; bAgain.style.top = g.L[1] + 6 + 'px'; }
      if(V === 'plot'){ bAgain.style.right = W - (g.b[0] + g.b[2]) + 6 + 'px'; bAgain.style.top = g.b[1] + 6 + 'px'; }
      bAgain.classList.toggle('is-icon', W < 760 || V === 'plot');
    }

    /* ================================================================ what moves */
    var A = { s: -1.6, dir: 1, run: false, wait: 0.7, out: null, ang: 0, bng: 0, wall: 0, Ea: X.ea('none'), cat: 0, T: 300, b: [], k: 0, due: 0, lit: 10, flash: 0, over: 0, mark: 0, many: 1 };
    function relaunch(w){ A.s = -1.6; A.dir = 1; A.run = false; A.out = null; A.wait = w; }
    function aim(){ return { ang: S.st.side === 'oo' ? Math.PI : 0, bng: S.st.side === 'cn' ? 113 * Math.PI / 180 : 0, wall: S.st.side === 'co' ? 0 : 1 }; }
    function gasNow(){ // the hill and the gas that the picture should show
      if(!S.q) return { Ea: X.ea(S.st.path), T: S.st.T, cat: S.st.path === 'cl' ? 1 : 0, many: 1, base: X.ea('none') };
      var g = S.q.p.g, d = S.q.done ? 1 : 0; if(S.q.p.type === 'factor') return { Ea: g.cat != null && d ? g.cat : g.Ea, T: g.T[d], cat: g.cat != null && d ? 1 : 0, many: 1, base: g.Ea };
      return { Ea: g.cat && d ? g.Ea * g.cat : g.Ea, T: g.T[d], cat: g.cat && d ? 1 : 0, many: d ? g.many : 1, base: g.Ea };
    }
    function enter(){ // a new screen: start clean
      A.b = []; A.flash = 0; A.mark = S.q && S.q.done ? 0 : 1; relaunch(0.8); if(!S.q && tab === 'hit'){ var a = aim(); A.ang = a.ang; A.bng = a.bng; A.wall = a.wall; }
      if(!S.q && tab === 'plot') trail[S.st.path][S.st.T] = 1; var V = view(); if(V === 'gas' || V === 'many' || V === 'plot'){ var n = gasNow(); if(!(S.q && S.q.done)){ A.Ea = n.Ea; A.T = n.T; A.cat = n.cat; A.many = n.many; } A.lit = litWant(); }
    }
    function litWant(){ return S.q || !S.st.path ? 0 : X.over(X.ea(S.st.path), S.st.T); }
    function moving(){ var V = view(); return V === 'hit' || V === 'prof' && S.q.p.type === 'hit' && S.q.done; }
    function climb(dt){
      var a = aim2(); A.ang += clamp(a.ang - A.ang, -dt * 7, dt * 7); A.bng += clamp(a.bng - A.bng, -dt * 5, dt * 5); A.wall += clamp(a.wall - A.wall, -dt * 3.2, dt * 3.2); if(Math.abs(a.ang - A.ang) + Math.abs(a.bng - A.bng) + Math.abs(a.wall - A.wall) > 0.001) return;
      if(A.wait > 0){ A.wait -= dt; return; } if(A.out) return; A.run = true; var o = prof(), n = 8, i, lvl = o.r + o.E, k = 14.2 / Math.sqrt(o.top - o.r) * 0.13;
      for(i = 0; i < n; i++){ var v = hillAt(o, A.s), left = lvl - v; if(A.dir > 0 && (left <= 0 || o.bad && A.s > -0.62)) A.dir = -1; A.s += A.dir * k * Math.sqrt(Math.max(left, 0) + 9) * dt / n; if(A.s >= 1.6){ A.s = 1.6; A.out = 'yes'; break; } if(A.s <= -1.6 && A.dir < 0){ A.s = -1.6; A.out = 'no'; break; } }
      if(A.out) A.run = false;
    }
    function aim2(){ return S.q ? { ang: 0, bng: 0, wall: 0 } : aim(); }
    function hillAt(o, x){ return Vof(o, x, o.cat != null && S.q && S.q.p.type === 'hit'); }
    function gas(dt){
      var n = gasNow(), i, q; A.Ea += (n.Ea - A.Ea) * Math.min(1, dt * 5); if(Math.abs(n.Ea - A.Ea) < 0.01 * n.base) A.Ea = n.Ea; A.cat += clamp(n.cat - A.cat, -dt * 2.5, dt * 2.5); A.T = n.T; A.many = n.many; A.flash = Math.max(0, A.flash - dt);
      A.due += dt * 46 * X.often(A.T) * A.many; while(A.due >= 1){ A.due--; A.k++; q = (A.k * 0.6180339887498949 + 0.37) % 1; A.b.push({ E: X.energy(q, A.T), t: 0, d: 0.5 + (A.k * 7 % 10) / 28, j: (A.k * 13 % 17) / 17, back: false, won: false }); }
      for(i = A.b.length - 1; i >= 0; i--){ q = A.b[i]; q.t += dt / q.d; if(q.t >= 1 && !q.back && !q.won){ if(q.E >= A.Ea){ q.won = true; A.flash = 1.1; A.over++; } else q.back = true; } if(q.t >= (q.won ? 2.1 : 2)) A.b.splice(i, 1); }
      var w = litWant(); if(A.lit !== w){ var st = Math.max(1, Math.ceil(Math.abs(w - A.lit) * Math.min(1, dt * 7))); A.lit += clamp(w - A.lit, -st, st); }
    }
    function step(dt){ var V = view(); if(moving()) climb(dt); if(V === 'gas' || V === 'many' || V === 'plot') gas(dt); A.mark = clamp(A.mark + (S.q && S.q.done ? dt * 1.6 : 0), 0, 1); }
    function still(){ var a = aim2(), V = view(); A.ang = a.ang; A.bng = a.bng; A.wall = a.wall; A.mark = 1; if(moving()){ var o = prof(), yes = S.q ? S.q.p.answer === 'yes' : X.hit(S.st) === 'yes'; A.wait = 0; A.run = false; A.out = yes ? 'yes' : 'no'; A.s = yes ? 1.6 : -1.6; }
      if(V === 'gas' || V === 'many' || V === 'plot'){ var n = gasNow(); A.Ea = n.Ea; A.T = n.T; A.cat = n.cat; A.many = n.many; A.lit = litWant(); A.flash = 0; A.b = M.repeat(60, function(i){ var u = (i * 0.6180339887498949 + 0.37) % 1, E = X.energy(u, n.T); return { E: E, t: E >= n.Ea ? 1.2 : 1, d: 1, j: (i * 13 % 17) / 17, won: E >= n.Ea }; }); } }
    function calm(){ var V = view(); return V === 'hit' ? !!A.out : V === 'many' ? A.lit === litWant() : true; }

    /* ================================================================ paint */
    function drawBg(c){ var V = G.V; room(c, G.H + 9); if(V === 'hit') sheet(c, G.L[0], G.L[1], G.L[2], G.L[3], G.nar ? 14 : 20, P.lane); if(V !== 'graph') sheet(c, G.h[0], G.h[1], G.h[2], G.h[3], G.nar ? 12 : 18); if(V === 'many' || V === 'plot' || V === 'graph') sheet(c, G.b[0], G.b[1], G.b[2], G.b[3], G.nar ? 12 : 18);
      if(V === 'many') cells(c, X.N, P.cell, 0.34); }
    function board(){ var b = G.b, hd = G.nar ? 26 : 44, sd = Math.min(b[2] - (G.nar ? 14 : 28), b[3] - hd - (G.nar ? 8 : 18)); return { x: b[0] + (b[2] - sd) / 2, y: b[1] + hd + (b[3] - hd - (G.nar ? 8 : 14) - sd) / 2, c: sd / 100, s: sd }; }
    function cells(c, n, col, r){ var o = board(), i, k; c.fillStyle = col; for(i = 0; i < n; i++){ k = ORDER[i]; c.fillRect(o.x + (k % 100 + 0.5 - r) * o.c, o.y + (Math.floor(k / 100) + 0.5 - r) * o.c, 2 * r * o.c, 2 * r * o.c); } }
    function draw(c){
      var V = G.V, sz = G.nar ? 16 : 23; if(V === 'hit'){ txt(c, G.W / 2, G.top / 2 + 1, 'CO + NO_2 → CO_2 + NO', { s: sz, w: 900 }); lane(c); hill(c); }
      else if(V === 'prof') hill(c); else if(V === 'graph') graphQ(c);
      else { gasHill(c); if(V !== 'gas'){ var e = X.PATH[S.st.path].eq, cl = S.st.path === 'cl', full = e + (cl ? '   then   ClO + O → Cl + O_2' : ''); while(fw(c, full, sz, 900) > G.W - 20 && sz > 11) sz -= 0.5; txt(c, G.W / 2, G.top / 2 + 1, full, { s: sz, w: 900, fg: cl ? P.cat : P.lab }); thermo(c); if(V === 'many') count(c); else plot(c); } }
    }
    /* ---- one collision */
    function soft(x){ x *= 3.4; return 0.5 * (x + Math.sqrt(x * x + 0.49)); }
    function atoms(){ // where each atom is, in atom radii, for how far they have got
      var x = A.s, bad = S.st.side !== 'co', g1 = 1.25 + soft(-x), g2 = 1.35 + (bad ? 0 : soft(x)), sh = 0.5 * (soft(-x) - (bad ? 0 : soft(x))), L = [], m = sh - g1 - 0.62 + 0.0, f = A.bng / (113 * Math.PI / 180), nx = sh + mix(g2, 0, f), ca = Math.cos(A.bng), sa = Math.sin(A.bng);
      function rot(px, py){ return [nx + px * ca - py * sa, px * sa + py * ca]; } if(bad){ var gap = 0.45; m -= gap; }
      L.push(['O', m - 0.62 * Math.cos(A.ang), -0.62 * Math.sin(A.ang)], ['C', m + 0.62 * Math.cos(A.ang), 0.62 * Math.sin(A.ang)]);
      var o1 = rot(-g2, 0), o2 = rot(0.94, -0.97); L.push(['O'].concat(o2), ['N', nx, 0], ['O'].concat(o1)); return { L: L, left: m, right: nx, gap: g1 };
    }
    function lane(c){
      var b = G.L, u = Math.min(b[2] / 14.5, b[3] / (G.nar ? 5.6 : 5.2)), x = b[0] + b[2] / 2, y = b[1] + b[3] * 0.52, a = atoms(), f = clamp(1 - Math.abs(A.s) / 0.3, 0, 1) * (S.st.side === 'co' ? 1 : 0), hitF = A.run ? clamp(1 - Math.abs(A.s + 0.35) / 0.4, 0, 1) : 0, sz = G.nar ? 14 : 18, shift = -(a.L.reduce(function(q, m){ return q + m[1]; }, 0) / 5) * u;
      c.save(); rr(c, b[0], b[1], b[2], b[3], G.nar ? 14 : 20); c.clip(); x += shift * 0.6;
      if(Math.max(f, hitF) > 0){ var R = u * 3.2, h = c.createRadialGradient(x, y, 2, x, y, R); h.addColorStop(0, 'rgba(255,214,102,' + 0.7 * Math.max(f, hitF) + ')'); h.addColorStop(1, 'rgba(255,214,102,0)'); c.fillStyle = h; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
      a.L.slice(0, 5).forEach(function(q){ ball(c, x + q[1] * u, y + q[2] * u, EL[q[0]][3] * u * 0.98, EL[q[0]]); });
      if(Math.abs(A.s) > 0.75){ var won = A.s > 0, ly = y + u * 1.62 + sz * 0.5; txt(c, x + (won ? (a.L[1][1] * u + a.L[4][1] * u) / 2 - 0.5 * u : a.left * u), ly, won ? 'CO_2' : 'CO', { s: sz, w: 900, halo: true }); txt(c, x + (a.right + (won ? 0.4 : A.bng > 1 ? 2.6 : 0.2)) * u, A.bng > 1 ? y : ly, won ? 'NO' : 'NO_2', { s: sz, w: 900, halo: true }); }
      if(A.out) tag(c, b[0] + b[2] / 2, b[1] + (G.nar ? 15 : 22), A.out === 'yes' ? 'They reacted' : 'They bounced apart', { s: G.nar ? 13 : 16, bg: A.out === 'yes' ? P.pb : P.off, fg: A.out === 'yes' ? P.p : P.lab }); c.restore();
    }
    function path(c, o, f, cat){ var i, n = 90, x; c.beginPath(); for(i = 0; i <= n; i++){ x = mix(-1.6, 1.6, i / n); c[i ? 'lineTo' : 'moveTo'](sx(x), G.y(f(x, cat))); } }
    function sx(x){ return mix(G.x0, G.x1, (x + 1.6) / 3.2); }
    function hill(c){
      var o = prof(), h = G.h, nar = G.nar, ts = nar ? 12 : 14, V = G.V, q = S.q, v, g; G.o = o; var f = function(x, k){ return Vof(o, x, k); }; c.save(); rr(c, h[0], h[1], h[2], h[3], nar ? 12 : 18); c.clip();
      var stp = V === 'hit' ? 50 : 20, minor = V === 'prof' ? 10 : 50; for(v = 0; v <= o.hi - 6; v += minor){ c.strokeStyle = P.grid; c.lineWidth = v % stp ? 0.8 : 1.4; c.beginPath(); c.moveTo(G.x0, G.y(v)); c.lineTo(G.x1, G.y(v)); c.stroke(); }
      path(c, o, f); c.lineTo(G.x1, h[1] + h[3] + 4); c.lineTo(G.x0, h[1] + h[3] + 4); c.closePath(); g = c.createLinearGradient(0, G.y(o.top), 0, h[1] + h[3]); g.addColorStop(0, P.hill0); g.addColorStop(1, P.hill1); c.globalAlpha = 0.92; c.fillStyle = g; c.fill(); c.globalAlpha = 1; path(c, o, f); c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.edge; c.lineJoin = 'round'; c.stroke();
      if(o.cat != null){ path(c, o, f, true); c.lineTo(G.x1, h[1] + h[3] + 4); c.lineTo(G.x0, h[1] + h[3] + 4); c.closePath(); g = c.createLinearGradient(0, G.y(o.cat), 0, h[1] + h[3]); g.addColorStop(0, P.cat0); g.addColorStop(1, P.cat1); c.fillStyle = g; c.fill(); path(c, o, f, true); c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.cat; c.stroke(); }
      c.fillStyle = P.sheet; c.fillRect(h[0], h[1], G.x0 - h[0], h[3]); c.strokeStyle = P.lab; c.lineWidth = 2; c.beginPath(); c.moveTo(G.x0, h[1] + (nar ? 20 : 26)); c.lineTo(G.x0, h[1] + h[3]); c.stroke();
      for(v = 0; v <= o.hi - 6; v += stp) txt(c, G.x0 - (V === 'hit' ? (nar ? 15 : 18) : 6), G.y(v), String(v), { s: ts, w: 700, al: 'right' }); txt(c, h[0] + 8, h[1] + (nar ? 11 : 14), 'Energy (kJ/mol)', { s: ts, w: 800, al: 'left', halo: P.sheet });
      if(V === 'hit'){ // how high this hit can climb
        var Y = G.y(o.E), x = -1.6; while(x < 1.6 && f(x) < o.E) x += 0.01; c.strokeStyle = '#EE8A1D'; c.globalAlpha = 0.8; c.lineWidth = nar ? 2.5 : 3.5; c.beginPath(); c.moveTo(G.x0, Y); c.lineTo(o.wall > 0.5 || o.E < o.top ? sx(x) : G.x1, Y); c.stroke(); c.globalAlpha = 1;
        if(o.wall < 0.5){ var bx = sx(0), t = nar ? '134 to climb' : 'the barrier: 134 kJ/mol'; c.strokeStyle = P.lab; c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx, G.y(0)); c.lineTo(bx, G.y(o.top) + 4); c.moveTo(bx - 6, G.y(0)); c.lineTo(bx + 6, G.y(0)); c.stroke(); txt(c, bx + 8, G.y(o.top * 0.13), t, { s: nar ? 12.5 : 15.5, w: 900, al: 'left', halo: true }); txt(c, G.x1 - 10, G.y(-22), nar ? 'down 226' : 'products are 226 lower', { s: ts, w: 800, al: 'right', halo: true }); }
        else txt(c, sx(0.1), G.y(80), nar ? 'no way over here' : 'no way over from this side', { s: nar ? 12.5 : 15.5, w: 900, halo: true });
      } else { var N = o.names || ['reactants', 'products']; txt(c, sx(-1.55), G.y(o.r) + (nar ? 13 : 18), N[0], { s: nar ? 13 : 16, w: 900, al: 'left', halo: true }); txt(c, sx(1.55) - 4, G.y(o.p) - (nar ? 11 : 16), N[1], { s: nar ? 13 : 16, w: 900, al: 'right', halo: true }); if(o.cat != null) txt(c, sx(0), G.y(o.cat) + (nar ? 15 : 22), nar ? 'catalyst' : 'with the catalyst', { s: nar ? 12.5 : 15, w: 900, fg: P.cat, halo: true });
        if(q.done && q.p.type === 'hill') answer(c, o, q.p); }
      if(moving()){ var lv = hillAt(o, A.s), r = nar ? 9 : 13; ball(c, sx(clamp(A.s, -1.56, 1.56)), Math.min(G.y(lv) - r, h[1] + h[3] + 60), r, A.s > 0 ? WON : BALL);
        if(V === 'prof'){ var L = G.y(o.r + o.E); c.strokeStyle = '#EE8A1D'; c.lineWidth = nar ? 2.5 : 3.5; c.globalAlpha = A.mark * 0.8; c.beginPath(); c.moveTo(G.x0, L); var lx = -1.6; while(lx < 1.6 && hillAt(o, lx) < o.r + o.E) lx += 0.01; c.lineTo(sx(lx), L); c.stroke(); c.globalAlpha = 1; tag(c, G.x0 + 6, L - (nar ? 13 : 17), o.r + ' + ' + o.E + ' = ' + (o.r + o.E), { s: nar ? 12 : 14, bg: P.eb, fg: P.e, al: 'left' }); } }
      c.restore();
    }
    function answer(c, o, p){ var f = /rev/.test(p.ask) ? o.p : o.r, t = p.ask === 'dh' ? o.p : /cat/.test(p.ask) ? o.cat : o.top, x = sx(p.ask === 'dh' ? 0.92 : /rev/.test(p.ask) ? 0.5 : -0.5), y1 = mix(G.y(f), G.y(t), ease(A.mark)); c.strokeStyle = P.e; c.lineWidth = 2; c.beginPath(); c.moveTo(sx(-1.55), G.y(f)); c.lineTo(sx(1.55), G.y(f)); c.moveTo(sx(-1.55), G.y(t)); c.lineTo(sx(1.55), G.y(t)); c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1; arrow(c, x, G.y(f), x, y1, P.e, G.nar ? 3 : 4); if(A.mark > 0.6) tag(c, x + 12, p.ask === 'dh' ? Math.min(G.y(f), G.y(t)) - (G.nar ? 16 : 20) : (G.y(f) + G.y(t)) / 2, M.minus(p.cell.answer), { s: G.nar ? 14 : 17, bg: P.eb, fg: P.e, al: 'left' }); }

    /* ---- the gas: many hits rolling at one hill */
    function gasHill(c){
      var h = G.h, nar = G.nar, now = gasNow(), base = now.base, hi = base * 1.32, y0 = h[1] + h[3] * 0.8, yT = h[1] + (nar ? 26 : 36), Y = function(v){ return y0 - (y0 - yT) * v / hi; }, xx = function(x){ return mix(h[0] + 2, h[0] + h[2] - 2, (x + 1.5) / 2.75); }, f = function(x, Ea){ return x <= 0 ? Ea * bump(x) : -base * 0.62 + (Ea + base * 0.62) * bump(x); }, i, x, g, r = nar ? 4.2 : 6.5, ts = nar ? 12.5 : 15.5;
      c.save(); rr(c, h[0], h[1], h[2], h[3], nar ? 12 : 18); c.clip();
      function land(Ea, c0, c1, ed, al){ c.beginPath(); for(i = 0; i <= 80; i++){ x = mix(-1.5, 1.25, i / 80); c[i ? 'lineTo' : 'moveTo'](xx(x), Y(f(x, Ea))); } c.save(); c.lineTo(h[0] + h[2], h[1] + h[3] + 5); c.lineTo(h[0], h[1] + h[3] + 5); c.closePath(); g = c.createLinearGradient(0, Y(Ea), 0, h[1] + h[3]); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.globalAlpha = al; c.fill(); c.restore(); c.globalAlpha = al; c.beginPath(); for(i = 0; i <= 80; i++){ x = mix(-1.5, 1.25, i / 80); c[i ? 'lineTo' : 'moveTo'](xx(x), Y(f(x, Ea))); } c.lineWidth = nar ? 3 : 4; c.strokeStyle = ed; c.stroke(); c.globalAlpha = 1; }
      land(base, P.hill0, P.hill1, P.edge, A.cat > 0 ? 1 - 0.55 * A.cat : 1); if(A.cat > 0 || A.Ea < base) land(A.Ea, P.cat0, P.cat1, P.cat, 1);
      A.b.forEach(function(q){ var up = Math.min(q.t, 1), a = q.E >= A.Ea ? 0 : -(1 - (2 / Math.PI) * Math.asin(Math.sqrt(clamp(q.E / A.Ea, 0, 1)))), w = q.t <= 1 ? Math.sin(Math.PI * up / 2) : q.won ? 1 : Math.cos(Math.PI * (q.t - 1) / 2), X0 = mix(-1.48 + q.j * 0.12, a, w), al = 1; if(q.won && q.t > 1){ X0 = (q.t - 1) * (q.t - 1) * 1.3; } if(q.back && q.t > 1.75) al = (2 - q.t) * 4; if(q.t < 0.15) al = q.t / 0.15; ball(c, xx(X0), Y(f(X0, A.Ea)) - r - q.j * r * 0.9, r, q.won ? WON : BALL, clamp(al, 0, 1)); });
      // the barrier, and the average hit
      var bx = xx(0), cl = A.cat > 0.5, tx = X.p3(A.Ea), yy = Y(A.Ea); c.strokeStyle = cl ? P.cat : P.lab; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, Y(0)); c.lineTo(bx, yy + 5); c.moveTo(bx - 7, Y(0)); c.lineTo(bx + 7, Y(0)); c.stroke(); txt(c, bx + 9, Math.min(mix(Y(0), yy, S.q || cl ? 0.14 : 0.42), h[1] + h[3] - 14), (nar ? '' : 'barrier ') + tx + ' kJ/mol', { s: ts, w: 900, al: 'left', fg: cl ? P.cat : P.lab, halo: true });
      var av = X.R * A.T, ay = Y(av); c.strokeStyle = '#EE8A1D'; c.lineWidth = 3; c.beginPath(); c.moveTo(h[0] + 3, ay); c.lineTo(xx(-0.86), ay); c.stroke(); txt(c, h[0] + 10, ay - (nar ? 11 : 14), 'average hit ' + X.p3(av), { s: nar ? 12 : 14, w: 900, al: 'left', fg: P.e, halo: true });
      if(A.flash > 0){ c.globalAlpha = Math.min(1, A.flash * 2); tag(c, bx, yy - (nar ? 16 : 22), 'over the top', { s: nar ? 12 : 14, bg: P.pb, fg: P.p, in: [h[0] + 4, h[0] + h[2] - 4] }); c.globalAlpha = 1; }
      if(S.q) { var p = S.q.p; tag(c, h[0] + h[2] - 10, h[1] + (nar ? 16 : 22), Math.round(A.T) + ' K' + (p.type === 'factor' && S.q.done ? ': × ' + (p.cell.answer >= 1000 ? X.big3(+M.sig(p.cell.answer, 3)) : X.p3(p.cell.answer)) : ''), { s: nar ? 13 : 16, bg: P.eb, fg: P.e, al: 'right' }); }
      c.restore();
    }
    function thermo(c){
      var t = G.t, nar = G.nar, x0 = t[0] + (nar ? 34 : 44), x1 = t[0] + t[2] - (nar ? 30 : 40), y = t[1] + t[3] * 0.42, v = S.st.T, x = mix(x0, x1, (v - X.TMIN) / (X.TMAX - X.TMIN)), r = nar ? 6 : 8, g = c.createLinearGradient(x0, 0, x1, 0), k; rr(c, x0 - 14, y - r, x1 - x0 + 24, 2 * r, r); c.fillStyle = P.sheet; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.sheetS; c.stroke();
      g.addColorStop(0, '#5B9BD5'); g.addColorStop(0.5, '#EE8A1D'); g.addColorStop(1, '#D8321F'); rr(c, x0 - 12, y - r + 2.5, x - x0 + 12, 2 * r - 5, r); c.fillStyle = g; c.fill(); ball(c, x0 - 16, y, r * 1.55, ['#A9CDF0', '#4C86C0', '#1E4C7C']);
      var yy = y + (nar ? 26 : 31), now = v + ' K (' + M.minus(v - 273) + ' °C)', nx = clamp(x, x0 + 16, x1 - 22), room1 = fw(c, now, nar ? 13.5 : 16, 900) / 2 + (nar ? 9 : 11); for(k = 200; k <= 400; k += 50){ var kx = mix(x0, x1, (k - 200) / 200); var kt = k + (k === 200 || k === 400 ? ' K' : ''); if(Math.abs(kx - nx) > room1 + fw(c, kt, nar ? 12 : 14, 700) / 2) txt(c, kx, yy, kt, { s: nar ? 12 : 14, w: 700, fg: P.lab, halo: true }); } txt(c, nx, yy, now, { s: nar ? 13.5 : 16, w: 900, fg: P.e, halo: true });
    }
    var litPic = null, litKey = ''; // the green squares, drawn again only when their number changes
    function count(c){
      var o = board(), n = A.lit, b = G.b, nar = G.nar, k, i, R = Math.max(o.c * (n < 100 ? 0.95 : 0.5), 1.6); var key = [n, G.W, G.H, dpr, dark()].join(); if(key !== litKey){ litKey = key; var d; if(!litPic) litPic = document.createElement('canvas'); litPic.width = cv.width; litPic.height = cv.height; d = litPic.getContext('2d'); d.setTransform(dpr, 0, 0, dpr, 0, 0); d.fillStyle = dark() ? '#7BE09A' : '#1F8A47'; for(i = 0; i < n; i++){ k = ORDER[i]; var x = o.x + (k % 100 + 0.5) * o.c, y = o.y + (Math.floor(k / 100) + 0.5) * o.c; if(n < 100){ d.beginPath(); d.arc(x, y, R, 0, 7); d.fill(); } else d.fillRect(x - R, y - R, 2 * R, 2 * R); } }
      c.drawImage(litPic, 0, 0, G.W, G.H);
      txt(c, b[0] + 10, b[1] + (nar ? 14 : 24), nar ? 'Of 10,000 hits' : '10,000 collisions', { s: nar ? 13 : 17, w: 900, al: 'left' }); tag(c, b[0] + b[2] - 10, b[1] + (nar ? 14 : 24), (n ? X.big3(n) : 'fewer than 1') + ' get' + (n === 1 || !n ? 's' : '') + ' over', { s: nar ? 13 : 17, bg: P.pb, fg: P.p, al: 'right' });
    }
    /* ---- ln k against 1/T */
    function axes(c, b, x0, x1, y0, y1, o){
      var nar = G.nar, X0 = b[0] + (nar ? 36 : 54), X1 = b[0] + b[2] - (nar ? 14 : 24), Y0 = b[1] + b[3] - (nar ? 36 : 54), Y1 = b[1] + (nar ? 30 : 48), ts = nar ? 12 : 14, v, fx = function(q){ return mix(X0, X1, (q - x0) / (x1 - x0)); }, fy = function(q){ return mix(Y0, Y1, (q - y0) / (y1 - y0)); }; c.lineWidth = 1;
      for(v = Math.ceil(x0 / o.dx - 1e-9) * o.dx; v <= x1 + 1e-9; v += o.dx){ c.strokeStyle = P.grid; c.beginPath(); c.moveTo(fx(v), Y0); c.lineTo(fx(v), Y1); c.stroke(); txt(c, fx(v), Y0 + 12, M.fixed(v, o.dd), { s: ts, w: 700 }); } for(v = Math.ceil(y0 / o.dy - 1e-9) * o.dy; v <= y1 + 1e-9; v += o.dy){ c.strokeStyle = P.grid; c.beginPath(); c.moveTo(X0, fy(v)); c.lineTo(X1, fy(v)); c.stroke(); txt(c, X0 - 7, fy(v), M.minus(+v.toFixed(2)), { s: ts, w: 700, al: 'right' }); }
      c.strokeStyle = P.lab; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, Y1 - 4); c.lineTo(X0, Y0); c.lineTo(X1 + 4, Y0); c.stroke(); txt(c, b[0] + 10, b[1] + (nar ? 14 : 23), 'ln k', { s: nar ? 14 : 18, w: 900, al: 'left' }); txt(c, (X0 + X1) / 2, Y0 + (nar ? 26 : 36), '1000/T', { s: nar ? 13 : 16, w: 900 }); txt(c, X0, Y0 + (nar ? 26 : 36), '← hot', { s: nar ? 13 : 16, w: 900, al: 'left', fg: P.e }); return { x: fx, y: fy, X0: X0, X1: X1, Y0: Y0, Y1: Y1 };
    }
    function dot(c, x, y, col, big){ c.beginPath(); c.arc(x, y, G.nar ? (big ? 7 : 4.5) : big ? 9 : 6, 0, 7); c.fillStyle = big ? '#fff' : col; c.fill(); c.lineWidth = big ? 4 : 1.5; c.strokeStyle = col; c.stroke(); }
    function plot(c){
      var a = axes(c, G.b, 2.4, 5.1, 11, 24, { dx: 0.5, dd: 1, dy: 2 }), nar = G.nar; ['none', 'cl'].forEach(function(p){ var L = Object.keys(trail[p]).map(Number).sort(function(m, n){ return m - n; }), col = p === 'cl' ? P.cat : P.e; if(!L.length) return; var on = p === S.st.path, hot = L[L.length - 1], cold = L[0], ln = function(t){ return X.lnk(p, t); };
        if(L.length > 1){ c.beginPath(); c.moveTo(a.x(1000 / hot), a.y(ln(hot))); c.lineTo(a.x(1000 / cold), a.y(ln(cold))); c.strokeStyle = col; c.lineWidth = nar ? 3 : 4; c.lineCap = 'round'; c.stroke(); } L.forEach(function(t){ dot(c, a.x(1000 / t), a.y(ln(t)), col); }); if(on) dot(c, a.x(1000 / S.st.T), a.y(ln(S.st.T)), col, true);
        if(L.length > 1){ var mt = 1000 / ((1000 / hot + 1000 / cold) / 2); tag(c, a.x(1000 / mt) + (p === 'cl' ? 0 : 14), a.y(ln(mt)) + (p === 'cl' ? (nar ? 20 : 26) : -(nar ? 16 : 22)), 'slope −' + X.big3(X.PATH[p].B) + ' K', { s: nar ? 12.5 : 15.5, bg: P.sheet, fg: col, al: p === 'cl' ? '' : 'left', in: [a.X0 + 2, a.X1 - 2] }); } });
    }
    function graphQ(c){
      var p = S.q.p, b = G.b, nar = G.nar, a, d = S.q.done; if(p.type === 'lines'){ var g = p.g, ys = []; g.L.forEach(function(q){ g.x.forEach(function(x){ ys.push(q.c + q.m * (x - 3)); }); }); a = axes(c, b, 2.3, 3.7, Math.floor(Math.min.apply(0, ys)) - 1, Math.ceil(Math.max.apply(0, ys)) + 1, { dx: 0.2, dd: 1, dy: 2 });
        g.L.forEach(function(q, i){ var col = LC[i][dark() ? 1 : 0], f = function(x){ return q.c + q.m * (x - 3); }, win = d && p.answer === q.n; c.globalAlpha = d && !win ? 0.4 : 1; c.strokeStyle = col; c.lineWidth = (nar ? 3 : 4) + (win ? 2.5 * A.mark : 0); c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x(g.x[0]), a.y(f(g.x[0]))); c.lineTo(a.x(g.x[1]), a.y(f(g.x[1]))); c.stroke(); [[g.x[0], -1], [g.x[1], 1]].forEach(function(e){ txt(c, a.x(e[0]) + e[1] * (nar ? 10 : 15), a.y(f(e[0])), q.n, { s: nar ? 15 : 19, w: 900, fg: col, halo: P.sheet }); }); c.globalAlpha = 1; }); return; }
      var L = p.pts.map(function(q){ return [1000 / q[0], Math.log(q[1]), q[0]]; }), lo = Math.min(L[0][1], L[1][1]), hi = Math.max(L[0][1], L[1][1]), dy = hi - lo > 5 ? 2 : hi - lo > 2.2 ? 1 : 0.5; a = axes(c, b, L[1][0] - 0.1, L[0][0] + 0.1, Math.floor(lo / dy) * dy - dy, Math.ceil(hi / dy) * dy + dy, { dx: 0.1, dd: 1, dy: dy });
      if(d){ var e = ease(A.mark); c.strokeStyle = P.e; c.lineWidth = nar ? 3 : 4; c.beginPath(); c.moveTo(a.x(L[1][0]), a.y(L[1][1])); c.lineTo(a.x(mix(L[1][0], L[0][0], e)), a.y(mix(L[1][1], L[0][1], e))); c.stroke(); if(e > 0.9) tag(c, a.x((L[0][0] + L[1][0]) / 2) + 14, a.y((lo + hi) / 2) - (nar ? 16 : 24), 'slope −' + X.big3(Math.round(p.cell.answer / X.R / 10) * 10) + ' K', { s: nar ? 13 : 16, bg: P.sheet, fg: P.e, al: 'left', in: [a.X0 + 2, a.X1 - 2] }); }
      L.forEach(function(q, i){ dot(c, a.x(q[0]), a.y(q[1]), P.e, true); txt(c, a.x(q[0]) + (i ? 14 : -14), a.y(q[1]) + (i ? -4 : 4) - (i ? 12 : -14), Math.round(q[2]) + ' K', { s: nar ? 13 : 16, w: 900, al: i ? 'left' : 'right', halo: P.sheet }); });
    }

    /* ---- words */
    function wordsKey(){ return JSON.stringify([S.st, tab, S.mode, A.out, view() === 'many' ? A.lit : 0, S.q && [S.q.seed, S.q.done], Object.keys(trail.none).length, Object.keys(trail.cl).length]); }
    function chain(){ if(tab === 'hit') return X.chainHit(S.st, A.out); if(tab === 'plot') return X.chainPlot(S.st, Object.keys(trail[S.st.path]).length); return calm() ? X.chainMany(S.st) : X.chainMany(S.st).slice(0, 1).concat([{ t: 'counting', role: 'off' }]); }
    function aria(){
      var V = view(), q = S.q; if(V === 'hit') return 'Carbon monoxide and nitrogen dioxide fly at each other. ' + X.SIDES.filter(function(p){ return p.value === S.st.side; })[0].label + ' with ' + S.st.E + ' kilojoules per mole. The barrier is 134. ' + (A.out ? A.out === 'yes' ? 'They reacted: carbon dioxide and nitrogen monoxide leave.' : 'They bounced apart.' : '');
      if(V === 'many' || V === 'plot') return 'A hill of ' + X.p3(X.ea(S.st.path)) + ' kilojoules per mole. At ' + S.st.T + ' kelvins ' + (X.over(X.ea(S.st.path), S.st.T) || 'fewer than 1') + ' of 10,000 collisions get over.' + (V === 'plot' ? ' A graph of the natural log of k against 1000 over T with ' + Object.keys(trail[S.st.path]).length + ' points.' : '');
      var g = q.p.g; if(q.p.type === 'lines') return 'Three straight lines of ln k against 1000 over T. ' + g.L.map(function(l){ return 'Line ' + l.n + ' goes from ' + M.fixed(l.c - 0.6 * l.m, 1) + ' at 2.4 down to ' + M.fixed(l.c + 0.6 * l.m, 1) + ' at 3.6'; }).join('. ') + '.'; if(V === 'prof') return 'An energy hill. The reactants are at ' + g.r + ', the top is at ' + g.top + ', the products are at ' + g.p + (g.cat != null ? ', and the top of the path with a catalyst is at ' + g.cat : '') + ' kilojoules per mole.'; if(V === 'graph') return 'A graph of ln k against 1000 over T with two points.'; return 'Collisions roll at a hill of ' + g.Ea + ' kilojoules per mole.';
    }

    /* ---- cues, tour, "?" */
    function knobAt(k){ return function(){ var n = k() && k().el.querySelector('.tk2-knob'); if(!n || !G) return [0, 0]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / G.W || 1; return [(r.left + r.width / 2 - z.left) / f, (r.top + r.height / 2 - z.top) / f]; }; }
    function knobEl(k){ return k && !k.el.hidden && k.el.querySelector('.tk2-knob'); }
    var cueE = K.cue(layer, { key: 'gch-rl-e', text: 'Drag up: hit harder', side: 'above', at: function(){ var p = knobAt(function(){ return kE; })(); return [p[0] + (G && G.nar ? 104 : 114), p[1] - 14]; } }), cueT = K.cue(layer, { key: 'gch-rl-t', text: 'Drag to heat the gas', side: 'above', at: function(){ var p = knobAt(function(){ return kT; })(); return [p[0] + (G && G.nar ? 62 : 0), p[1] - 14]; } }), cues = [cueE, cueT];
    function cueFor(){ if(S.q) return; if(tab === 'hit') cueE.show(); else cueT.show(); }
    var tour = K.tour({ key: 'gch-rl', label: 'Show me how', steps: [
      { id: 'e', text: 'Drag this up. It sets how hard the two molecules hit.', target: function(){ return knobEl(kE) || scene; } },
      { id: 'pick', text: 'Turn a molecule, so that another side is hit.', target: function(){ return picks.hidden ? scene : picks; } },
      { id: 'look', text: 'The ball climbs as the molecules meet. It rolls back when its energy runs out.', target: function(){ return scene; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function reference(){
      var o = '', st = S.st; if(!S.q && tab !== 'hit') o = '<h3 class="ls-title-l">At ' + st.T + ' K</h3>' + T.dataTable(['', 'No catalyst', 'With chlorine'], [['Barrier (kJ/mol)', X.p3(X.ea('none')), X.p3(X.ea('cl'))], ['Get over, of 10,000', X.over(X.ea('none'), st.T) || 'fewer than 1', X.big3(X.over(X.ea('cl'), st.T))], ['k in L/(mol·s)', X.ex(Math.exp(X.lnk('none', st.T))), X.ex(Math.exp(X.lnk('cl', st.T)))]], 'One temperature, two paths');
      return o + '<h3 class="ls-title-l">What decides the rate</h3><p>1. How often molecules meet. This grows only a little when it gets warmer.<br>2. Which share of the hits has enough energy: e<sup>−Ea/RT</sup>. This is what heat and catalysts change so much.<br>3. Whether the right atoms touch.</p><p>Heat makes the hits harder. It does not lower the hill. A catalyst opens another path with a lower hill. It does not make the hits harder.</p>' +
        '<h3 class="ls-title-l">From the plot to the barrier</h3><p>ln <i>k</i> = ln <i>A</i> − (<i>E</i><sub>a</sub>/<i>R</i>)(1/<i>T</i>). So the slope is −<i>E</i><sub>a</sub>/<i>R</i>. Multiply its size by 8.314 J/(mol·K) and you have the barrier in J/mol.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>One collision: the energy is the energy along the line of the hit. The other two ways of meeting have hills of their own, much higher than the picture shows. Books print 125 to 134 kJ/mol for this barrier. Below about 500 K the reaction mostly takes another path, in two steps.</p><p>Many collisions: the count is of hits with enough energy. Some of those still fail, because the wrong atoms touch. That share is about the same at every temperature. The numbers for ozone are measured ones, and the ones with chlorine are carried on from 300 to 400 K. The second step with chlorine has almost no hill, so the first one is drawn.</p>';
    }

    /* ---- Test yourself hooks */
    function qState(p){ return {}; }
    function qValue(){ return null; }
    function qDone(){ A.mark = 0; }
    function probe(){ return { lit: A.lit, want: litWant(), trail: trail, y: G && G.y ? { lo: G.y(0) } : null, knobs: [S.st.E, S.st.T], hill: G && G.o ? hillAt(prof(), A.s) : null }; }

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', PX + '-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = qState(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', PX + '-form'), msg = el('div', PX + '-msg'), sol = el('ol', PX + '-sol'), act = el('div', PX + '-act'), ops = [], inp = null, set = !!p.set;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', PX + '-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', PX + '-op', '<input type="radio" name="' + PX + '-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.cell){ var lb = el('label', PX + '-num', '<span>' + p.label + '</span><span class="' + PX + '-in"><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"><b>' + (p.unit || '') + '</b></span>'); inp = lb.querySelector('input'); form.appendChild(lb); inp.addEventListener('input', clear); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ' + PX + '-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (set || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = clear;
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, set ? qValue() : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(inp){ inp.disabled = true; inp.closest('label').hidden = true; }
        qDone(p, shown); q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.answerText || p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', PX + '-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('generalchemistry-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); show(S.st); if(K.reduced()) fade(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; hideCues(); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); cueFor(); }
      refHtml(); if(user) T.event('generalchemistry-tool-mode', { tool: ID, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', PX + '-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX[tab]); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cueFor();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ SPR = {}; layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__rl = { S: S, A: A, G: function(){ return G; }, calm: calm, tab: function(){ return tab; }, more: probe };
  });
})();
