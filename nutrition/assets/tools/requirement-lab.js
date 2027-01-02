/* Requirement Lab (nutrition/tools/requirement-lab.html): docs/tools-v2-requirement-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: needs differ, so one amount covers some people and not others. A hundred people stand on a square in order of their
   own need. Tab 1: everyone gets the same amount, and a teal shirt means that it is enough. Tab 2: the same people stand in order
   of what each one eats, and a line counts who eats less: at the EAR that count is close to the number who are truly short.

   All bodies have one size: need is where a person stands, never how a person looks. Nobody is told what to eat.
   A.px is where the line stands now; shirts, counts and words all read it. Model: NtrMath.requirementLab (counts are exact).
   People: drawn (assets/course/people/, scripts/people/drawn), white shirts dyed through their own mask. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.requirementLab;
  if(!T || !X) return;
  var SLUG = 'requirement-lab', esc = T.esc, PI = Math.PI, N = X.N, BASE = ((document.querySelector('script[src*="course/tool-kit2.js"]') || {}).src || '').replace(/tool-kit2\.js.*$/, '') + 'people/';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function toward(v, t, d){ return v < t ? Math.min(t, v + d) : Math.max(t, v - d); }
  var INK = '#22303A', OK = '#0A6E7D', NO = '#B34700', UL = '#8C1D40', LINE = '#1E3A5F'; // one color per idea: enough, short, too much, the line. The picture keeps them in dark mode

  /* ---- the people: four drawn adults of one height in white shirts, dyed teal or orange */
  var WHO = { women: ['female', 'female2'], men: ['adult', 'adult2'], all: ['female', 'adult2', 'female2', 'adult'] }, FILE = { adult: 'adult-cW', adult2: 'adult2-cW', female: 'female-cX', female2: 'female2-cX' }, DYE = { no: '#F0813A', ok: '#17A2B5', q: null }, IMG = {}, SP = {}, waiting = [];
  Object.keys(FILE).forEach(function(w){ [FILE[w], w + '-shirt'].forEach(function(f){ var i = new Image(); IMG[f] = i; i.onload = function(){ i.ok = true; waiting.forEach(function(g){ g(); }); }; i.src = BASE + f + '.webp'; }); });
  function sprite(w, dye, h, dpr){
    var key = w + dye + Math.round(h * dpr); if(SP[key]) return SP[key]; var a = IMG[FILE[w]], m = IMG[w + '-shirt']; if(!a.ok || !m.ok) return null; var H = Math.max(2, Math.round(h * dpr)), W = Math.round(H * 168 / 420), v = document.createElement('canvas'), c = v.getContext('2d'); v.width = W; v.height = H; c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, W, H);
    if(DYE[dye]){ var t = document.createElement('canvas'), d = t.getContext('2d'); t.width = W; t.height = H; d.imageSmoothingQuality = 'high'; d.drawImage(m, 0, 0, W, H); d.globalCompositeOperation = 'source-in'; d.fillStyle = DYE[dye]; d.fillRect(0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.drawImage(t, 0, 0); c.globalCompositeOperation = 'source-over'; }
    return (SP[key] = v);
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function set(id){ return X.SETS.filter(function(k){ return k.id === id; })[0]; }
    function one(k){ return { kind: 'one', k: k, v: k.ai != null ? k.ai : k.ear }; }
    function group(k){ return { kind: 'group', k: k, v: k.rda }; }
    var EX = { one: one(set('cw')), group: group(set('cw')) }, tab = 'one', S = { mode: 'explore', q: null, st: EX.one }, G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var WHY = { one: 'The same amount is enough for some and not for others', group: 'To judge a group, count below the EAR' };
    var stage = el('div', 'rq-stage'), head = K.head({ purpose: WHY.one, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'one', items: [{ value: 'one', label: 'Everyone gets the same', short: 'Same amount' }, { value: 'group', label: 'A real group', short: 'Real group' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'rq-scene', '<svg class="rq-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="rq-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'rq-below'); below.hidden = true;
    var cause = K.cause({ label: 'What this amount does' }), why = el('div', 'rq-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'rq-bar'); layer.el.appendChild(bar);
    function pickSet(k){ EX[tab] = tab === 'one' ? one(k) : group(k); first(); tour.did('set'); show(EX[tab], true); T.event('nutrition-tool-use', { tool: SLUG, what: k.id }); }
    function paintBar(){
      var L = X.SETS.filter(function(k){ return tab === 'one' || k.ai == null; }), cur = S.st.k; bar.innerHTML = ''; bar.hidden = !!S.q; if(S.q) return;
      if(G && G.W < 1180){ var e = el('select', 'rq-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k === cur ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Nutrient and group'); e.addEventListener('change', function(){ pickSet(set(e.value)); var n = bar.querySelector('select'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(e); return; }
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Nutrient and group'); L.forEach(function(k){ var b = el('button', 'rq-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k === cur)); b.addEventListener('click', function(){ pickSet(k); var n = bar.querySelector('[aria-pressed="true"]'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(b); });
    }
    var kV = null, drag = false; // drag: a finger holds the knob; it goes on when the picture is laid out again in the middle of it (a longer sentence below)
    function knobOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function stopsOf(st){ var k = st.k; if(st.kind === 'one') return X.stops(k); var o = [], d = k.step, a = k.span[0], b = k.span[1], v; for(v = Math.ceil(a / d - 1e-9) * d; v <= b + 1e-9; v += d) o.push(+v.toFixed(4)); if(!S.q) [k.ear, k.rda].forEach(function(x){ if(o.indexOf(x) < 0) o.push(x); }); else if(!o.some(function(x){ return Math.abs(x - k.ear) < 1e-6; })) o.push(k.ear); return o.sort(function(p, q){ return p - q; }); }
    function makeKnob(){
      if(kV) kV.el.remove(); kV = null; if(!G || !G.axis || !knobOn()) return; var st = S.st, L = G.stops, i0 = 0, d = 1e18; L.forEach(function(v, i){ if(Math.abs(v - st.v) < d){ d = Math.abs(v - st.v); i0 = i; } }); st.v = L[i0];
      kV = K.drag(layer, { key: 'ntr-rq-' + st.kind, label: st.kind === 'one' ? 'Amount for everyone' : 'Where the line stands', min: 0, max: L.length - 1, step: 1, value: i0, track: [G.x0, G.ty, G.x1, G.ty], chip: false, valuetext: function(v){ return X.amt(st.k, L[v]) + ' a day'; }, onInput: function(v){ st.v = L[v]; first(); tour.did(st.kind === 'one' ? 'amount' : 'line'); if(S.q) S.q.touched(); spot(v); change(); } });
      // the kit spaces a knob evenly by its steps; here the ruler is squeezed at both ends, so the knob is put where its amount is
      spot(i0); if(drag) kV.input.focus({ preventScroll: true }); scene.onpointerdown = function(e){ if(!kV || e.button > 0) return; var p = pt(e); if(Math.abs(p[1] - G.ty) > 26 || e.target.closest('.rq-bar')) return; e.preventDefault(); e.stopPropagation(); drag = true; try{ scene.setPointerCapture(e.pointerId); }catch(x){} go1(p[0]); kV.input.focus({ preventScroll: true }); };
      scene.onpointermove = function(e){ if(drag) go1(pt(e)[0]); }; scene.onpointerup = scene.onpointercancel = function(){ drag = false; };
      function go1(x){ var b = 0, dd = 1e18; L.forEach(function(v, i){ var q = Math.abs(xOf(v) - x); if(q < dd){ dd = q; b = i; } }); var inp = kV.input; if(+inp.value !== b){ inp.value = b; inp.dispatchEvent(new Event('input', { bubbles: true })); } }
    }
    function pt(e){ var r = cv.getBoundingClientRect(), z = r.width / G.W || 1; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; }
    function spot(i){ if(!kV || !G) return; var x = xOf(G.stops[i]), f = G.stops.length > 1 ? i / (G.stops.length - 1) : 0, w = G.x1 - G.x0; kV.place([x - f * w, G.ty, x - f * w + w, G.ty]); }
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function fitHeight(){
      var vw = vis(), vh = window.innerHeight || 800, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(vh < 540 && vw > vh * 1.4 && vw >= 640){ scene.style.height = Math.max(310, vh - 60) + 'px'; return; }
      if(S.q){ scene.style.height = (noAxis() ? (ph ? 230 : 330) : ph ? 400 : 480) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 96 : 104)), ph ? 480 : 520, ph ? 600 : 760) + 'px';
    }
    function noAxis(){ return S.st.kind === 'crowd'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var st = S.st, k = st.k, q = S.q, ph = W < 560, low = H < 400 && W > 560, axis = !noAxis(), g = { W: W, H: H, ph: ph, low: low, axis: axis, q: !!q }, top = q ? 6 : 54;
      g.strip = !axis ? 0 : low ? 82 : ph ? 96 : 104; g.foot = H - g.strip - (axis ? 8 : 16) - (q && !axis && W > 700 ? 14 : 0); g.ay = H - g.strip; g.ty = g.ay + (low ? 36 : 43); g.fy = g.ay + (low ? 65 : ph ? 77 : 82); g.x0 = ph ? 26 : 46; g.x1 = W - (ph ? 26 : 46);
      g.tag = axis ? top + (ph ? (q ? 64 : 22) : q ? 50 : low ? 14 : 22) : 0; g.head = axis ? g.tag + (ph ? 16 : 20) : (q ? 40 : 100); g.sky = low ? Math.max(48, H * 0.2) : Math.min(H * 0.27, ph ? 130 : 160);
      G = g; if(axis) g.stops = stopsOf(st); bg = null; SP = {}; seats(); paintBar(); makeKnob(); if(A.p.length){ A.p.forEach(function(p, i){ p.tx = g.seat[i][0]; p.ty = g.seat[i][1]; if(!p.go){ p.x = p.tx; p.y = p.ty; } }); A.px = xOf(st.v); } paint(); if(cue.active()) cue.place();
    }
    /* where an amount lies on the ruler. Tab 1 squeezes the empty stretch below the smallest need and the long way up to the UL */
    function knots(){ var st = S.st, k = st.k; if(st.kind === 'group') return [[k.span[0], 0], [k.span[1], 1]]; if(k.ai != null || k.plain && !k.ul) return [[k.lo, 0], [k.hi, 1]]; if(k.plain) return [[k.lo, 0], [k.hi, 0.8], [k.ul, 0.91], [k.top, 1]]; return G.ph ? [[0, 0], [k.lo, 0.07], [k.hi, 0.84], [k.ul, 0.93], [k.top, 1]] : [[0, 0], [k.lo, 0.08], [k.hi, 0.83], [k.ul, 0.92], [k.top, 1]]; }
    function xOf(v){ if(!G || !G.axis) return 0; var L = knots(), i = 1; while(i < L.length - 1 && v > L[i][0]) i++; var a = L[i - 1], b = L[i]; return mix(G.x0, G.x1, clamp(a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]), 0, 1)); }
    function seats(){ // where each of the hundred stands
      var st = S.st, k = st.k, g = G, W = g.W, i, avail = g.foot - g.head, out = [], needs = k && X.needs(k);
      if(!g.axis || !needs){ // a loose crowd: nobody knows their need
        var rows = W < 560 ? 7 : g.low ? 4 : 5, cols = Math.ceil(N / rows); g.h = Math.min(avail / (1 + (rows - 1) * 0.4), (W - 30) / cols / 0.3, 128); for(i = 0; i < N; i++){ var j = (i * 37) % N, r = Math.floor(j / cols), c = j % cols; out.push([16 + (W - 32) * (c + 0.5 + (r % 2 ? 0.25 : -0.2) + (rnd(i, 3) - 0.5) * 0.3) / cols, g.foot - r * g.h * 0.4 - rnd(i, 4) * g.h * 0.06, r]); } g.seat = out; return;
      }
      var vals = st.kind === 'group' ? X.eaters(k).map(function(p){ return p.eat; }) : needs, bw = st.kind === 'group' ? k.eat[1] * 0.4 : k.pct ? 1.2 : k.sd / 2, c0 = st.kind === 'group' ? k.eat[0] : k.ear, B = {}, most = 0; vals.forEach(function(v, i){ var b = Math.round((v - c0) / bw); (B[b] = B[b] || []).push([v, i]); }); Object.keys(B).forEach(function(b){ B[b].sort(function(p, q){ return p[0] - q[0]; }); most = Math.max(most, B[b].length); });
      var cw = Math.abs(xOf(c0 + bw) - xOf(c0)), best = 0, per = 1; for(i = 1; i < 6; i++){ var h = Math.min(cw / i / 0.27, avail / (1 + (Math.ceil(most / i) - 1) * 0.37), 118); if(h > best){ best = h; per = i; } } g.h = best;
      Object.keys(B).forEach(function(b){ var L = B[b], x = xOf(c0 + b * bw); L.forEach(function(p, j){ var r = Math.floor(j / per), n = Math.min(per, L.length - r * per); out[p[1]] = [clamp(x + ((j % per) - (n - 1) / 2) * cw * 0.94 / per + (r % 2 ? 1 : -1) * Math.min(cw * 0.1, g.h * 0.05), g.h * 0.16, W - g.h * 0.16), g.foot - r * g.h * 0.37, r]; }); }); g.seat = out;
    }

    /* ================================================================ what the picture shows now */
    var A = { p: [], px: 0, known: 1 }, raf = 0, last = 0, now0 = 0, seen = true;
    function hidden(){ var q = S.q; return !!q && !(q.done || q.p.type === 'make' && q.show); }
    var nCache = { k: null, L: null }; (function(){ var f = X.needs; X.needsC = function(k){ if(nCache.k !== k){ nCache.k = k; nCache.L = f(k); } return nCache.L; }; })();
    function flags(){ var st = S.st, L = st.k && st.k.ai == null && st.kind === 'one' ? X.needsC(st.k) : null, dead = !st.k || st.k.ai != null || noAxis() || hidden(), E = !dead && st.kind === 'group' ? X.eaters(st.k) : null; return A.p.map(function(p, i){ return dead ? null : E ? E[i].eat >= E[i].need : xOf(L[i]) <= A.px + 0.02; }); }
    function reset(jump){ // the people of this group. jump: put them down at once, else they walk from where they are
      var st = S.st, w = WHO[(st.k && st.k.who) || 'all'], i; for(i = 0; i < N; i++){ var p = A.p[i] || (A.p[i] = { x: 0, y: 0, c: null, a: 1, was: null, hop: 9 }); p.w = w[(i * 7 + Math.floor(i / 5)) % w.length]; p.tx = G.seat[i][0]; p.ty = G.seat[i][1]; p.r = G.seat[i][2]; if(jump || K.reduced()){ p.x = p.tx; p.y = p.ty; p.go = 0; } else { p.sx = p.x; p.sy = p.y; p.go = 1; p.t = -rnd(i, 8) * 0.35; p.d = 0.7 + Math.min(0.7, Math.abs(p.tx - p.x) / 900); } }
      A.px = xOf(st.v); flags().forEach(function(f, i){ A.p[i].c = f; A.p[i].a = 1; A.p[i].hop = 9; });
    }
    function settled(){ return Math.abs(A.px - xOf(S.st.v)) < 0.01 && A.p.every(function(p){ return !p.go && p.a >= 1; }); }
    function change(){ if(K.reduced()){ A.px = xOf(S.st.v); flags().forEach(function(f, i){ A.p[i].c = f; }); words(); paint(); return; } run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    var lastV = null;
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ reset(true); words(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; var tx = xOf(S.st.v), d = tx - A.px;
      A.px = Math.abs(d) < 0.3 ? tx : A.px + d * Math.min(1, dt * 13); var F = flags();
      A.p.forEach(function(p, i){ if(p.go){ p.t += dt; var u = clamp(p.t / p.d, 0, 1); p.x = mix(p.sx, p.tx, ease(u)); p.y = mix(p.sy, p.ty, ease(u)); if(u >= 1) p.go = 0; } if(F[i] !== p.c){ p.was = p.c; p.c = F[i]; p.a = 0; p.hop = F[i] === true ? 0 : 9; } if(p.a < 1) p.a = Math.min(1, p.a + dt / 0.22); if(p.hop < 0.34) p.hop += dt; });
      var v = near(); if(v !== lastV){ lastV = v; words(); } paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function near(){ if(!G.axis) return null; var b = S.st.v, d = 1e18; if(Math.abs(A.px - xOf(b)) < 0.6) return b; G.stops.forEach(function(v){ var q = Math.abs(xOf(v) - A.px); if(q < d){ d = q; b = v; } }); return b; }

    /* ================================================================ painting */
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function width(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.25; }
    function chip(c, t, x, y, col, px, solid, al){ var w = width(c, t, px), h = px * 1.78, x0 = clamp(al === 'left' ? x : al === 'right' ? x - w : x - w / 2, 4, G.W - w - 4); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = solid ? 'rgba(255,255,255,.85)' : col; c.stroke(); c.fillStyle = solid ? '#fff' : col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.625, y + 0.8); return [x0, x0 + w]; }
    function drawBg(){ // a town square: sky, a row of houses, trees, paving
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, b = G.sky, i, x; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = lin(c, 0, b, [[0, '#8EC9EC'], [1, '#E6F4F8']]); c.fillRect(0, 0, W, b + 2); A.b = b;
      var P = ['#F4D9A6', '#EDB48E', '#DCE6C0', '#F3E6D0', '#E8C2B0', '#CFE0E8', '#F0CF8E'], R = ['#B5553A', '#9C4A36', '#7D5A4A', '#C06A45'], u = G.ph ? 0.62 : G.low ? 0.6 : 1; x = -20; i = 0;
      while(x < W + 20){ var w = (62 + rnd(i, 1) * 46) * u, h = Math.min(b * 0.72, (56 + rnd(i, 2) * 34) * u), y = b - h, gable = i % 3 !== 1, j, m; c.fillStyle = P[i % 7]; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(80,50,30,.08)'; c.fillRect(x + w * 0.86, y, w * 0.14, h); c.fillStyle = R[i % 4]; c.beginPath(); if(gable){ c.moveTo(x - 3, y + 1); c.lineTo(x + w / 2, y - 24 * u); c.lineTo(x + w + 3, y + 1); } else { c.moveTo(x - 3, y + 1); c.lineTo(x + 6 * u, y - 13 * u); c.lineTo(x + w - 6 * u, y - 13 * u); c.lineTo(x + w + 3, y + 1); } c.closePath(); c.fill();
        var nw = w > 80 * u ? 3 : 2; for(j = 0; j < nw; j++) for(m = 0; m < 2; m++){ var wx = x + w * (j + 0.5) / nw - 6 * u, wy = y + 9 * u + m * 25 * u; if(wy + 14 * u > b - 4) continue; if(m === 1 && j === 1){ c.fillStyle = '#6A4630'; c.fillRect(wx, wy, 12 * u, b - wy); continue; } c.fillStyle = '#fff'; c.fillRect(wx - 1.5, wy - 1.5, 12 * u + 3, 14 * u + 3); c.fillStyle = '#7FB3CF'; c.fillRect(wx, wy, 12 * u, 14 * u); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(wx, wy, 5 * u, 14 * u); } x += w + (i % 4 === 2 ? 40 * u : 3); if(i % 4 === 2) tree(c, x - 20 * u, b + 2, 60 * u, i); i++; }
      c.fillStyle = lin(c, b, G.axis ? G.ay : H, [[0, '#D9D2C2'], [0.3, '#E9E2D2'], [1, '#DCD2BD']]); c.fillRect(0, b, W, H - b); c.strokeStyle = 'rgba(130,112,84,.2)'; c.lineWidth = 1.2; var bot = G.axis ? G.ay : H, n = 9; for(i = 1; i <= n; i++){ var yy = b + (bot - b) * Math.pow(i / n, 1.6); c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); } for(i = -14; i <= 14; i++){ c.beginPath(); c.moveTo(W / 2 + i * W * 0.045, b); c.lineTo(W / 2 + i * W * 0.125, bot); c.stroke(); } c.fillStyle = 'rgba(90,70,40,.14)'; c.fillRect(0, b, W, 4);
      if(G.axis){ c.fillStyle = lin(c, G.ay, H, [[0, '#FFF9EA'], [1, '#F3E7CB']]); c.fillRect(0, G.ay, W, H - G.ay); c.fillStyle = '#C7A767'; c.fillRect(0, G.ay, W, 3); }
      return v;
    }
    function tree(c, x, y, h, i){ c.fillStyle = '#7A5636'; c.fillRect(x - h * 0.04, y - h * 0.4, h * 0.08, h * 0.4); [[0, -0.7, 0.26, '#4E9150'], [-0.17, -0.55, 0.2, '#438246'], [0.17, -0.56, 0.2, '#5CA25C'], [0.03, -0.86, 0.17, '#6DB36A']].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * h, y + q[1] * h, q[2] * h, 0, 7); c.fillStyle = q[3]; c.fill(); }); }
    function clouds(c){ var t = K.reduced() ? 20 : now0, b = G.sky; c.save(); c.beginPath(); c.rect(0, 0, G.W, b * 0.5); c.clip(); for(var i = 0; i < 4; i++){ var x = ((i * 0.29 * G.W + t * (3 + i)) % (G.W + 160)) - 80, y = b * (0.12 + (i % 2) * 0.16), s = (G.ph ? 0.6 : 0.95) * (0.8 + (i % 3) * 0.2); c.fillStyle = 'rgba(255,255,255,.85)'; [[0, 0, 13], [16, -7, 17], [34, -1, 14], [18, 4, 15]].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, 7); c.fill(); }); } c.restore(); }
    function glass(c, x, y, h, fill, state){ // a glass of water at the chest. The dark mark is this person's own need; water that reaches it is enough
      var w = h * 0.8, top = 0.74, f = state === null ? 0 : Math.min(0.92, clamp(fill, 0, 1.25) * top), side = function(q){ return mix(0.35, 0.5, q) * w; };
      c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x + w / 2, y - h); c.lineTo(x + side(0), y); c.lineTo(x - side(0), y); c.closePath(); c.fillStyle = '#fff'; c.fill(); if(f > 0){ c.beginPath(); c.moveTo(x - side(f), y - h * f); c.lineTo(x + side(f), y - h * f); c.lineTo(x + side(0), y); c.lineTo(x - side(0), y); c.closePath(); c.fillStyle = '#5DB9F0'; c.fill(); }
      c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x - side(0), y); c.lineTo(x + side(0), y); c.lineTo(x + w / 2, y - h); c.lineWidth = Math.max(0.9, h * 0.08); c.strokeStyle = '#22405A'; c.stroke(); if(state === null){ if(h > 8) text(c, '?', x, y - h * 0.48, h * 0.8, '#22405A', 'center', 900); return; } if(h > 9){ c.fillStyle = '#22303A'; c.fillRect(x - side(top) * 0.98, y - h * top - 0.7, side(top) * 1.1, 1.5); }
    }
    function people(c){
      var st = S.st, h = G.h, w = h * 0.4, L = st.k && st.k.ai == null && G.axis ? (st.kind === 'group' ? X.eaters(st.k) : X.needsC(st.k)) : null, v = near(), ord = A.p.map(function(p, i){ return i; }).sort(function(a, b){ return A.p[a].y - A.p[b].y; });
      ord.forEach(function(i){ var p = A.p[i], hop = p.hop < 0.34 ? Math.sin(p.hop / 0.34 * PI) * h * 0.09 : 0, bob = p.go && p.t > 0 ? Math.abs(Math.sin(p.t * 13)) * h * 0.035 : 0, y = p.y - hop - bob; c.fillStyle = 'rgba(40,35,20,.2)'; c.beginPath(); c.ellipse(p.x, p.y, h * 0.13, h * 0.025, 0, 0, 7); c.fill();
        var a = sprite(p.w, p.c === null ? 'q' : p.c ? 'ok' : 'no', h, dpr); if(!a) return; if(p.a < 1 && !p.go){ var o = sprite(p.w, p.was === null ? 'q' : p.was ? 'ok' : 'no', h, dpr); c.drawImage(o, p.x - w / 2, y - h, w, h); c.globalAlpha = p.a; } c.drawImage(a, p.x - w / 2, y - h, w, h); c.globalAlpha = 1;
        if(h > 30){ var f = !L ? 0 : st.kind === 'group' ? L[i].eat / L[i].need : v / L[i]; glass(c, p.x + h * 0.085, y - h * 0.6, h * 0.19, f, p.c); } });
    }
    function flags2(c, L, px){ // the standards under the ruler: [text, amount, color]. Two that would touch step aside, their stems stay where they belong
      var P = L.map(function(f){ return { t: f[0], x: xOf(f[1]), col: f[2], w: width(c, f[0], px) }; }).sort(function(a, b){ return a.x - b.x; }), i, n; P.forEach(function(p){ p.cx = clamp(p.x, p.w / 2 + 4, G.W - p.w / 2 - 4); });
      for(n = 0; n < 12; n++) for(i = 1; i < P.length; i++){ var o = P[i - 1].cx + P[i - 1].w / 2 + 5 - (P[i].cx - P[i].w / 2); if(o > 0){ var room = G.W - 4 - P[i].w / 2 - P[i].cx, b = Math.min(o / 2, room); P[i].cx += b; P[i - 1].cx = Math.max(P[i - 1].w / 2 + 4, P[i - 1].cx - (o - b)); } }
      P.forEach(function(p){ c.fillStyle = p.col; c.fillRect(p.x - 1.25, G.ay - 7, 2.5, 13); c.lineWidth = 2.5; c.strokeStyle = p.col; c.beginPath(); c.moveTo(p.x, G.ay + (G.low ? 24 : 27)); c.lineTo(p.x, G.fy - px * 1.3); c.lineTo(clamp(p.x, p.cx - p.w / 2 + 8, p.cx + p.w / 2 - 8), G.fy); c.stroke(); }); P.forEach(function(p){ chip(c, p.t, p.cx, G.fy, p.col, px); });
    }
    function ruler(c){
      var st = S.st, k = st.k, q = S.q, y = G.ay, px = G.ph ? 12 : 13.5, bare = q && q.p.type === 'rda' && !q.done, fx = G.ph ? 12.5 : G.low ? 13 : 15, i;
      if(!bare){ var span = st.kind === 'group' ? k.span : [k.lo, k.hi], pxw = Math.abs(xOf(span[1]) - xOf(span[0])), raw = (span[1] - span[0]) / (pxw / (G.ph ? 44 : 66)), m = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), stp = [1, 2, 5, 10].map(function(f){ return f * m; }).filter(function(f){ return f >= raw - 1e-9; })[0] || 10 * m; for(i = Math.ceil(span[0] / stp - 1e-9); i * stp <= span[1] + 1e-9; i++){ var x = xOf(i * stp); c.fillStyle = '#8A744A'; c.fillRect(x - 1, y + 3, 2, 6); text(c, X.num(i * stp), x, y + 17, px, '#5B4A28', 'center', 800); } }
      if(st.kind === 'one' && !k.plain && k.ai == null){ text(c, '0', G.x0, y + 17, px, '#5B4A28', 'center', 800); brk(c, mix(G.x0, xOf(k.lo), 0.55), y); } if(k.ul && st.kind === 'one') brk(c, mix(xOf(k.hi), xOf(k.ul), 0.4), y);
      if(k.ai != null){ flags2(c, [['AI ' + X.num(k.ai), k.ai, '#5B3A91']], fx); return; }
      var open = q && !q.done, F = [], hide = open && q.p.type === 'make' && q.p.tab === 'group'; if(!hide && !(open && q.p.type === 'rda' && q.p.ask === 'ear')) F.push(['EAR ' + X.num(k.ear), k.ear, LINE]); if(!open || q.p.type === 'person' || q.p.type === 'rda' && q.p.ask === 'ear') F.push(['RDA ' + X.num(k.rda), k.rda, '#5B3A91']); if(k.ul && st.kind === 'one') F.push(['UL ' + X.num(k.ul), k.ul, UL]); flags2(c, F, fx);
    }
    function brk(c, x, y){ c.fillStyle = '#FFF9EA'; c.fillRect(x - 5, y - 2, 10, 8); c.strokeStyle = '#8A744A'; c.lineWidth = 2; [-4, 3].forEach(function(d){ c.beginPath(); c.moveTo(x + d - 2, y + 9); c.lineTo(x + d + 3, y - 5); c.stroke(); }); }
    function vline(c, x, y0, y1, col, w, dash){ c.setLineDash(dash || []); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
    function paint(){
      if(!G) return; var c = cx, st = S.st, k = st.k, q = S.q; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); clouds(c); if(!A.p.length || !A.p[0].w) return;
      var lineOn = G.axis && !(q && q.p.type === 'rda' && !q.done), ai = G.axis && k.ai != null /* nobody stands in any order there, so no line runs through them */, y0 = G.head - 8, px = G.ph ? 13.5 : G.low ? 14 : 17;
      if(G.axis && k.ul && st.kind === 'one'){ var xu = xOf(k.ul), hg = c.createLinearGradient(xu, 0, G.W, 0); hg.addColorStop(0, 'rgba(180,30,70,.10)'); hg.addColorStop(1, 'rgba(180,30,70,.34)'); c.fillStyle = hg; c.fillRect(xu, G.sky, G.W - xu, G.ay - G.sky); if(!G.ph && !(A.px > xu - 60 && A.px < G.W - 8)){ text(c, 'risk of', (xu + G.W) / 2, G.sky + 30, 13, UL, 'center', 900, 'rgba(255,250,240,.8)'); text(c, 'harm grows', (xu + G.W) / 2, G.sky + 47, 13, UL, 'center', 900, 'rgba(255,250,240,.8)'); } }
      if(lineOn && !ai){ c.fillStyle = st.kind === 'group' ? 'rgba(30,58,95,.2)' : 'rgba(23,162,181,.16)'; c.fillRect(0, Math.max(y0, G.sky), A.px, G.ay - Math.max(y0, G.sky)); }
      if(lineOn && !ai){ vline(c, A.px, y0, G.ay, 'rgba(255,255,255,.75)', 7); } people(c);
      if(lineOn){ if(!ai) vline(c, A.px, y0, G.ay, st.kind === 'group' ? LINE : OK, 3.2); var t = X.amt(k, near()), full = st.kind === 'group' ? 'line at ' + t : (G.ph ? t + ' each' : t + ' for everyone'); if(q && q.p.type === 'person') full = t; chip(c, full, A.px, G.tag, st.kind === 'group' ? LINE : OK, px, true); }
      if(G.axis) ruler(c); counts(c);
      if(q && q.p.type === 'which' && q.done && G.axis || q && q.p.type === 'mend' && q.done && G.axis) chip(c, 'Example: ' + k.name + ', ' + k.who, 8, 20, INK, G.ph ? 12.5 : 14, false, 'left');
    }
    function counts(c){ // how many: at the top right, or under the menu on a phone
      var st = S.st, q = S.q; if(!G.axis || S.st.k.ai != null || hidden()) return; var ok = A.p.filter(function(p){ return p.c === true; }).length, px = G.ph ? 13.5 : G.low ? 13.5 : 16.5, y = q ? 20 : G.ph ? 30 : 30, L;
      if(st.kind === 'group'){ var b = X.tally(st.k, near()).below; L = [[N - ok + ' truly short', NO], [b + ' below the line', LINE]]; } else L = [[N - ok + ' short', NO], [ok + ' have enough', OK]];
      if(G.ph){ var yy = q ? 18 : 18; L.forEach(function(t, i){ chip(c, t[0], G.W - 6, yy + i * 27, t[1], 12.5, false, 'right'); }); return; } var x = G.W - 10; L.forEach(function(t){ x = chip(c, t[0], x, y, t[1], px, false, 'right')[0] - 7; });
    }

    /* ---- words */
    function plain(t){ return t.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); }
    function words(){
      var st = S.st, q = S.q, k = st.k; if(q){ cv.setAttribute('aria-label', !G || !G.axis || !k ? 'A hundred people on a square. Nobody’s need is known.' : 'A hundred people in order of their ' + (st.kind === 'group' ? 'usual intake' : 'need') + (q.p.type === 'rda' ? '.' : ', and a line at ' + X.amt(k, st.v) + '.') + (hidden() ? ' Who has enough is not shown yet.' : '')); return; }
      var v = near(), t = st.kind === 'one' ? X.oneSays(k, v) : X.groupSays(k, v); cause.say(t); cv.setAttribute('aria-label', 'A hundred people on a square in order of their ' + (st.kind === 'group' ? 'usual intake' : k.ai != null ? 'place, because their needs are unknown' : 'need') + '. ' + plain(t)); if(settled()) say(plain(t)); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(){ return kV && kV.el.querySelector('.tk2-knob'); }
    function at(n){ if(!n) return [40, 40]; var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), f = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / f, (r.top - z.top) / f + 2]; }
    var cue = K.cue(layer, { key: 'ntr-rq', text: 'Drag the amount', side: 'above', at: function(){ return at(knobEl()); } }), cue2 = null;
    var tour = K.tour({ key: 'ntr-rq', label: 'Show me how', steps: [
      { id: 'amount', text: 'Give everyone more or less. A shirt turns teal when the amount reaches that person’s own need.', target: function(){ return S.st.kind === 'one' ? knobEl() : tabs.el.querySelector('[data-v="one"]'); } },
      { id: 'set', text: 'Try iron: a few people need far more than the rest.', target: function(){ return bar; } },
      { id: 'line', text: 'A real group: people now stand by what they eat. Move the line from the RDA to the EAR and compare the two counts.', target: function(){ return S.st.kind === 'group' ? knobEl() : tabs.el.querySelector('[data-v="group"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q && tab !== 'one'){ tabs.value('one'); tab = 'one'; head.purpose(WHY.one); show(EX.one); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); var k = S.st.k; if(k.ai == null && EX[v].k !== k) EX[v] = v === 'one' ? one(k) : group(k); show(EX[v], true); head.purpose(WHY[v]); if(tour.active()) tour.place(); T.event('nutrition-tool-mode', { tool: SLUG, mode: v }); }
    function show(st, walk){ S.st = st; var had = !!G && A.p.length && walk; G = null; layout(true); if(!G) return; A.p.forEach(function(p){ if(!had) return; }); reset(!had); lastV = null; words(); paint(); run(); }
    var ref = el('div', 'rq-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var st = S.st, k = st.k, o = ''; if(!S.q && k && k.ai == null){ var R = [['EAR', X.amt(k, k.ear), X.covered(k, k.ear) + ' of 100'], ['RDA', X.amt(k, k.rda), X.covered(k, k.rda) + ' of 100'], ['UL', X.amt(k, k.ul), 'all, long before']]; o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">' + esc(k.tab) + '</h3>' + T.dataTable(['Standard', 'Amount a day', 'Has enough if everyone gets it'], R, k.invented ? 'Invented numbers' : 'Healthy adults of 19 to 30'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Need (requirement):</b> the smallest steady amount that keeps one person healthy.</p><p><b>EAR:</b> the need in the middle. It covers half of the group.</p><p><b>RDA:</b> two standard deviations above the EAR, then rounded. It covers 97 to 98%. A goal for one person, never a line for counting a group.</p><p><b>AI:</b> used when needs are not known well enough for an EAR.</p><p><b>UL:</b> the highest usual amount that is likely to be safe for almost everyone. How fast the risk grows above it is not known, so the picture gives no numbers there.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>In real life nobody can see a person’s need. It takes weeks in a lab, so you cannot tell which shirt you would wear. The hundred people stand for the percentiles of a bell-shaped curve with a spread of 10% of the EAR (20% for the invented nutrient). The published RDA for vitamin C in women is rounded up from 72 to 75 mg, so it covers one person more. The ruler is squeezed at both ends.</p><p><b>A real group:</b> the intakes are invented. Counting below the EAR works when intakes differ more than needs do, when people who need more do not also eat more, when needs form an even curve, and when the shortage is neither very rare nor nearly universal. Iron in women who menstruate breaks the third rule, and the counts drift apart. Intakes are usual intakes, not one day.</p>' +
        '<h3 class="ls-title-l">Sources</h3><p>EAR, RDA, AI and UL: National Academies, DRI summary tables (2019). Needs for iron: Institute of Medicine 2001, table I-4, women who menstruate and take no birth control pills. The two or three highest and lowest needs are drawn on beyond the table. Counting below the EAR: Institute of Medicine, <i>Dietary Reference Intakes: Applications in Dietary Assessment</i> (2000), chapter 4.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'rq-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function crowd(k){ return { kind: 'crowd', k: k || { who: 'all' }, v: 0 }; }
    function sceneOf(p, done){ // the picture of a problem, before and after the answer
      var k = p.k; if(p.type === 'rda') return { kind: 'one', k: k, v: p.key }; if(p.type === 'share' || p.type === 'person') return { kind: 'one', k: k, v: p.v }; if(p.type === 'make') return p.tab === 'one' ? { kind: 'one', k: k, v: done ? p.key : k.lo } : { kind: 'group', k: k, v: done ? p.key : k.span[0] };
      if(p.type === 'group') return done ? { kind: 'group', k: k, v: k.ear } : crowd(k); if(!done) return crowd();
      var id = p.type === 'which' ? p.answer : { rda: 'ear', mean: 'ear', one: 'half', 'double': 'rda', ai: 'ai', day: '', noul: '' }[p.id], C = set('cw'); if(id === 'ear') return { kind: 'group', k: C, v: C.ear }; if(id === 'rda') return { kind: 'one', k: C, v: C.rda }; if(id === 'half') return { kind: 'one', k: C, v: 67 }; if(id === 'ul') return { kind: 'one', k: C, v: C.ul }; if(id === 'ai') return { kind: 'one', k: set('ai'), v: 25 }; return crowd();
    }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false; q.moved = false;
      if(!q.st) q.st = sceneOf(p, false);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'rq-form'), msg = el('div', 'rq-msg'), sol = el('ol', 'rq-sol'), act = el('div', 'rq-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ num = el('label', 'rq-num', '<span class="rq-l">' + p.lab + '</span><span class="rq-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'rq-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'rq-op', '<input type="radio" name="rq-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri rq-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ q.moved = true; msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(make) return q.moved ? S.st.v : null; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; change(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === '%' || p.unit === 'people' ? 0 : 2); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? X.amt(p.k, p.key) + (p.tab === 'one' ? ' a day' : ', the EAR') : inp ? X.num(p.key, p.unit === '%' ? 0 : 2) + (p.unit === '%' ? '%' : ' ' + p.unit) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'rq-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('nutrition-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.st = sceneOf(p, true); q.place(); var px = A.px, same = q.st.kind === S.st.kind; show(q.st, !same); if(same && make && !K.reduced()) A.px = px; /* the picture now shows the answer: people take their places and their colors */ seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); cue.show(); }
      refHtml(); if(user) T.event('nutrition-tool-mode', { tool: SLUG, mode: m });
    }

    waiting.push(function(){ if(G){ SP = {}; paint(); } });
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'rq-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.one); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ if(!A.p.length || !A.p[0].w) show(S.st); else layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__rq = { S: S, A: A, G: function(){ return G; }, x: xOf, busy: function(){ return !settled(); }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
