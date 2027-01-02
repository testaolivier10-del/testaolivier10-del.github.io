/* Mobility Ladder Lab (sociology/tools/mobility-ladder-lab.html): docs/tools-v2-mobility-ladder-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: doing better than your parents and moving up the line are two different things.
   Tab 1: a hillside of five landings. How high a landing lies is its income (drawn to scale), how far along it lies is its place in line.
   The parents stand on a tower as high as their own income, and a gold line runs from their feet across the hill: a landing above the
   line pays more than the parents had. A hundred children walk from the landing they were born on; the whole ground can rise or sink.
   Tab 2: a low ground of manual jobs and a hill of office jobs, each as wide as its number of jobs, and the same hundred families.

   Every number on the picture is worked out from D (what is drawn), also in the middle of a change. Model: SgyMath.mobilityLadderLab.
   US moves are sourced, all incomes are invented. People: the drawn cast (assets/course/people/, scripts/people/drawn), shirts recolored
   here as in job-chairs-lab.js; who is born where is chance. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.SgyTools, M = window.SgyMath, K = window.LevlKit2, X = M && M.mobilityLadderLab, CAST = window.LevlCast;
  if(!T || !X || !CAST) return;
  var SLUG = 'mobility-ladder-lab', esc = T.esc, PI = Math.PI, BASE = ((document.querySelector('script[src*="people/cast.js"]') || {}).src || '').replace(/[^\/]*$/, '');
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A33', ABS = '#8A5A00', GOLD = '#F0B429', REL = '#2A4B9B', STR = '#2C7A4B', EXC = '#7A4596', GRAY = '#56626C'; // money (gold), place in line (blue), new jobs (green), trades (violet)
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function hex(a, b, t){ var o = '#', i; for(i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }

  /* ================================================================ the people: 24 looks */
  var WHO = ['adult', 'female2', 'adult3', 'female', 'adult2', 'adultold'], ORDER = [[0, 1, 2, 3, 4, 5], [3, 4, 5, 1, 0, 2], [1, 5, 3, 0, 2, 4], [5, 1, 0, 3, 4, 2]]; // every six in line hold all six looks
  var SHIRT = { adult: [217, 0.5, 26, 0.7], female2: [44, 0.5, 13, 0.62], female: [338, 0.3, 24, 0.5], adult2: [157, 0.25, 32, 0.3], adultold: [212, 0.2, 26, 0.36], adult3: [46, 0, 40, 0.16] }; // hue of the shirt, least saturation, width, its usual saturation
  var DYE = [null, ['#C8553D', '#4C7A3D', '#7A5AA8'], ['#2E7D8C', '#B5487A', '#C7962B'], ['#6B7A89', '#3E6FB0', '#A0522D']];
  var IMG = {}, SP = {}, waiting = [];
  function load(){ WHO.forEach(function(w){ if(IMG[w]) return; var i = new Image(); IMG[w] = i; i.onload = function(){ i.ok = true; waiting.forEach(function(f){ f(); }); }; i.src = BASE + 'cast-' + w + '.webp'; }); }
  function lookOf(id){ var b = Math.floor(id / 6), w = WHO[ORDER[b][id % 6]]; return { w: w, dye: b ? DYE[b][(id + b) % 3] : null }; }
  function frame(id, pose){ // one person in one pose, their shirt dyed: a canvas at the strip's own size
    var L = lookOf(id), C = CAST[L.w], P = C.p; if(!P[pose]) pose = pose === 'write' ? 'book' : pose === 'cross' || pose === 'phone' ? 'stand' : 'sit'; if(!P[pose]) pose = 'sit';
    var key = L.w + pose + L.dye; if(SP[key]) return SP[key]; if(!IMG[L.w] || !IMG[L.w].ok) return null;
    var v = document.createElement('canvas'), c = v.getContext('2d', { willReadFrequently: true }); v.width = C.w; v.height = C.h; c.drawImage(IMG[L.w], P[pose][0] * C.w, 0, C.w, C.h, 0, 0, C.w, C.h);
    if(L.dye){ try{ dye(c, C, P[pose], SHIRT[L.w], L.dye); }catch(e){} }
    return (SP[key] = { cv: v, C: C, P: P[pose], pose: pose });
  }
  function dye(c, C, P, S, col){
    var im = c.getImageData(0, 0, C.w, C.h), d = im.data, t = [1, 3, 5].map(function(k){ return parseInt(col.substr(k, 2), 16); }), foot = C.h * (1 - 0.12 / C.H), y1 = foot - (P[5] - (P[5] > 0.45 ? 0.112 : 0.058)) / C.s * C.h, y0 = foot - (P[4] + 0.035) / C.s * C.h, x, y, i, r, g, b, mx, mn, s, h;
    var sit = P[5] < 0.45; for(y = Math.max(0, Math.floor(y0)); y < Math.min(C.h, y1); y++) for(x = 0; x < C.w; x++){
      i = (y * C.w + x) * 4; if(d[i + 3] < 8) continue; r = d[i]; g = d[i + 1]; b = d[i + 2]; mx = Math.max(r, g, b); mn = Math.min(r, g, b); if(mx < 26) continue; s = (mx - mn) / mx;
      h = mx === mn ? S[0] : mx === r ? 60 * (((g - b) / (mx - mn)) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4); if(h < 0) h += 360; var dh = Math.abs(h - S[0]); if(dh > 180) dh = 360 - dh;
      if(S[1] === 0 ? s > 0.3 || mx < 60 || dh > S[2] && s > 0.12 : s < S[1] || dh > S[2]) continue; if(S[3] === 0.36 && mx < 118) continue; if(sit && y > y1 - 40 && S[0] > 200 && S[0] < 225 && s < 0.55 && S[1] > 0.4) continue;
      var k = S[1] === 0 ? mx / 215 : mx / (S[3] > 0.6 ? 200 : 190); d[i] = clamp(t[0] * k, 0, 255); d[i + 1] = clamp(t[1] * k, 0, 255); d[i + 2] = clamp(t[2] * k, 0, 255);
    }
    c.putImageData(im, 0, 0);
  }
  /* feet at (x, y), h: standing height. o: flip, walk (phase in turns, legs lift in turn), alpha */
  function person(c, id, pose, x, y, h, o){
    var F = frame(id, pose); if(!F) return; o = o || {}; var C = F.C, H = h * C.s, w = H * C.w / C.h, ax = w * C.x, top = H * (1 - 0.12 / C.H), hip = F.P[5] * h, sit = F.P[5] < 0.45;
    c.save(); c.translate(x, y); if(o.alpha != null) c.globalAlpha *= o.alpha; if(!o.noShade){ c.fillStyle = 'rgba(14,30,24,.2)'; c.beginPath(); c.ellipse(sit ? h * 0.1 : 0, -h * 0.004, h * (sit ? 0.2 : 0.14), h * 0.02, 0, 0, 7); c.fill(); } if(o.flip) c.scale(-1, 1);
    if(o.walk != null){
      var ph = o.walk * 2 * PI, bob = Math.abs(Math.sin(ph)) * h * 0.022, cut = (top - hip) / H * C.h, legH = C.h - cut, mid = C.w * C.x, sl = [Math.max(0, Math.sin(ph)), Math.max(0, -Math.sin(ph))];
      [0, 1].forEach(function(k){ var sx = k ? mid : 0, sw = k ? C.w - mid : mid, z = 1 - sl[k] * 0.17; c.save(); c.translate(0, -hip - bob); c.rotate((k ? 1 : -1) * 0.02 + (sl[k] - sl[1 - k]) * 0.05); c.drawImage(F.cv, sx, cut, sw, legH, (k ? 0 : -ax), -1, sw / C.w * w, legH / C.h * H * z); c.restore(); });
      c.save(); c.translate(0, -hip - bob); c.rotate(Math.sin(ph) * 0.018); c.drawImage(F.cv, 0, 0, C.w, cut + 2, -ax, -(top - hip), w, (cut + 2) / C.h * H); c.restore();
    } else { c.drawImage(F.cv, -ax, -top, w, H); }
    c.restore();
  }

  function tree(c, x, y, h){ c.fillStyle = 'rgba(30,50,40,.16)'; c.beginPath(); c.ellipse(x, y, h * 0.24, h * 0.035, 0, 0, 7); c.fill(); c.fillStyle = '#6F5138'; c.fillRect(x - h * 0.03, y - h * 0.42, h * 0.06, h * 0.42); [[0, -0.7, 0.25, '#4F8A52'], [-0.15, -0.55, 0.19, '#437A48'], [0.15, -0.54, 0.2, '#5B9A5B'], [0.03, -0.84, 0.17, '#6BAA68']].forEach(function(b){ c.fillStyle = b[3]; c.beginPath(); c.arc(x + b[0] * h, y + b[1] * h, b[2] * h, 0, 7); c.fill(); }); }
  function hat(c, id, x, y, h, office, walk){ // what the parents' job was: an orange helmet or a blue cap
    var F = frame(id, 'stand'); if(!F) return; var q = F.P[3], r = h * 0.083, bob = walk == null ? 0 : Math.abs(Math.sin(walk * 2 * PI)) * h * 0.022, hx = x + q[0] * h, hy = y - q[1] * h - r * 0.42 - bob;
    c.fillStyle = office ? '#2F5FB3' : '#F08A24'; c.beginPath(); c.arc(hx, hy, r * 1.02, PI, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(20,20,30,.45)'; c.lineWidth = Math.max(0.6, h * 0.008); c.stroke();
    c.fillStyle = office ? '#1F4386' : '#C96A10'; rr(c, office ? hx - r * 0.2 : hx - r * 1.35, hy - r * 0.14, office ? r * 1.75 : r * 2.7, r * 0.3, r * 0.14); c.fill();
  }

  /* ================================================================ the buildings: a home for each landing, a workshop, an office house. Feet at (x, y) */
  function win(c, x, y, w, h, lit){ c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = lit ? '#FFE08A' : '#A9D3E8'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x + w / 2 - 0.6, y, 1.2, h); }
  function home(c, k, x, y, h){ // k 0 to 4: the more income, the larger the home
    var w, i, u = h / 100; c.save(); c.translate(x, y); c.fillStyle = 'rgba(20,40,30,.16)'; c.beginPath(); c.ellipse(0, 0, [34, 40, 50, 62, 78][k] * u, 5 * u, 0, 0, 7); c.fill();
    function roof(w, y0, hh, col){ c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2 - 5 * u, y0); c.lineTo(-w * 0.18, y0 - hh); c.lineTo(w * 0.18, y0 - hh); c.lineTo(w / 2 + 5 * u, y0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(-w * 0.18, y0 - hh, w * 0.36, 2 * u); }
    function wall(w, y0, col){ c.fillStyle = lg(c, -w / 2, 0, w / 2, 0, [col[0], col[1]]); c.fillRect(-w / 2, y0, w, -y0); }
    function door(x, w, hh, col){ c.fillStyle = col; rr(c, x - w / 2, -hh, w, hh, 2 * u); c.fill(); c.fillStyle = '#FCE7B0'; c.beginPath(); c.arc(x + w * 0.28, -hh * 0.46, 1.2 * u, 0, 7); c.fill(); }
    if(k === 0){ w = 50 * u; wall(w, -34 * u, ['#D9C3A0', '#BFA57E']); roof(w, -34 * u, 20 * u, '#8B5A44'); door(-9 * u, 11 * u, 24 * u, '#5B6B4F'); win(c, 6 * u, -25 * u, 12 * u, 11 * u); }
    if(k === 1){ w = 60 * u; c.fillStyle = '#7C5240'; c.fillRect(14 * u, -74 * u, 8 * u, 20 * u); wall(w, -44 * u, ['#E8D7BE', '#CDB694']); roof(w, -44 * u, 24 * u, '#9B4F3C'); door(-14 * u, 12 * u, 26 * u, '#3F6C7A'); win(c, 2 * u, -33 * u, 14 * u, 13 * u); }
    if(k === 2){ w = 72 * u; c.fillStyle = '#7C5240'; c.fillRect(18 * u, -92 * u, 9 * u, 22 * u); wall(w, -60 * u, ['#C9705A', '#A95541']); roof(w, -60 * u, 25 * u, '#5A4A4E'); door(-1 * u, 13 * u, 27 * u, '#2E4A3C'); [[-28, -52], [15, -52], [-28, -26], [15, -26]].forEach(function(q){ win(c, q[0] * u, q[1] * u, 13 * u, 13 * u); }); }
    if(k === 3){ w = 96 * u; c.fillStyle = '#8A8178'; c.fillRect(24 * u, -104 * u, 10 * u, 24 * u); wall(w, -68 * u, ['#F1EADC', '#D5CBB8']); roof(w, -68 * u, 28 * u, '#4F6272'); c.fillStyle = '#F8F4EA'; c.beginPath(); c.moveTo(-20 * u, -66 * u); c.lineTo(0, -84 * u); c.lineTo(20 * u, -66 * u); c.closePath(); c.fill(); door(0, 15 * u, 30 * u, '#7A2F2A'); [[-40, -58], [-22, -58], [10, -58], [28, -58], [-40, -28], [-24, -28], [14, -28], [28, -28]].forEach(function(q){ win(c, q[0] * u, q[1] * u, 12 * u, 15 * u); }); }
    if(k === 4){ w = 132 * u; wall(w, -76 * u, ['#FBF6EA', '#DDD3BD']); roof(w, -76 * u, 26 * u, '#3F4E63'); [-58, -40, -22, 12, 30, 48].forEach(function(q){ win(c, q * u, -66 * u, 11 * u, 17 * u); win(c, q * u, -34 * u, 11 * u, 20 * u); }); c.fillStyle = '#FFFDF6'; c.beginPath(); c.moveTo(-24 * u, -74 * u); c.lineTo(0, -98 * u); c.lineTo(24 * u, -74 * u); c.closePath(); c.fill(); c.fillStyle = 'rgba(60,50,30,.16)'; c.fillRect(-24 * u, -75 * u, 48 * u, 2.5 * u); door(0, 17 * u, 36 * u, '#5A2B2B'); [-19, -11, 9, 17].forEach(function(q){ c.fillStyle = '#FFFEFA'; c.fillRect((q - 1.5) * u, -72 * u, 4 * u, 72 * u); c.fillStyle = 'rgba(80,70,50,.2)'; c.fillRect((q + 1.6) * u, -72 * u, 0.9 * u, 72 * u); }); }
    c.restore();
  }
  function shop(c, x, y, w, h, i){ // a workshop with a saw roof
    var k = 2, q; c.fillStyle = lg(c, x, 0, x + w, 0, ['#B4674C', '#96503A']); c.fillRect(x, y - h * 0.62, w, h * 0.62); c.fillStyle = '#6E4A3C'; for(q = 0; q < k; q++){ c.beginPath(); c.moveTo(x + q * w / k, y - h * 0.61); c.lineTo(x + q * w / k, y - h * 0.86); c.lineTo(x + (q + 1) * w / k, y - h * 0.61); c.closePath(); c.fill(); c.fillStyle = '#A9D3E8'; c.fillRect(x + q * w / k + 1, y - h * 0.8, w * 0.05, h * 0.17); c.fillStyle = '#6E4A3C'; }
    c.fillStyle = 'rgba(255,235,220,.18)'; for(q = 0; q < 5; q++) c.fillRect(x, y - h * (0.1 + q * 0.11), w, 1); c.fillStyle = '#43535E'; rr(c, x + w * 0.36, y - h * 0.4, w * 0.3, h * 0.4, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; for(q = 1; q < 5; q++) c.fillRect(x + w * 0.36, y - h * 0.4 + q * h * 0.075, w * 0.3, 1.2); win(c, x + w * 0.1, y - h * 0.45, w * 0.16, h * 0.15, true); win(c, x + w * 0.74, y - h * 0.45, w * 0.16, h * 0.15, true); if(i % 2 === 0){ c.fillStyle = '#8A4E3A'; c.fillRect(x + w * 0.76, y - h * 1.12, w * 0.12, h * 0.5); c.fillStyle = '#5F3527'; c.fillRect(x + w * 0.74, y - h * 1.14, w * 0.16, h * 0.05); }
  }
  function office(c, x, y, w, h, i){ // an office house of glass
    var f = [0.92, 1.12, 0.8, 1.02][i % 4], H = h * f, r, q, n = 3, m = Math.max(3, Math.round(H / (w / n) / 0.8)); c.fillStyle = lg(c, x, 0, x + w, 0, ['#DDE7EE', '#AFC2D0']); c.fillRect(x + w * 0.06, y - H, w * 0.88, H); c.fillStyle = '#7F95A5'; c.fillRect(x + w * 0.02, y - H - 3, w * 0.96, 5);
    for(r = 0; r < m; r++) for(q = 0; q < n; q++){ c.fillStyle = rnd(r * 7 + q, i) < 0.42 ? '#FFE6A0' : ['#7FB2D0', '#92C2DB', '#6BA2C4'][(r + q) % 3]; c.fillRect(x + w * (0.12 + q * 0.27), y - H + 7 + r * (H - 10) / m, w * 0.21, (H - 10) / m * 0.66); } c.fillStyle = '#2B4152'; rr(c, x + w * 0.38, y - h * 0.16, w * 0.24, h * 0.16, 2); c.fill();
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    load();
    var TABS = [{ value: 'stairs', label: 'Two kinds of climbing', short: 'Two climbs' }, { value: 'jobs', label: 'New kinds of jobs', short: 'New jobs' }], N = 100;
    var TOWNS = [{ id: 'none', chip: 'Nothing changes yet', J: 40, E: 0 }, { id: 'firm', chip: 'An insurance firm arrives', J: 65, E: 10 }, { id: 'trade', chip: 'People only trade places', J: 40, E: 15 }, { id: 'close', chip: 'The offices close', J: 25, E: 5 }];
    function byId(L, id){ return L.filter(function(q){ return q.id === id; })[0]; }
    var EX = { tab: 'stairs', stairs: { kind: 'stairs', c: X.PLACES[0], m: X.US, inc: X.INC, s: 0, g: 0, top: false, out: true, cells: true }, jobs: { kind: 'jobs', P: X.P0, J: 40, E: 0, out: true } };
    var S = { mode: 'explore', q: null, v: EX.stairs }, G = null, dpr = 1, font = 'sans-serif', bg = null, ART = {}, now0 = 0, raf = 0, last = 0, seen = true, FADE = null, spoke = true, kids = [];
    var D = { g: 0, top: 0, par: X.INC[0], J: 40, back: 1 }; // growth, who gets it, the parents' income, office jobs: as drawn now. back: the children gather at their start
    for(var i0 = 0; i0 < N; i0++) kids.push({ id: i0, x: 0, dy: 0, tx: 0, ty: 0, fx: 0, fy: 0, k: 1, d: 1, w: 0, at: 0, ph: 0 });

    /* ---- the stage */
    var WHY = { stairs: 'See why earning more is not the same as moving up the line', jobs: 'See when many move up and nobody has to move down' };
    var stage = el('div', 'ml-stage'), head = K.head({ purpose: WHY.stairs, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Two ways to look', value: 'stairs', items: TABS, big: true, onChange: function(v){ goTab(v); T.event('sociology-tool-use', { tool: SLUG, what: 'tab-' + v }); } });
    var scene = el('div', 'ml-scene', '<svg class="ml-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ml-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'ml-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'ml-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'ml-bar'), sel = el('select', 'ml-sel'), seg = el('div', 'ml-seg', '<button type="button" data-k="0">Shared alike</button><button type="button" data-k="1">All to the top</button>'), stp = el('div', 'ml-st', '<span>Traded places</span><button type="button" aria-label="Fewer traded places">−</button><output aria-label="Traded places"></output><button type="button" aria-label="More traded places">+</button>');
    seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Who gets the growth'); [sel, seg, stp].forEach(function(x){ bar.appendChild(x); }); layer.el.appendChild(bar);
    sel.addEventListener('change', function(){
      first(); var v = S.v; if(v.kind === 'stairs'){ v.c = byId(X.PLACES, sel.value); v.m = v.c.m; v.g = v.c.g; v.top = false; gather(); } else { var t = byId(TOWNS, sel.value); if(!t) return; v.J = t.J; v.E = t.E; if(v.J === D.J || t.id === 'trade') gather(); }
      change(); T.event('sociology-tool-use', { tool: SLUG, what: 'preset-' + sel.value });
    });
    seg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; first(); var t = b.getAttribute('data-k') === '1'; if(S.v.top === t) return; S.v.top = t; change(); T.event('sociology-tool-use', { tool: SLUG, what: t ? 'growth-top' : 'growth-alike' }); });
    stp.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; first(); var v = S.v; v.E = clamp(v.E + (b === stp.lastElementChild ? 5 : -5), 0, X.EMAX); own(); change(); });
    function own(){ if(S.v.kind === 'jobs' && !S.q) sel.value = 'own'; }
    var kG = K.drag(layer, { key: 'sgy-ml-growth', label: 'Everyone’s income', min: X.LO, max: X.HI, step: X.STEP, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.gr(v); }, onInput: function(v){ first(); S.v.g = v; if(S.q && S.q.touched) S.q.touched(); tour.did('g'); change(); } }); kG.el.classList.add('is-growth');
    var kJ = K.handle(layer, { key: 'sgy-ml-jobs', label: 'Office jobs', min: X.JLO, max: X.JHI, step: 5, value: 40, chip: false, at: function(v){ return G && G.j ? [edge(v), G.j.knob] : [0, 0]; }, pick: function(x){ return clamp(Math.round((G.x1 - x) / G.L * 20) * 5, X.JLO, X.JHI); }, dir: function(){ return 0; }, keys: function(v, k){ return k === 'ArrowLeft' || k === 'ArrowUp' ? Math.min(X.JHI, v + 5) : k === 'ArrowRight' || k === 'ArrowDown' ? Math.max(X.JLO, v - 5) : k === 'Home' ? X.JLO : k === 'End' ? X.JHI : null; }, valuetext: function(v){ return v + ' office jobs for 100 children'; }, onInput: function(v){ if(S.v.kind !== 'jobs') return; first(); S.v.J = v; own(); tour.did('J'); change(); } }); kJ.el.classList.add('is-jobs');
    var cells = el('div', 'ml-cells'), cell = X.FIFTH.map(function(f, i){ var b = el('button', 'ml-cell', '<b></b><span class="ml-i"></span><span class="ml-m"></span>'); b.type = 'button'; b.addEventListener('click', function(){ if(S.q) return; first(); tour.did('start'); S.v.s = i; gather(); change(); T.event('sociology-tool-use', { tool: SLUG, what: 'start-' + (i + 1) }); }); cells.appendChild(b); return b; });
    cells.setAttribute('role', 'group'); cells.setAttribute('aria-label', 'The landing where the children start'); layer.el.appendChild(cells);
    function first(){ cue.hide(true); }
    function sync(){
      var v = S.v, ex = !S.q, st = v.kind === 'stairs', mk = !ex && S.q.p.type === 'make' && !S.q.done; bar.hidden = !ex; sel.hidden = !ex; seg.hidden = !st; seg.style.visibility = st && v.g > 0 ? '' : 'hidden'; stp.hidden = st; kG.hide(!(ex && st || mk)); kJ.hide(!ex || st); cells.hidden = !v.cells; if(ex && st || mk) kG.value(v.g);
      if(ex){ var L = st ? X.PLACES : TOWNS; if(sel.getAttribute('data-k') !== v.kind){ sel.setAttribute('data-k', v.kind); sel.setAttribute('aria-label', st ? 'A country' : 'A town'); sel.innerHTML = L.map(function(q){ return '<option value="' + q.id + '">' + q.chip + '</option>'; }).join('') + (st ? '' : '<option value="own" hidden>Your own town</option>'); } if(st) sel.value = v.c.id; else { var t = TOWNS.filter(function(q){ return q.J === v.J && q.E === v.E; })[0]; sel.value = t ? t.id : 'own'; } }
      if(ex && st) seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String((b.getAttribute('data-k') === '1') === v.top)); });
      if(ex && !st){ stp.querySelector('output').textContent = v.E; stp.children[1].disabled = v.E <= 0; stp.lastElementChild.disabled = v.E >= X.EMAX; kJ.value(v.J); }
    }
    function goTab(t){ EX.tab = t; S.v = EX[t]; tabs.value(t); head.purpose(WHY[t]); show(); cue.hide(false); if(!K.used(t === 'jobs' ? 'sgy-ml-jobs' : 'sgy-ml-start')) cue.show(); refHtml(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '400px'; return; }
      if(S.q){ scene.style.height = (S.q.p.type === 'make' && !S.q.done ? (ph ? 470 : 560) : ph ? 410 : 520) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 132 : 104)), ph ? 556 : 620, ph ? 640 : 780) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var v = S.v, ex = !S.q, mk = !ex && S.q.p.type === 'make' && !S.q.done, low = (window.innerHeight || 800) < 540, land = W >= 700 && low, wide = W >= 960 || land, g = { W: W, H: H, nar: W < 620, ex: ex, land: land }, full = S.q && window.innerWidth >= 1000 ? 54 : 0; bar.classList.toggle('is-land', land);
      var bh = bar.hidden ? 0 : bar.offsetHeight + 10; g.knob = ex && v.kind === 'stairs' || mk; g.ky = !ex ? 50 : wide ? 52 : bh + 46; g.kx = ex && wide ? [Math.max(bar.offsetLeft + bar.offsetWidth, 0) + 56, W - 60] : [g.nar ? 40 : 56, W - (g.nar ? 40 : 60)]; g.top = g.knob ? g.ky + (g.nar ? 24 : 30) : ex ? bh + 8 : 10;
      g.pad = g.nar ? 4 : 14; g.foot = g.nar ? 4 : 8;
      if(v.kind === 'jobs'){
        g.x0 = g.pad; g.x1 = W - g.pad - full; g.L = g.x1 - g.x0; g.st = g.nar ? 18 : 46; g.h = clamp(H * 0.15, 46, 92); g.dep = g.h * 0.42; g.head = g.nar ? 32 : 40; var face = g.nar ? 104 : land ? 92 : 122; g.j = { lo: H - face, face: face }; g.j.hi = g.j.lo - clamp((H - g.top) * 0.16, 34, 84); g.j.band = g.nar ? 17 : 22; g.j.knob = g.j.lo + g.j.band + (g.nar ? 30 : 34); g.b = Math.min(g.L / 10, g.nar ? 34 : 118); g.bh = Math.min(g.j.hi - g.top - g.head - 6, g.b * (g.nar ? 2.6 : 1.25), 150) / 1.14;
      } else {
        g.tw = v.kind === 'life' || v.bare ? 0 : g.nar ? 57 : land ? 86 : 118; g.x0 = g.pad + g.tw; g.x1 = W - g.pad - full; g.st = g.nar ? 9 : 34; g.lw = (g.x1 - g.x0 - g.st * 5) / 5; g.cell = v.cells ? (g.nar ? 62 : land ? 58 : 74) : 0; g.y0 = H - g.foot - g.cell - (v.cells ? 8 : 40);
        g.one = v.kind === 'life' || v.solo; g.h = g.one ? clamp(H * 0.2, 74, 118) : clamp(H * 0.122, 38, 74); g.head = v.kind === 'life' || v.solo || v.nocount ? 10 : g.nar ? 62 : 46; g.hs = g.nar ? Math.min(88, g.lw * 1.65) : land ? 60 : clamp(g.lw * 0.74, Math.min(104, g.lw * 1.4), 150); g.dep = g.nar ? 17 : 26;
        var inc = v.inc, sum = inc.reduce(function(a, b){ return a + b; }, 0), hi = v.kind === 'life' ? inc[4] : ex ? inc[4] + sum * X.HI / 100 : v.solo ? Math.max(inc[4] * (100 + Math.max(0, v.g1)) / 100, inc[4]) : v.lift ? inc[4] * (100 + X.HI) / 100 : inc[4]; g.k = (g.y0 - g.top - g.head - g.h * 1.3 - g.dep) / hi;
        cells.style.left = g.x0 + 'px'; cells.style.top = (H - g.foot - g.cell) + 'px'; cells.style.height = g.cell + 'px'; cells.classList.toggle('is-low', !!g.cell && g.cell < 70 || g.lw < 100); cell.forEach(function(b, i){ b.style.left = (landX(i, g)[0] - g.x0 - g.st * 0.35) + 'px'; b.style.width = (g.lw + g.st * 0.7) + 'px'; });
      }
      var going = G && G.W === W && (walking() || D.back < 1); G = g; bg = null; ART = {}; place(); if(!going) targets(true); paint(); // a line more or less under the picture changes its height: whoever walks goes on
    }
    function landX(i, g){ g = g || G; var a = g.x0 + g.st + i * (g.lw + g.st); return [a, a + g.lw]; }
    function place(){ if(!G) return; if(G.knob) kG.place([G.kx[0], G.ky, G.kx[1], G.ky]); kJ.place(); if(cue.active()) cue.place(); }

    /* ================================================================ the ground, as drawn */
    function dollars(i){ var v = S.v, y = v.inc[i], a = y * (1 + D.g / 100); if(D.g <= 0 || !D.top) return a; var t = y + (i === 4 ? v.inc.reduce(function(p, q){ return p + q; }, 0) * D.g / 100 : 0); return mix(a, t, D.top); }
    function yOf(d){ return G.y0 - d * G.k; }
    function hill(x){ // the height of the ground at x: flat landings, steps between them
      if(S.v.kind === 'jobs'){ var b = edge(D.J), t = clamp((x - b + G.st / 2) / G.st, 0, 1); return mix(G.j.lo, G.j.hi, Math.round(t * 5) / 5); }
      for(var i = 0; i < 5; i++){ var L = landX(i); if(x <= L[1]){ if(x >= L[0] || !i) return yOf(dollars(i)); var u = (x - L[0] + G.st) / G.st; return mix(yOf(dollars(i - 1)), yOf(dollars(i)), Math.ceil(u * 4) / 4); } } return yOf(dollars(4));
    }
    function edge(J){ return G.x1 - J / 100 * G.L; } // where the office hill begins

    /* ================================================================ where the children stand and walk */
    function order(i){ return (i * 37 + 11) % N; }
    function spots(j, n){ // n places on landing j, front row first
      var L = landX(j), h = G.h, gap = Math.max(h * 0.235, 5), cols = Math.max(1, Math.floor((G.lw - h * 0.2) / gap)), rows = Math.ceil(n / cols), ro = rows > 1 ? Math.min(h * 0.2, G.dep / (rows - 1)) : 0, o = [], i; if(rows > 1 && n / rows < cols) cols = Math.ceil(n / rows); gap = Math.min(h * 0.36, (G.lw - h * 0.24) / Math.max(1, cols));
      for(i = 0; i < n; i++){ var r = Math.floor(i / cols), c = i % cols, inR = Math.min(cols, n - r * cols); o.push([(L[0] + L[1]) / 2 + (c - (inR - 1) / 2) * gap + (r % 2 ? gap * 0.45 : 0) - gap * (rows > 1 ? 0.2 : 0), -r * ro]); } return o;
    }
    function jobX(i, J){ var b = edge(J), low = i < N - J, a0 = low ? G.x0 : b + G.st / 2, a1 = low ? b - G.st / 2 : G.x1, n = low ? N - J : J, k = low ? i : i - (N - J), pad = G.h * 0.12; return [a0 + pad + (k + 0.5) / n * (a1 - a0 - 2 * pad), -((i * 2) % 5) * G.dep / 4]; }
    function goals(){ // [x, height above the front edge, landing] for every child
      var v = S.v, out = [], i, j, p; if(v.kind === 'life' || v.solo){ var a = v.s, b = v.out ? v.e : v.s, L = landX(b), side = v.side; return [[mix(L[0], L[1], v.out ? side ? 0.8 : 0.5 : side || v.inter ? 0.32 : 0.5) + (v.inter && !v.out ? G.h * 0.34 : 0), 0, b]]; }
      if(v.kind === 'jobs'){ var P = v.P, J = v.out ? v.J : P, E = v.out ? v.E : 0, q = X.jobs(P, J, E), slot = [];
        // left to right: manual families who stay, those who came down | those on new places, those who traded up, office families who stay
        var mm = N - P - q.up; for(i = 0; i < N; i++) slot[i] = i < mm ? i : i < N - P ? N - J + (i - mm) : i < N - P + q.down ? mm + (i - (N - P)) : i; for(i = 0; i < N; i++){ p = jobX(slot[i], J); out.push([p[0], p[1], slot[i] < N - J ? 0 : 1]); } return out; }
      var n = v.out ? X.hundred(v.m[v.s]) : [0, 1, 2, 3, 4].map(function(q){ return q === v.s ? N : 0; }), k = 0; for(j = 0; j < 5; j++){ p = spots(j, n[j]); for(i = 0; i < n[j]; i++) out[order(k++)] = [p[i][0], p[i][1], j]; } return out;
    }
    function gather(){ // everybody back to where they were born, then off again
      if(K.reduced() || !G) return; D.back = 0; var v = S.v, w = v.out; v.out = false; targets(true); v.out = w;
    }
    function targets(jump){
      if(!G) return; var g = goals(), far = G.x1 - G.x0; kids.forEach(function(q, i){ q.on = i < g.length; if(!q.on) return; q.tx = g[i][0]; q.ty = g[i][1]; q.at = g[i][2]; if(jump){ q.x = q.tx; q.dy = q.ty; q.k = 1; return; } if(Math.abs(q.x - q.tx) < 0.5 && Math.abs(q.dy - q.ty) < 0.5) { q.k = 1; return; } q.fx = q.x; q.fy = q.dy; q.k = 0; var L = Math.abs(q.tx - q.x); q.d = G.one ? 1.5 + L / far * 2 : 0.35 + L / far * 3.2; q.w = G.one ? 0.1 : rnd(i, 3) * 0.55; q.len = L; });
    }
    function walking(){ return kids.some(function(q){ return q.on && q.k < 1; }); }
    function goalsD(){ var v = S.v; return { g: v.g || 0, top: v.top ? 1 : 0, par: v.inc ? v.inc[v.s] : 0, J: v.kind === 'jobs' ? (v.out ? v.J : v.P) : 0 }; }
    function settled(){ var g = goalsD(), v = S.v; return D.back >= 1 && !walking() && (v.kind === 'jobs' ? D.J === g.J : D.g === g.g && D.top === g.top && D.par === g.par); }

    /* ================================================================ change */
    function jumpD(){ var g = goalsD(); D.g = g.g; D.top = g.top; D.par = g.par; D.J = g.J; D.back = 1; }
    function change(all){
      sync(); if(!G) layout(true); if(!G) return; var still = K.reduced(); if(still && !all){ var q = document.createElement('canvas'); q.width = cv.width; q.height = cv.height; q.getContext('2d').drawImage(cv, 0, 0); FADE = { v: q, t: 0 }; }
      if(all || still){ jumpD(); targets(true); } else if(D.back >= 1) targets(false);
      aria(); if(all || still) told(); else if(!S.q && !settled()) cause.say(walking() || D.back < 1 ? 'The children walk to where they stand as adults.' : 'The ground is moving.'); paint(); spoke = !!(all || still); run();
    }
    function told(){ if(S.q) return; var v = S.v, l = v.kind === 'stairs' ? X.lineStairs(v.c, v.s, v.g, v.top) : X.lineJobs(v.J, v.E); cause.say(l); say(X.plain(l)); refLater(); aria(); }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(v, g, d){ return v < g ? Math.min(g, v + d) : Math.max(g, v - d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var still = K.reduced(), done = settled(); if(done && !FADE && last && t - last < 40){ raf = requestAnimationFrame(tick); return; }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; if(!still) now0 += dt; if(FADE){ FADE.t += dt / 0.32; if(FADE.t >= 1) FADE = null; }
      if(!done){
        var g = goalsD(); D.g = near(D.g, g.g, Math.max(45, Math.abs(g.g - D.g) * 4) * dt); D.top = near(D.top, g.top, dt / 0.8); D.par = near(D.par, g.par, Math.max(30000, Math.abs(g.par - D.par) * 5) * dt); D.J = near(D.J, g.J, Math.max(18, Math.abs(g.J - D.J) * 3) * dt);
        if(D.back < 1){ D.back = Math.min(1, D.back + dt / 0.55); if(D.back >= 1) targets(false); }
        else kids.forEach(function(q){ if(!q.on || q.k >= 1) return; if(q.w > 0){ q.w -= dt; return; } q.k = Math.min(1, q.k + dt / q.d); var e = ease(q.k); q.x = mix(q.fx, q.tx, e); q.dy = mix(q.fy, q.ty, e); q.ph = e * q.len / (G.h * 0.8); });
      }
      if(!spoke && settled()){ spoke = true; if(!still) told(); }
      paint(); if(seen && !document.hidden && (!still || FADE)) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting: words */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = Math.max(3, px * 0.28); c.strokeStyle = 'rgba(255,255,255,.9)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wd(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, px, w){ while(px > 9.5 && wd(c, t, px) > w) px -= 0.5; return px; }
    function pill(c, t, x, y, px, bgc, col, ln, max, al){ px = fit(c, t, px, (max || 999) - px * 1.1); var w = wd(c, t, px) + px * 1.1, h = px * 1.6; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.5, px, col, 'center'); return w; }
    function cloud(c, x, y, w){ var k = w / 100; c.fillStyle = 'rgba(255,255,255,.9)'; [[20, -13, 14], [44, -22, 18], [66, -24, 18], [86, -10, 11]].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, 7); c.fill(); }); rr(c, x + 6 * k, y - 18 * k, 90 * k, 18 * k, 9 * k); c.fill(); }
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function art(key, w, h, f){ return ART[key] || (ART[key] = { v: canvas(w, h, f), w: w, h: h }); }

    /* ================================================================ painting: the land */
    function backdrop(){
      return canvas(G.W, G.H, function(c){
        var W = G.W, H = G.H, i, x, hz = H * 0.66; c.fillStyle = lg(c, 0, 0, 0, hz, ['#86C3E8', '#C4E4F3', '#FBEFD2']); c.fillRect(0, 0, W, H);
        var sx = W * (G.nar ? 0.16 : 0.13), sy = G.top + (G.nar ? 80 : 90), sg = c.createRadialGradient(sx, sy, 4, sx, sy, 120); sg.addColorStop(0, 'rgba(255,244,190,.95)'); sg.addColorStop(0.22, 'rgba(255,240,180,.6)'); sg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H);
        [['#B7D3DD', 0.40, 46, 1], ['#9FC4B8', 0.52, 38, 2], ['#86B493', 0.62, 30, 3]].forEach(function(L){ c.fillStyle = L[0]; c.beginPath(); c.moveTo(0, H); for(x = 0; x <= W + 12; x += 12) c.lineTo(x, H * L[1] - Math.sin(x / W * 5 + L[3] * 2) * L[2] * 0.6 - Math.sin(x / W * 13 + L[3]) * L[2] * 0.3); c.lineTo(W, H); c.closePath(); c.fill(); });
        for(i = 0; i < (G.nar ? 16 : 44); i++){ x = rnd(i, 4) * W; var y = H * (0.62 + rnd(i, 5) * 0.1), t = (G.nar ? 12 : 18) * (0.7 + rnd(i, 6) * 0.8); c.fillStyle = ['#6FA47C', '#7DB088', '#649A74'][i % 3]; c.beginPath(); c.moveTo(x - t * 0.36, y); c.quadraticCurveTo(x - t * 0.3, y - t, x, y - t * 1.3); c.quadraticCurveTo(x + t * 0.3, y - t, x + t * 0.36, y); c.closePath(); c.fill(); }
      });
    }
    function earth(){ return art('earth', G.W, G.H, function(c){ // walls of cut stone, seen from the front
      var u = G.nar ? 13 : 24, x, y, r = 0; c.fillStyle = lg(c, 0, G.H * 0.3, 0, G.H, ['#B99F7C', '#9C8160', '#7E654A']); c.fillRect(0, 0, G.W, G.H); for(y = G.H; y > 0; y -= u){ for(x = -u * 2 * (r % 2 ? 0.5 : 1); x < G.W; x += u * 2){ var k = rnd(Math.round(x + 500), r); c.fillStyle = k < 0.3 ? 'rgba(255,240,215,.13)' : k > 0.72 ? 'rgba(60,40,20,.10)' : 'rgba(0,0,0,0)'; c.fillRect(x + 1, y - u + 1, u * 2 - 2, u - 2); c.fillStyle = 'rgba(60,42,24,.2)'; c.fillRect(x, y - u, 1.3, u); } c.fillStyle = 'rgba(60,42,24,.22)'; c.fillRect(0, y - u, G.W, 1.3); c.fillStyle = 'rgba(255,245,225,.14)'; c.fillRect(0, y - u + 1.3, G.W, 1); r++; }
    }).v; }
    function top1(c, x0, x1, y, w, gold, flat){ // the walkable top of a piece of ground: gold where it pays more than the parents had
      var a = gold == null ? '#8FBF6C' : hex('#A9B39A', '#F0C24A', gold), b = gold == null ? '#6FA452' : hex('#8D9880', '#D99C1E', gold); c.fillStyle = lg(c, 0, y - w, 0, y, [a, b]); c.fillRect(x0, y - w, x1 - x0, w); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x0, y - w, x1 - x0, 1.2); c.fillStyle = gold == null ? '#5C8E44' : hex('#77836C', '#B67A10', gold); c.fillRect(x0, y - 0.5, x1 - x0, flat ? 3 : 4);
    }
    function land(c, pts){ // the front of the ground under a line of [x0, x1, y] pieces
      c.save(); c.beginPath(); pts.forEach(function(p){ c.rect(p[0], p[2], p[1] - p[0] + 0.6, G.H - p[2]); }); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(earth(), 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.restore();
      pts.forEach(function(p, i){ if(i && pts[i - 1][2] > p[2] + 1){ c.fillStyle = 'rgba(50,34,18,.28)'; c.fillRect(p[0], p[2], 2, pts[i - 1][2] - p[2]); } });
    }
    function lift(i){ return clamp((dollars(i) - D.par) / 900 * 0.5 + 0.5, 0, 1); } // 1: pays more than the parents had, 0: less
    function stairs(c){
      var v = S.v, i, j, pts = [], dep = G.dep, life = v.kind === 'life', L0 = landX(0); pts.push([0, L0[0] - G.st, G.y0 + 1]);
      for(i = 0; i < 5; i++){ var L = landX(i), y = yOf(dollars(i)), y1 = i ? yOf(dollars(i - 1)) : G.y0; for(j = 1; j < 4; j++) pts.push([L[0] - G.st + (j - 1) / 4 * G.st + (j > 1 ? 0 : 0), L[0] - G.st + j / 4 * G.st, mix(y1, y, j / 4)]); pts.push([L[0] - G.st / 4, i === 4 ? G.W : L[1], y]); }
      for(i = 0; i < 5; i++){ if(life && i % 2) continue; var q = landX(i), hy = yOf(dollars(i)) - dep * 0.92, A = art('home' + i, G.hs * 1.7, G.hs * 1.2, function(c2){ home(c2, i, G.hs * 0.85, G.hs * 1.13, G.hs); }); c.drawImage(A.v, Math.min((q[0] + q[1]) / 2 + (G.nar ? 0 : (i % 2 ? -1 : 1) * G.lw * 0.12), G.W - G.hs * [0.3, 0.36, 0.42, 0.54, 0.73][i]) - G.hs * 0.85, hy - G.hs * 1.13, A.w, A.h); if(!G.nar) tree(c, i % 2 ? q[1] - 14 : q[0] + 14, hy + 3, G.hs * 0.62); }
      // tops from the back to the front, then the walls
      for(i = 0; i < pts.length; i++){ var p = pts[i], st = (i - 1) % 4, ld = Math.floor((i - 1) / 4), big = i > 0 && st === 3; top1(c, p[0], p[1] + 0.5, p[2], dep, !i || life || v.bare ? null : big ? lift(ld) : ld ? mix(lift(ld - 1), lift(ld), (st + 1) / 4) : lift(0), !big); }
      land(c, pts);
    }
    function tower(c){ // as high as the parents' income
      var x0 = G.pad + (G.nar ? 3 : 10), x1 = G.pad + G.tw - (G.nar ? 5 : 16), y = yOf(D.par), yb = G.y0 + 1, w = x1 - x0, p, lw = G.nar ? 3.4 : 7, stp = G.nar ? 26 : 44; if(!G.tw) return;
      c.fillStyle = 'rgba(20,30,20,.18)'; c.beginPath(); c.ellipse((x0 + x1) / 2, yb, w * 0.62, 5, 0, 0, 7); c.fill(); c.strokeStyle = '#A87B45'; c.lineWidth = lw * 0.6; c.save(); c.beginPath(); c.rect(x0, y, w, yb - y); c.clip(); for(p = yb; p > y - stp; p -= stp){ c.beginPath(); c.moveTo(x0, p); c.lineTo(x1, p - stp); c.moveTo(x1, p); c.lineTo(x0, p - stp); c.stroke(); c.fillStyle = '#8D6334'; c.fillRect(x0, p - lw * 0.4, w, lw * 0.6); } c.restore();
      [x0, x1 - lw].forEach(function(q){ c.fillStyle = lg(c, q, 0, q + lw, 0, ['#C79A5E', '#8F6433']); c.fillRect(q, y, lw, yb - y); }); rr(c, x0 - (G.nar ? 2 : 7), y - 1, w + (G.nar ? 4 : 14), G.nar ? 5 : 9, 2); c.fillStyle = lg(c, 0, y, 0, y + 9, ['#E9B93A', '#B67A10']); c.fill();
      var h = G.one ? G.h * 0.92 : G.h * (G.nar ? 0.98 : 1.12), a = parentsOf(); person(c, a[0], 'stand', (x0 + x1) / 2 - h * 0.17, y - 1, h, { noShade: true }); person(c, a[1], 'stand', (x0 + x1) / 2 + h * 0.17, y - 1, h * 0.95, { noShade: true, flip: true });
    }
    function parentsOf(){ var s0 = S.v.s || 0; return [[5, 9], [12, 3], [18, 1], [20, 15], [10, 22]][s0]; }
    function goldLine(c){
      var y = yOf(D.par), x = G.pad + G.tw - (G.nar ? 4 : 12); c.save(); c.lineCap = 'round'; c.setLineDash([9, 7]); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = G.nar ? 5 : 6.5; c.beginPath(); c.moveTo(x, y); c.lineTo(G.W, y); c.stroke(); c.strokeStyle = '#A86F08'; c.lineWidth = G.nar ? 2.6 : 3.6; c.beginPath(); c.moveTo(x, y); c.lineTo(G.W, y); c.stroke(); c.restore();
      if(!settled() && !G.lb) return; var ord = [4, 3, 0, 1, 2], i, k, px = G.nar ? 11.5 : 15; for(k = 0; k < 5; k++){ i = ord[k]; var L = landX(i), sy = yOf(dollars(i)), t = G.lw < 175 ? 'parents' : 'what the parents earned', in1 = y - sy > px * 1.5 && G.y0 - y > px * 0.4, up = sy - G.dep - G.h * 1.5 - y > px; if(in1 || up){ pill(c, t, (L[0] + L[1]) / 2, y, px, '#FFF4D2', ABS, '#C98A12', G.lw); return; } }
    }
    function counts(){ // the children who have arrived, landing by landing
      var n = [0, 0, 0, 0, 0], more = 0, up = 0, v = S.v; if(v.inc && v.out && D.back >= 1) kids.forEach(function(q){ if(!q.on || q.k < 1) return; n[q.at]++; if(dollars(q.at) > D.par + 1) more++; if(q.at > v.s) up++; }); return { n: n, more: more, up: up };
    }
    function crowd(c){
      var v = S.v, a = kids.filter(function(q){ return q.on; }).sort(function(p, q){ return p.dy - q.dy || p.x - q.x; }), fade = D.back < 1 ? clamp(D.back * 3, 0, 1) : 1, P = v.P; a.forEach(function(q){
        var w = q.k < 1 && q.w <= 0 && q.k > 0, h = G.one ? G.h : G.h * (0.94 + 0.1 * rnd(q.id, 6)), id = G.one ? v.kid : (q.id * 7 + 3) % 24, pose = w ? 'stand' : G.one ? 'stand' : ['stand', 'stand', 'cross', 'hold'][(q.id * 5) % 4], y = hill(q.x) + q.dy - (G.one ? G.dep * 0.3 : 1); if(v.kind === 'jobs') pose = 'stand';
        person(c, id, pose, q.x, y, h, { walk: w ? q.ph + q.id * 0.13 : null, flip: w ? q.tx < q.fx : q.id % 3 === 0, alpha: fade }); if(v.kind === 'jobs'){ c.globalAlpha = fade; hat(c, id, q.x, y, h, q.id >= N - P, w ? q.ph + q.id * 0.13 : null); c.globalAlpha = 1; }
      });
    }
    function pc1(n){ return S.v.pct ? n + '%' : String(n); }
    function stairsWords(c){
      var v = S.v, C = counts(), i, sm = G.nar, px = sm ? 15 : 21, going = !settled();
      if(v.out && !G.one && D.back >= 1) for(i = 0; i < 5; i++){ if(!C.n[i] && going) continue; var L = landX(i), rows = Math.ceil(C.n[i] / Math.max(1, Math.floor((G.lw - G.h * 0.2) / Math.max(G.h * 0.235, 5)))), y = yOf(dollars(i)) - (C.n[i] ? G.h * 1.12 + Math.min(G.dep, (rows - 1) * G.h * 0.2) : G.dep) - px * 0.75; pill(c, pc1(C.n[i]), (L[0] + L[1]) / 2, y, px, i > v.s ? REL : i < v.s ? GRAY : '#fff', i === v.s ? INK : '#fff', i === v.s ? INK : '#fff'); }
      if(v.kind === 'stairs' && v.out && !G.one && !v.nocount){ var a = 'Earn more than ' + (sm ? '' : 'their ') + 'parents: ' + C.more + ' of 100', b = 'Stand higher in line: ' + C.up + ' of 100', p2 = sm ? 13.5 : 18, yy = G.top + (sm ? 13 : 18); if(sm){ pill(c, a, G.W / 2, yy, p2, '#FFF4D2', ABS, '#C98A12'); pill(c, b, G.W / 2, yy + 27, p2, REL, '#fff', '#fff'); } else { var mid = G.W / 2 + (wd(c, a, p2) - wd(c, b, p2)) / 2; pill(c, a, mid - 8, yy, p2, '#FFF4D2', ABS, '#C98A12', 999, 'right'); pill(c, b, mid + 8, yy, p2, REL, '#fff', '#fff', 999, 'left'); } }
      if(v.kind === 'life') lifeWords(c);
      if(v.cells && G.tw){ var X0 = G.pad + 1, ww = G.tw - (sm ? 4 : 10), yc = G.H - G.foot - G.cell; rr(c, X0, yc, ww, G.cell, sm ? 9 : 14); c.fillStyle = '#FFF4D2'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#C98A12'; c.stroke(); text(c, 'Parents', X0 + ww / 2, yc + G.cell * 0.32, fit(c, 'Parents', sm ? 12 : 16, ww - 6), ABS, 'center'); var t = X.usd(Math.round(D.par / 100) * 100); text(c, t, X0 + ww / 2, yc + G.cell * 0.66, fit(c, t, sm ? 12 : 16, ww - 6), ABS, 'center'); }
      if(G.ex && v.kind === 'stairs' && !G.land){ var src = v.c.real ? ['Moves: US tax records, born 1980 to 1982', 'Incomes: made up'] : ['A made up country'], side = G.W >= 1180; if(side) src.forEach(function(t, k){ text(c, t, 20, G.top + 10 + k * 17, 12.5, '#2B4552', 'left', true); }); else text(c, (sm ? src[0].replace(', born 1980 to 1982', '') : src[0]) + (src[1] ? '. ' + src[1] : ''), G.W / 2, G.top + (sm ? 58 : 46), sm ? 11 : 12.5, '#2B4552', 'center', true); }
    }
    function lifeWords(c){ var v = S.v, px = G.nar ? 13 : 17, a = landX(v.s), b = landX(v.e), one = v.inter, y0 = yOf(dollars(v.s)), y1 = yOf(dollars(v.e)), q = kids[0], put = function(t, x, y, col){ var w = wd(c, t, px) + px * 1.1; pill(c, t, clamp(x, w / 2 + 5, G.W - w / 2 - 5), y, px, col, '#fff', '#fff'); }; if(one) put(v.from.replace(/^an? /, 'Parent: '), mix(a[0], a[1], 0.32), y0 - G.dep * 0.3 - G.h * 1.2, GRAY); else if(!v.out) put('At ' + v.age + ': ' + v.from.replace(/^an? /, ''), q.x, y0 - G.dep * 0.3 - G.h * 1.2, GRAY); if(v.out && !walking()) put((one ? 'Child: ' : 'At ' + v.age2 + ': ') + v.to.replace(/^an? /, ''), q.x, y1 - G.dep * 0.3 - G.h * 1.2 - (v.side ? px * 1.9 : 0), REL); }
    function parentHere(c){ var v = S.v; if(v.kind !== 'life') return; var a = landX(v.s), y = yOf(dollars(v.s)) - G.dep * 0.3; if(v.inter) person(c, v.par, 'stand', mix(a[0], a[1], 0.32) - G.h * 0.02, y, G.h, {}); else if(v.out) person(c, v.kid, 'stand', mix(a[0], a[1], v.side ? 0.32 : 0.5), y, G.h, { alpha: 0.32, noShade: true }); }

    /* ================================================================ painting: the workshops and the office hill */
    function town(c){
      var v = S.v, b = edge(D.J), i, w = G.L / 10, pts = [[0, b - G.st / 2, G.j.lo]]; for(i = 1; i < 5; i++) pts.push([b - G.st / 2 + (i - 1) / 4 * G.st, b - G.st / 2 + i / 4 * G.st, mix(G.j.lo, G.j.hi, i / 5)]); pts.push([b + G.st / 2, G.W, G.j.hi]);
      for(i = 0; i < 10; i++){ var cxi = G.x0 + (i + 0.5) * w, t = clamp((cxi - b) / w + 0.5, 0, 1), up = t > 0.5, k = Math.abs(t - 0.5) * 2, bw = w * 0.9; if(k < 0.03) continue; (function(i, up){ var A = art((up ? 'o' : 'w') + i, bw, G.bh * 1.2, function(q){ (up ? office : shop)(q, 0, G.bh * 1.2, bw, G.bh, i); }), y = (up ? G.j.hi : G.j.lo) - G.dep * 0.94; if(!up && i % 2 === 0 && k > 0.9) smoke(c, cxi + bw * 0.32, y - G.bh * 1.14, i); c.drawImage(A.v, cxi - bw / 2, y - A.h * k, A.w, A.h * k); })(i, up); }
      pts.forEach(function(p, i){ top1(c, p[0], p[1] + 0.5, p[2], G.dep, null, i > 0 && i < 5); }); land(c, pts);
    }
    function smoke(c, x, y, i){ for(var q = 0; q < 5; q++){ var t = ((now0 * 0.16 + q / 5 + i * 0.13) % 1); c.fillStyle = 'rgba(235,238,240,' + 0.5 * (1 - t) + ')'; c.beginPath(); c.arc(x + t * 26 + Math.sin(t * 6 + i) * 3, y - t * 34, 3 + t * 9, 0, 7); c.fill(); } }
    function band(c, i0, i1, y, col, t, short){ // under the feet of children i0 to i1
      if(i1 - i0 < 0.5) return; var J = D.J, f = function(i){ return i < N - J ? mix(G.x0, edge(J) - G.st / 2, i / (N - J)) : mix(edge(J) + G.st / 2, G.x1, (i - (N - J)) / J); }, a = f(i0) + 1, b = (Math.abs(i1 - (N - J)) < 0.01 ? edge(J) - G.st / 2 : f(i1)) - 1, h = G.j.band; rr(c, a, y + 5, b - a, h, 5); c.fillStyle = col; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); var px = G.nar ? 12 : 14.5; if(wd(c, t, px) + 10 > b - a) t = short; text(c, t, (a + b) / 2, y + 5 + h / 2 + 0.5, fit(c, t, px, b - a - 4), '#fff', 'center');
    }
    function townWords(c){
      var v = S.v, P = v.P, J = D.J, sm = G.nar, px = sm ? 14 : 19, n = Math.round(J), S1 = Math.abs(n - P), done = settled(), lb = G.H - (sm ? 16 : 24);
      text(c, (v.out ? '' : 'Parents: ') + (sm && !v.out ? 'manual ' : 'manual jobs ') + (N - n), G.x0 + (sm ? 6 : 14), lb, fit(c, 'Parents: manual jobs 60', px, G.L * 0.44), '#fff', 'left'); text(c, (v.out ? '' : 'Parents: ') + (sm && !v.out ? 'office ' : 'office jobs ') + n, G.x1 - (sm ? 6 : 14), lb, fit(c, 'Parents: office jobs 40', px, G.L * 0.44), '#fff', 'right');
      if(v.out && S1){ if(J > P) band(c, N - J, N - P, G.j.hi, STR, S1 + (S1 > 12 ? ' new office places' : ' new places'), S1 + (sm ? '' : ' new')); else band(c, N - P, N - J, G.j.lo, STR, S1 + (S1 > 12 ? ' office places gone' : ' places gone'), S1 + (sm ? '' : ' gone')); }
      if(v.out && done && v.E){ var hi = Math.max(P, v.J), lo = Math.min(P, v.J); band(c, N - hi - v.E, N - hi, G.j.lo, EXC, v.E + ' traded down', v.E + (sm ? '' : ' down')); band(c, N - lo, N - lo + v.E, G.j.hi, EXC, v.E + ' traded up', v.E + (sm ? '' : ' up')); }
      var up = 0, dn = 0; if(v.out && D.back >= 1) kids.forEach(function(q){ if(q.k < 1) return; var o = q.id >= N - P; if(q.at && !o) up++; if(!q.at && o) dn++; });
      var yy = G.top + (sm ? 13 : 18), p2 = sm ? 13.5 : 18; if(v.out && (!S.q || done)){ pill(c, 'Moved up: ' + up, G.W / 2 - 6, yy, p2, REL, '#fff', '#fff', 999, 'right'); pill(c, 'Moved down: ' + dn, G.W / 2 + 6, yy, p2, GRAY, '#fff', '#fff', 999, 'left'); }
      // what the hats mean
      var y2 = v.out ? yy + (sm ? 27 : 33) : yy + 4, h1 = sm ? 'parents: manual job' : 'parents had a manual job', h2 = sm ? 'parents: office job' : 'parents had an office job', p3 = sm ? 11.5 : 14; [[h1, 0, -1], [h2, 1, 1]].forEach(function(q){ var w = wd(c, q[0], p3), x = q[2] < 0 ? G.W / 2 - 8 - w : G.W / 2 + 8 + p3 * 2.4; text(c, q[0], x, y2, p3, INK, 'left', true); icon(c, x - p3 * 1.35, y2 + p3 * 0.3, p3 * 0.62, q[1]); });
    }
    function icon(c, x, y, r, off){ c.fillStyle = off ? '#2F5FB3' : '#F08A24'; c.beginPath(); c.arc(x, y, r, PI, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(20,20,30,.5)'; c.lineWidth = 0.8; c.stroke(); c.fillStyle = off ? '#1F4386' : '#C96A10'; rr(c, off ? x - r * 0.2 : x - r * 1.35, y - r * 0.14, off ? r * 1.75 : r * 2.7, r * 0.36, r * 0.16); c.fill(); }

    /* ---- the boards at the foot of the landings: name, income, more or less than the parents had */
    var was = [];
    function boards(){ var v = S.v; if(!v.cells) return; cell.forEach(function(b, i){ var d = Math.round(dollars(i)), more = d > Math.round(D.par) + 1 ? 'more' : d < Math.round(D.par) - 1 ? 'less' : 'same', bare = v.bare || v.solo && !v.out, key = [d, more, v.s === i, bare, G.nar, !!S.q].join('|'); if(was[i] === key) return; was[i] = key; b.children[0].textContent = ['Lowest', 'Second', 'Middle', 'Fourth', 'Highest'][i] + (G.lw < 150 ? '' : ' fifth'); b.children[1].textContent = bare ? '' : X.usd(Math.round(d / 100) * 100); b.children[2].textContent = bare ? '' : G.nar ? more : { more: 'earn more', less: 'earn less', same: 'earn the same' }[more]; b.className = 'ml-cell is-' + (bare ? 'bare' : more) + (v.s === i ? ' is-start' : ''); b.setAttribute('aria-pressed', String(v.s === i)); b.disabled = !!S.q; }); }

    function paint(){
      if(!G) return; var c = cx, v = S.v, i; if(!bg) bg = backdrop(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      for(i = 0; i < 4; i++) cloud(c, ((rnd(i, 2) + i * 0.29) * G.W + now0 * (3 + i * 1.6)) % (G.W + 170) - 140, G.top + 40 + (i % 3) * 34, (G.nar ? 52 : 84) + (i % 2) * 28);
      if(v.kind === 'jobs'){ town(c); crowd(c); townWords(c); }
      else { stairs(c); if(G.tw){ goldLine(c); tower(c); } parentHere(c); crowd(c); stairsWords(c); boards(); }
      if(G.knob){ var kx = G.kx, zx = mix(kx[0], kx[1], -X.LO / (X.HI - X.LO)); c.fillStyle = 'rgba(15,45,60,.75)'; c.fillRect(zx - 1.2, G.ky - 9, 2.4, 18); text(c, 'Everyone’s income: ' + X.gr(Math.round(D.g)), kx[0] - (G.nar ? 26 : 30), G.ky - 33, G.nar ? 14 : 17, INK, 'left', true); }
      if(FADE){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - ease(FADE.t); c.drawImage(FADE.v, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }

    /* ---- words */
    function aria(){ var v = S.v, m = '', hid = S.q && !S.q.done; if(v.kind === 'jobs') m = 'A low ground with ' + (N - (v.out ? v.J : v.P)) + ' manual jobs and a hill with ' + (v.out ? v.J : v.P) + ' office jobs' + (v.out ? ', and a hundred children at work on them.' : ', as in the parents’ time.'); else if(v.kind === 'life') m = 'Five landings on a hillside. One person stands on landing ' + (v.s + 1) + '.'; else m = 'Five landings on a hillside, from the lowest to the highest fifth, each as high as its income. The parents stand at ' + X.usd(v.inc[v.s]) + '.' + (G && !G.one && v.out && !hid ? ' Children on each landing: ' + X.hundred(v.m[v.s]).join(', ') + '.' : ''); cv.setAttribute('aria-label', m); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n, up){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, ((up ? r.top : r.bottom) - z.top) / k + (up ? -2 : -4)]; }
    var cueS = K.cue(layer, { key: 'sgy-ml-start', text: 'Tap: let children start here', side: 'above', at: function(){ return at(cell[2], true); } }), cueJ = K.cue(layer, { key: 'sgy-ml-jobs', text: 'Drag: make more office jobs', side: 'above', at: function(){ var p = at(kJ.el.querySelector('.tk2-knob'), true); return [p[0], p[1]]; } });
    function theCue(){ return S.v.kind === 'jobs' ? cueJ : cueS; }
    var cue = { hide: function(u){ if(u) theCue().hide(true); else { cueS.hide(false); cueJ.hide(false); } }, show: function(){ theCue().show(); }, active: function(){ return theCue().active(); }, place: function(){ theCue().place(); } };
    var tour = K.tour({ key: 'sgy-ml', label: 'Show me how', steps: [
      { id: 'start', text: 'Tap a landing. A hundred children start there and walk to where they stand as adults.', target: function(){ return cell[1]; } },
      { id: 'g', text: 'Now raise everyone’s income. Which of the two numbers changes?', target: function(){ return kG.el.querySelector('.tk2-knob'); } },
      { id: 'tab', text: 'Open “New kinds of jobs”.', target: function(){ return tabs.el.querySelectorAll('.tk2-tab')[1]; } },
      { id: 'J', text: 'Drag the edge of the office hill. Who has to move down?', target: function(){ return kJ.el.querySelector('.tk2-knob'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    tabs.el.addEventListener('click', function(){ if(EX.tab === 'jobs') tour.did('tab'); });
    function startTour(){ cue.hide(false); if(!S.q){ var v = EX.stairs; v.c = X.PLACES[0]; v.m = v.c.m; v.s = 0; v.g = 0; v.top = false; EX.jobs.J = 40; EX.jobs.E = 0; goTab('stairs'); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'ml-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var v = S.v, o = ''; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(v.kind === 'stairs') o += '<h3 class="ls-title-l">' + (v.c.real ? 'Where US children landed, in percent' : 'Where the children land, in percent (invented)') + '</h3>' + T.dataTable(['Born in', 'Lowest', 'Second', 'Middle', 'Fourth', 'Highest'], v.m.map(function(r, i){ return [['Lowest', 'Second', 'Middle', 'Fourth', 'Highest'][i] + ' fifth'].concat(r.map(function(q){ return X.num(q); })); })); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Absolute mobility:</b> do children earn more than their parents did, after prices? <b>Relative mobility:</b> do they stand further up the line than their parents did? <b>Structural mobility:</b> moves that come from a change in the mix of jobs. <b>Exchange mobility:</b> one moves up, another moves down.</p>' +
        '<h3 class="ls-title-l">What is real here</h3><p>The moves of the United States: 9.9 million children born from 1980 to 1982, their family income around age 30 against that of their parents, each cut into five equal groups. Source: Chetty, Hendren, Kline and Saez, 2014, Table II. On the picture the percents are rounded to whole children.</p><p>All dollar amounts are made up, so the number who earn more is not a finding. The real one, from another study by Chetty and others (2017): about 90% of children born in 1940 earned more at 30 than their parents had, and about 50% of those born in 1980. Of the 1980 group it was 70% near the bottom of the line (the 10th percentile), 45% in the middle and 33% near the top (the 90th).</p>' +
        '<h3 class="ls-title-l">Why who gets the growth matters</h3><p>The same study asked what would have happened with other growth. Faster growth, shared as unevenly as now: 62% instead of 50%. The growth that there was, shared as evenly as in 1940: 80%. The switch “All to the top” is an extreme that makes this easy to see.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Each landing has one income. Real fifths are wide, so some people move within one, and a child can earn less than the parents and still be in the same fifth. The line is by family income in two years, not by wealth or respect. Other countries are not shown, since their studies count income and age in other ways.</p><p>“Up” from a manual to an office job follows how pay and respect are ranked in surveys. Many manual jobs pay more than many office jobs. The tool does not say how much mobility is fair. Why some families climb less, and what race, place and schools have to do with it, is in the notes.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ml-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function who(woman, n){ var L = []; for(var i = 0; i < 24; i++) if(/^female/.test(lookOf(i).w) === woman) L.push(i); return L[n % L.length]; }
    function viewOf(p, seed){ // the picture of a problem, before the answer
      if(p.pic === 'jobs') return { kind: 'jobs', P: p.P, J: p.J, E: p.E, out: false }; var fem = /daughter|\bshe\b/i.test(p.text), kid = who(fem, seed);
      if(p.pic === 'life') return { kind: 'life', inc: [30000, 62000, 94000, 126000, 158000], s: p.s, e: p.e, g: 0, out: false, side: p.s === p.e, inter: p.inter, from: p.from, to: p.to, age: p.age, age2: p.age2, kid: kid, par: who(/mother/i.test(p.text) || !/father/i.test(p.text) && seed % 2 === 0, seed + 5) };
      if(p.pic === 'one') return { kind: 'stairs', solo: true, inc: p.inc, s: p.s, e: p.e, g: 0, g1: p.g, out: false, cells: true, kid: kid };
      return { kind: 'stairs', inc: p.inc, m: p.m, s: p.s, g: p.pic === 'make' ? p.g0 : 0, out: p.pic === 'make', cells: true, nocount: true, pct: p.pic === 'share', bare: p.pic === 'share', lift: p.pic === 'make' };
    }
    function show(){ G = null; was = []; jumpD(); sync(); layout(true); change(true); }
    function openQ(){
      var q = S.q, p = q.p; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; S.v = viewOf(p, q.seed); show();
      var form = el('form', 'ml-form'), msg = el('div', 'ml-msg'), sol = el('ol', 'ml-sol'), act = el('div', 'ml-act'), ops = [], inp = null, num = null, mk = p.type === 'make'; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = q.touched = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.table) form.appendChild(el('div', 'ml-table', T.dataTable(p.table.cols, p.table.rows, p.table.cap)));
      if(p.options){ var fs = el('fieldset', 'ml-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ml-op', '<input type="radio" name="ml-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else if(!mk){ num = el('label', 'ml-num', '<span class="ml-lab">Your answer</span><span class="ml-in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri ml-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (q.done || mk), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = inp || mk ? null : ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, mk ? S.v.g : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function word(v){ return X.num(v) + (p.unit === 'percent' ? '%' : ' ' + p.unit); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        q.place(); var v = S.v; v.out = true; if(v.solo) v.g = p.g; if(mk){ v.nocount = false; if(shown) v.g = p.goal === 'fallen' ? p.ok[0] : p.goal === 'climbed' ? p.ok[p.ok.length - 1] : p.key; } // the picture plays the answer
        was = []; var keep = kids.map(function(k){ return [k.x, k.dy]; }), W0 = G && G.W; G = null; layout(true); if(!K.reduced() && G.W === W0) kids.forEach(function(k, i){ k.x = keep[i][0]; k.dy = keep[i][1]; }); change();
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (mk ? 'Everyone’s income: ' + X.gr(v.g) : p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/\.$/, '') : word(p.key)) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'ml-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('sociology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; goTab(EX.tab); } refHtml(); if(user) T.event('sociology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ml-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); waiting.push(function(){ paint(); });
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else goTab('stairs');
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__ml = { S: S, D: D, EX: EX, kids: kids, G: function(){ return G; }, busy: function(){ return !settled(); }, q: function(){ return S.q; }, counts: counts, dollars: dollars, hill: hill, edge: edge };
  });
})();
