/* Third Variable Lab, Sociology (sociology/tools/third-variable-lab.html): docs/tools-v2-sgy-third-variable-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: compare people who are alike in the third variable, and a gap can vanish, shrink, stay or turn round.
   A town square with two crowds of 40. A green flag means yes. Each person wears a ticket: a round amber one or a square blue one, the
   third variable. "All together" keeps the crowds; "Same age" (or whatever the case holds still) opens two halls, and everyone walks to
   the hall of their ticket. Two flagpoles between the crowds carry the percents, and the space between the two flags is the gap.

   The flags on the poles climb only when everybody has arrived, so picture and numbers cannot disagree. Looks are never tied to a
   crowd, a ticket or a flag. Model: SgyMath.thirdVariableLab (80 whole people). People: the rendered cast (assets/course/people/,
   scripts/people/drawn), shirts recolored here as in crime-count-lab.js. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.SgyTools, M = window.SgyMath, K = window.LevlKit2, X = M && M.thirdVariableLab, CAST = window.LevlCast;
  if(!T || !X || !CAST) return;
  var SLUG = 'third-variable-lab', esc = T.esc, PI = Math.PI, N = X.N, BASE = ((document.querySelector('script[src*="people/cast.js"]') || {}).src || '').replace(/[^\/]*$/, '');
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A33', YES = '#1B7A43', GAP = '#A3216B', Z1 = '#F2A51A', Z0 = '#2F7FC1', Z1D = '#7A4B00', Z0D = '#17507F', WOOD = '#7A5636'; // yes and its percent, the gap, the two tickets
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }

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
  function look(p){ return (p.id * 7 + (p.id >= N ? 5 : 0)) % 24; } // spread so that no look goes with a crowd, a ticket or a flag (checked in the test)

  /* a ticket: round and amber, or square and blue */
  function ticket(c, z, x, y, r){ c.beginPath(); if(z) c.arc(x, y, r, 0, 7); else c.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76); c.fillStyle = z ? Z1 : Z0; c.fill(); c.lineWidth = Math.max(1, r * 0.3); c.strokeStyle = '#fff'; c.stroke(); }
  function pennant(c, x, y, h, up, t){ // the green flag a person holds up; up: 0 down, 1 up
    if(up < 0.02) return; var top = y - h * mix(0.75, 1.36, up), w = h * 0.2, s = Math.sin(t) * h * 0.016; c.strokeStyle = '#5B4630'; c.lineWidth = Math.max(1, h * 0.018); c.beginPath(); c.moveTo(x, y - h * 0.66); c.lineTo(x, top); c.stroke();
    c.fillStyle = YES; c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + w * 0.5, top + s, x + w, top + h * 0.065 - s); c.lineTo(x, top + h * 0.14); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(0.6, h * 0.008); c.stroke();
  }
  function tree(c, x, y, h, i){ c.fillStyle = 'rgba(30,50,40,.16)'; c.beginPath(); c.ellipse(x, y, h * 0.24, h * 0.035, 0, 0, 7); c.fill(); c.fillStyle = '#6F5138'; c.fillRect(x - h * 0.03, y - h * 0.42, h * 0.06, h * 0.42); [[0, -0.7, 0.25, '#4F8A52'], [-0.15, -0.55, 0.19, '#437A48'], [0.15, -0.54, 0.2, '#5B9A5B'], [0.03, -0.84, 0.17, '#6BAA68']].forEach(function(b){ c.fillStyle = b[3]; c.beginPath(); c.arc(x + b[0] * h, y + b[1] * h, b[2] * h * (0.95 + 0.1 * rnd(i, 2)), 0, 7); c.fill(); }); }
  function house(c, x, y, w, h, i){ // a front of the square
    var wall = ['#EBCFA8', '#DDB197', '#CBD7C6', '#E7DBBD', '#C6D1DB', '#E0BFB1'][i % 6], roof = ['#8F5142', '#667681', '#80564A', '#586D78'][i % 4], hh = h * 0.76, k, r; c.fillStyle = wall; c.fillRect(x, y - hh, w, hh); c.fillStyle = 'rgba(70,50,30,.1)'; c.fillRect(x + w * 0.9, y - hh, w * 0.1, hh); c.beginPath(); c.moveTo(x - w * 0.04, y - hh); c.lineTo(x + w * 0.5, y - h); c.lineTo(x + w * 1.04, y - hh); c.closePath(); c.fillStyle = roof; c.fill();
    for(r = 0; r < 2; r++) for(k = 0; k < 3; k++){ if(r && k === i % 3) continue; var wx = x + w * (0.12 + k * 0.29), wy = y - hh * (0.9 - r * 0.42); c.fillStyle = '#FFF6DA'; c.fillRect(wx, wy, w * 0.18, hh * 0.24); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, w * 0.014); c.strokeRect(wx, wy, w * 0.18, hh * 0.24); } c.fillStyle = ['#2F6B5B', '#8A3B32', '#2D5480', '#7A5A2C'][i % 4]; rr(c, x + w * (0.1 + (i % 3) * 0.29), y - hh * 0.4, w * 0.22, hh * 0.4, [w * 0.05, w * 0.05, 0, 0]); c.fill();
  }
  function hallHouse(c, x, y, w, h){ // the town hall, its clock over the middle of the square
    var hh = h * 0.6, i; c.fillStyle = lg(c, 0, y - hh, 0, y, ['#F4EBDA', '#E2D4BC']); c.fillRect(x - w / 2, y - hh, w, hh); c.fillStyle = '#D6C6AA'; c.fillRect(x - w / 2 - w * 0.02, y - hh - h * 0.03, w * 1.04, h * 0.045); c.fillStyle = '#EDE2CC'; c.beginPath(); c.moveTo(x - w * 0.27, y - hh - h * 0.03); c.lineTo(x, y - hh - h * 0.19); c.lineTo(x + w * 0.27, y - hh - h * 0.03); c.closePath(); c.fill(); c.strokeStyle = '#C2AF8D'; c.lineWidth = Math.max(1, h * 0.012); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - h * 0.69, h * 0.05, 0, 7); c.fill(); c.strokeStyle = '#4A5B63'; c.lineWidth = Math.max(1, h * 0.012); c.stroke(); c.beginPath(); c.moveTo(x, y - h * 0.725); c.lineTo(x, y - h * 0.69); c.lineTo(x + h * 0.025, y - h * 0.685); c.stroke(); // in the gable: a tower would stand behind the label over the poles
    for(i = 0; i < 9; i++){ var wx = x + w * (-0.44 + i * 0.11); if(Math.abs(i - 4) < 2) continue; c.fillStyle = '#8FB0C2'; rr(c, wx - w * 0.025, y - hh * 0.88, w * 0.05, hh * 0.3, [w * 0.025, w * 0.025, 0, 0]); c.fill(); rr(c, wx - w * 0.025, y - hh * 0.44, w * 0.05, hh * 0.32, 1); c.fill(); }
    c.fillStyle = '#7C6248'; c.fillRect(x - w * 0.05, y - hh * 0.6, w * 0.1, hh * 0.6); for(i = 0; i < 4; i++){ c.fillStyle = '#FBF5E8'; c.fillRect(x + w * (-0.17 + i * 0.105), y - hh * 0.98, w * 0.028, hh * 0.98); c.fillStyle = 'rgba(120,95,60,.18)'; c.fillRect(x + w * (-0.17 + i * 0.105) + w * 0.02, y - hh * 0.98, w * 0.008, hh * 0.98); } for(i = 0; i < 3; i++){ c.fillStyle = ['#D9CCB3', '#CFC0A4', '#C4B496'][i]; c.fillRect(x - w * (0.2 + i * 0.015), y - h * 0.045 + i * h * 0.02, w * (0.4 + i * 0.03), h * 0.022); }
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    load();
    var CASES = X.CASES;
    function caseOf(id){ return CASES.filter(function(q){ return q.id === id; })[0]; }
    function copy(st){ return { a: st.a, b: st.b, r: st.r }; }
    var EX = { c: CASES[0], st: copy(CASES[0].st), inside: false }, S = { mode: 'explore', q: null, c: EX.c, st: EX.st, inside: false }, G = null, dpr = 1, font = 'sans-serif', bg = null, ROOM = [], now0 = 0, raf = 0, last = 0, idle = 0, seen = true, P = [], did = '', FADE = null;
    var D = { room: 0, po: 1, pi: 0, f: [0, 0, 0, 0, 0, 0] }; // halls open, poles outside up, poles inside up; the flags: outside 1 and 0, hall z0: 1 and 0, hall z1: 1 and 0

    /* ---- the stage */
    var WHY = 'See what is left of a gap when you compare people who are alike';
    var stage = el('div', 'tv-stage'), head = K.head({ purpose: WHY, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'tv-scene', '<svg class="tv-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="tv-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'tv-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened to the gap, and why' }), why = el('div', 'tv-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture: a case, all together or alike, and the mix */
    var bar = el('div', 'tv-bar'), sel = el('select', 'tv-sel'); sel.setAttribute('aria-label', 'A town to look at'); sel.innerHTML = CASES.map(function(p){ return '<option value="' + p.id + '">' + p.chip + '</option>'; }).join(''); bar.appendChild(sel); layer.el.appendChild(bar);
    sel.addEventListener('change', function(){ var c = caseOf(sel.value); S.c = c; S.st = copy(c.st); S.inside = false; keep(); did = ''; seat(true); D.f = [0, 0, 0, 0, 0, 0]; D.po = 0; D.pi = D.room = 0; change(); T.event('sociology-tool-use', { tool: SLUG, what: 'preset-' + c.id }); });
    var SAME = { gone: 'Same age', less: 'Same time here', same: 'Same side', turned: 'Equally ill', hidden: 'Same time out' };
    var seg = el('div', 'tv-seg', '<button type="button" data-in="0" aria-pressed="true">All together</button><button type="button" data-in="1" aria-pressed="false"></button>'), sb = seg.querySelectorAll('button'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Who is compared'); bar.appendChild(seg);
    seg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(b) turn(b.getAttribute('data-in') === '1'); });
    function turn(on){ if(on === S.inside) return; first(); S.inside = on; keep(); did = ''; tour.did('in'); cause.say(on ? 'Everyone walks to the hall of their own [[z|ticket]].' : 'Everyone comes back to the square.'); change(); if(!S.q) T.event('sociology-tool-use', { tool: SLUG, what: on ? 'alike' : 'together' }); }
    var kA = K.drag(layer, { key: 'sgy-tv-mix', label: 'The mix of the two crowds', min: X.LO, max: X.HI, step: 5, value: 30, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return S.c.knob + ': ' + v + ' of 40. The other crowd: ' + (N - v) + ' of 40'; }, onInput: function(v){ first(); S.st = { a: v, b: N - v, r: S.st.r }; keep(); did = 'mix'; tour.did('mix'); seat(false); cause.say('You changed the mix: now [[z|' + S.c.who + ']] are ' + v + ' of 40 in one crowd and ' + (N - v) + ' of 40 in the other.'); change(); } }); kA.el.classList.add('is-mix');
    function keep(){ if(!S.q){ EX.c = S.c; EX.st = S.st; EX.inside = S.inside; } }
    function first(){ cue.hide(true); }
    function flips(){ return !!S.q && S.q.done && S.q.p.type !== 'story' || !!S.q && S.q.done && S.q.p.answer === 'z'; } // after the answer the halls may be opened and closed
    function sync(){ var ex = !S.q; bar.hidden = !ex && !flips(); sel.hidden = !ex; kA.hide(!ex); if(ex){ sel.value = S.c.id; if(S.st.a !== kA.value()) kA.value(S.st.a); else kA.value(S.st.a); } sb[1].textContent = ex ? SAME[S.c.id] : 'Split by ticket'; sb[0].setAttribute('aria-pressed', String(!S.inside)); sb[1].setAttribute('aria-pressed', String(S.inside)); }
    function hid(){ return !!S.q && !S.q.done && !!S.q.p.hide; }

    /* ================================================================ who is there, and where everyone stands */
    var ORD = []; (function(){ for(var i = 0; i < N; i++) ORD.push(i); ORD.sort(function(a, b){ return rnd(a, 21) - rnd(b, 21); }); })();
    function seat(fresh){ // the 80 of this square; a person who stays in a crowd keeps the place
      var L = X.people(S.st), old = P, free = [[], []], used = [{}, {}], n = [0, 0]; if(!P.length) fresh = true;
      P = L.map(function(q, i){ var o = old[i] || {}; return { id: q.id, x: q.x, z: q.z, y: q.y, px: o.px, py: o.py, h: o.h, up: o.up == null ? (q.y ? 1 : 0) : o.up, tx: o.tx, ty: o.ty, spot: -1, k: o.k == null || fresh ? 1 : o.k, fade: o.z != null && o.z !== q.z && !fresh ? 0 : 1, dir: 1, was: o }; });
      P.forEach(function(p){ var o = p.was; if(!fresh && o.x === p.x && o.spot >= 0){ p.spot = o.spot; used[p.x][o.spot] = 1; } }); ORD.forEach(function(k){ [0, 1].forEach(function(x){ if(!used[x][k]) free[x].push(k); }); });
      P.forEach(function(p){ if(p.spot < 0) p.spot = free[p.x][n[p.x]++]; delete p.was; if(fresh) p.up = p.y ? 1 : 0; });
      var m = {}; P.slice().sort(function(a, b){ return a.spot - b.spot; }).forEach(function(p){ var k = p.x + '' + p.z; m[k] = m[k] || 0; p.ri = m[k]++; }); if(G) aim(fresh);
    }
    function aim(jump){
      var B = S.inside ? G.rooms : [G.out], cells = {}; P.forEach(function(p){ var b = S.inside ? B[p.z] : B[0], n = S.inside ? X.cell(S.st, p.x, p.z).n : N, k = S.inside ? p.ri : p.spot, q = spot(b, p.x, k, n), far;
        if(jump || p.px == null){ p.px = q[0]; p.py = q[1]; p.h = q[2]; p.k = 1; } else if(Math.abs(p.tx - q[0]) > 0.5 || Math.abs(p.ty - q[1]) > 0.5 || p.k < 1){ p.fx = p.px; p.fy = p.py; p.fh = p.h; p.k = 0; far = Math.hypot(q[0] - p.px, q[1] - p.py); p.T = clamp(0.5 + far / (G.W * 0.42), 0.6, 1.7); p.d = far; p.dir = q[0] < p.px - 6 ? -1 : 1; p.wait = rnd(p.id, 5) * 0.22; } p.tx = q[0]; p.ty = q[1]; p.th = q[2]; });
    }
    function grid(b, n){ var most = Math.max(1, Math.floor((b.zw - b.h * 0.25) / (b.h * 0.42) + 0.01)), cols = Math.min(most, Math.max(n > 10 ? 5 : Math.min(n, 5), Math.ceil(n / b.rows))); return [cols, Math.ceil(n / cols)]; }
    function spot(b, x, k, n){ var g = grid(b, n), pitch = Math.min(b.h * 0.62, (b.zw - b.h * 0.25) / g[0]), r = Math.floor(k / g[0]), c = k % g[0], inRow = r === g[1] - 1 ? n - r * g[0] : g[0], zx = x ? b.x0 + b.zw / 2 : b.x1 - b.zw / 2, row = Math.min(b.rp, b.h * 0.5), lift = Math.max(0, (b.rows - g[1]) * row * 0.35); return [zx + (c - (inRow - 1) / 2) * pitch - b.h * 0.05 + (rnd(k, 31) - 0.5) * pitch * 0.16, b.feet - lift - r * row - (r ? rnd(k, 32) * row * 0.16 : rnd(k, 32) * 3), b.h * (1 - r * 0.016)]; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; if(land){ scene.style.height = '370px'; return; }
      if(S.q){ scene.style.height = (S.inside ? (ph ? 560 : 640) : ph ? 420 : 520) + (bar.hidden ? 0 : 56) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 96 : 104)), ph ? 620 : 660, ph ? 690 : 820) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var land = W >= 700 && (window.innerHeight || 800) < 540, wide = W >= 1000 || land, ex = !S.q; bar.classList.toggle('is-land', land); var g = { W: W, H: H, nar: W < 620, land: land, stack: W < 1000 && !land, knob: ex }, bh = bar.hidden ? 0 : bar.offsetHeight + 10;
      g.ky = wide ? 52 : bh + 46; g.kx = wide ? [bar.offsetLeft + bar.offsetWidth + 60, W - 60] : [g.nar ? 40 : 56, W - (g.nar ? 40 : 60)]; g.top = ex ? (wide ? 80 : g.ky + 26) : bh ? bh + 4 : 8; g.foot = S.q && window.innerWidth >= 1000 ? 8 : 0;
      var y1 = H - g.foot, y0 = g.top, pad = g.nar ? 5 : 14; g.out = block(g, pad, W - pad, y0, y1 - (g.nar ? 3 : 8), N, 0); g.tag = g.stack ? 24 : 0;
      var gap = g.nar ? 5 : 12, ry = y0 + (g.stack ? 25 : 34); g.rooms = [0, 1].map(function(i){ var h = (y1 - ry - gap) / 2, w = (W - 2 * pad - gap) / 2; return g.stack ? block(g, pad, W - pad, ry + i * (h + gap), ry + i * (h + gap) + h, 35, 1) : block(g, pad + i * (w + gap), pad + i * (w + gap) + w, ry, y1 - (g.nar ? 3 : 8), 35, 1); });
      g.hy = Math.round(clamp(g.out.feet - (g.out.rows - 1) * Math.min(g.out.rp, g.out.h * 0.5) - g.out.h * 0.25, y0 + (land ? 60 : g.nar ? 84 : 110), mix(y0, y1, 0.46))); G = g; bg = null; ROOM = []; place(); if(!P.length) seat(true); else aim(true); paint();
    }
    function block(g, x0, x1, y0, y1, n, room){ // two places for people and the poles between them
      var w = x1 - x0, b = { x0: x0 + (room ? 6 : 0), x1: x1 - (room ? 6 : 0), y0: y0, y1: y1, room: room, cx: (x0 + x1) / 2 }, small = w < 520; b.small = small; b.pw = small ? Math.max(118, w * 0.31) : w * (room ? 0.3 : 0.26); b.zw = (w - (room ? 12 : 0) - b.pw) / 2;
      b.head = room ? (small ? 24 : 34) : 0; b.name = small ? (room ? 17 : 32) : 30; b.chip = small ? (room ? 19 : 38) : 30; b.feet = y1 - b.chip - (small ? 5 : 9); var top = y0 + b.head + b.name, zh = b.feet - top, best = null;
      for(var cols = 4; cols <= 14; cols++){ var rows = Math.ceil(n / cols), h = Math.min(b.zw / (cols * 0.42 + 0.25), zh / ((rows - 1) * 0.36 + 1.4), g.H * (room ? 0.21 : 0.2)); if(!best || h > best.h + 0.5) best = { h: h, rows: rows }; }
      b.h = best.h; b.rows = best.rows; b.rp = Math.min((zh - b.h * 1.4) / Math.max(1, b.rows - 1), b.h * 0.5); b.namey = Math.max(top - b.name / 2 - 2, b.feet - (b.rows - 1) * b.rp - b.h * 1.42 - b.name / 2 - (small ? 0 : 8)); b.base = b.feet - (small ? 2 : 4); b.ptop = y0 + b.head + (small ? (room ? 14 : 40) : room ? 26 : 58); return b;
    }
    function place(){ if(!G) return; kA.place([G.kx[0], G.ky, G.kx[1], G.ky]); if(cue.active()) cue.place(); }

    /* ================================================================ change */
    function goals(){ var st = S.st; return [X.pct(X.crowd(st, 1)), X.pct(X.crowd(st, 0)), st.r[1][0], st.r[0][0], st.r[1][1], st.r[0][1]]; }
    function arrived(){ return P.every(function(p){ return p.k >= 1 && p.fade >= 1 && p.up === (p.y ? 1 : 0); }); }
    function settled(){ var g = goals(), i; if(!arrived() || D.room !== (S.inside ? 1 : 0) || D.po !== (S.inside ? 0 : 1) || D.pi !== (S.inside ? 1 : 0)) return false; for(i = S.inside ? 2 : 0; i < (S.inside ? 6 : 2); i++) if(D.f[i] !== g[i]) return false; return true; }
    function jump(){ var g = goals(); P.forEach(function(p){ p.up = p.y ? 1 : 0; p.fade = 1; }); D.room = S.inside ? 1 : 0; D.po = 1 - D.room; D.pi = D.room; D.f = [D.po ? g[0] : 0, D.po ? g[1] : 0].concat(D.pi ? g.slice(2) : [0, 0, 0, 0]); }
    function change(all){
      sync(); if(!G) layout(true); if(!G) return; if(K.reduced() && !all){ var v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; v.getContext('2d').drawImage(cv, 0, 0); FADE = { v: v, t: 0 }; }
      if(all || K.reduced()){ aim(true); jump(); told(); } else aim(false); aria(); paint(); run();
    }
    function told(){ if(S.q){ aria(); return; } var l = X.line(S.c, S.st, S.inside, did === 'mix'); did = ''; cause.say(l); say(X.plain(l)); refLater(); } // the result is said when the picture shows it
    var spoke = true;
    function run(){ spoke = false; if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(v, g, d){ return v < g ? Math.min(g, v + d) : Math.max(g, v - d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var still = K.reduced(), done = settled(); if(done && !FADE && last && t - last < 40){ raf = requestAnimationFrame(tick); return; } // calm: about 24 pictures a second
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; if(!still) now0 += dt;
      if(FADE){ FADE.t += dt / 0.32; if(FADE.t >= 1) FADE = null; }
      if(!done){
        P.forEach(function(p){ if(p.wait > 0){ p.wait -= dt; return; } if(p.k < 1){ p.k = Math.min(1, p.k + dt / p.T); var e = p.k < 0.5 ? 2 * p.k * p.k * 0.5 + p.k * 0.5 : 1 - ((1 - p.k) * (1 - p.k) + (1 - p.k) * 0.5); e = clamp(ease(p.k) * 0.45 + p.k * 0.55, 0, 1); p.px = mix(p.fx, p.tx, e); p.py = mix(p.fy, p.ty, e); p.h = mix(p.fh, p.th, e); if(p.k >= 1) p.dir = 1; } p.up = near(p.up, p.y ? 1 : 0, dt / 0.35); p.fade = near(p.fade, 1, dt / 0.5); });
        var ok = arrived(), g = goals(), i; D.room = near(D.room, S.inside ? 1 : 0, dt / 0.65); D.po = S.inside ? near(D.po, 0, dt / 0.3) : ok && D.room === 0 ? near(D.po, 1, dt / 0.35) : D.po; D.pi = !S.inside ? near(D.pi, 0, dt / 0.3) : ok && D.room === 1 ? near(D.pi, 1, dt / 0.35) : D.pi;
        for(i = 0; i < 6; i++){ var up = i < 2 ? D.po : D.pi, on = i < 2 ? !S.inside : S.inside; if(!on || up < 1){ D.f[i] = Math.min(D.f[i], 100 * up); continue; } if(ok) D.f[i] = near(D.f[i], g[i], Math.max(30, Math.abs(g[i] - D.f[i]) * 3.2) * dt); }
      }
      if(!spoke && settled()){ spoke = true; if(!still) told(); }
      paint(); if(seen && !document.hidden && (!still || FADE)) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = Math.max(3, px * 0.28); c.strokeStyle = 'rgba(255,255,255,.9)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wide(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, px, w){ while(px > 9.5 && wide(c, t, px) > w) px -= 0.5; return px; }
    function fold(c, t, px, w){ if(wide(c, t, px) <= w || t.indexOf(' ') < 0) return [t]; var q = t.split(' '), best = null, i; for(i = 1; i < q.length; i++){ var a = q.slice(0, i).join(' '), b = q.slice(i).join(' '), m = Math.max(wide(c, a, px), wide(c, b, px)); if(!best || m < best[2]) best = [a, b, m]; } return best.slice(0, 2); } // one line, or two that are about as long
    function lines(c, t, x, y, px, col, w, halo, top){ var L = fold(c, t, px, w); L.forEach(function(q){ px = Math.min(px, fit(c, q, px, w)); }); if(top) y += (L.length - 0.2) * px * 0.56;  L.forEach(function(q, i){ text(c, q, x, y + (i - (L.length - 1) / 2) * px * 1.12, px, col, 'center', halo); }); }
    function pill(c, t, x, y, px, bgc, col, ln, max){ px = fit(c, t, px, (max || 999) - px * 1.1); var w = wide(c, t, px) + px * 1.1, h = px * 1.55; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.5, px, col, 'center'); return w; }
    function cloud(c, x, y, w){ var k = w / 100; c.fillStyle = 'rgba(255,255,255,.9)'; [[20, -13, 14], [44, -22, 18], [66, -24, 18], [86, -10, 11]].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, 7); c.fill(); }); rr(c, x + 6 * k, y - 18 * k, 90 * k, 18 * k, 9 * k); c.fill(); }
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function backdrop(){
      return canvas(G.W, G.H, function(c){
        var W = G.W, H = G.H, y = G.hy, i, th = clamp((y - G.top) * 0.86, 60, 230), tw = Math.min(W * 0.4, th * 2.2), hw = clamp(th * 0.62, 44, 130); c.fillStyle = lg(c, 0, 0, 0, y, ['#8FC6E8', '#D8EDF5', '#F8F1DC']); c.fillRect(0, 0, W, H); c.fillStyle = '#B4CCAA'; c.beginPath(); c.moveTo(0, y); for(i = 0; i <= 12; i++) c.lineTo(i * W / 12, y - th * 0.55 - rnd(i, 4) * th * 0.18); c.lineTo(W, y); c.fill();
        for(i = 0; W / 2 - tw / 2 - (i + 0.2) * hw > -hw; i++){ house(c, W / 2 - tw / 2 - (i + 1) * hw - 5, y, hw - 3, th * (0.66 + 0.07 * (i % 3)), i); house(c, W / 2 + tw / 2 + i * hw + 8, y, hw - 3, th * (0.7 - 0.06 * (i % 3)), i + 2); } hallHouse(c, W / 2, y, tw, th);
        c.fillStyle = lg(c, 0, y, 0, H, ['#D3C8B4', '#E9E0CE', '#E3D8C3']); c.fillRect(0, y, W, H - y); c.strokeStyle = 'rgba(125,105,75,.2)'; c.lineWidth = 1; for(i = -16; i <= 16; i++){ c.beginPath(); c.moveTo(W / 2 + i * W * 0.045, y); c.lineTo(W / 2 + i * W * 0.13, H); c.stroke(); } for(i = 0; i < 11; i++){ var yy = y + (H - y) * Math.pow(i / 11, 1.7); c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
        c.fillStyle = 'rgba(70,55,35,.14)'; c.fillRect(0, y, W, 5); tree(c, W / 2 - tw * 0.62, y + 6, th * 0.62, 1); tree(c, W / 2 + tw * 0.62, y + 6, th * 0.62, 2); if(!G.nar){ tree(c, W * 0.03, y + 10, th * 0.7, 3); tree(c, W * 0.97, y + 10, th * 0.7, 4); }
      });
    }
    function hallPic(z){ // a hall in section: its back wall, windows, beam and boards; amber or blue as its ticket
      var b = G.rooms[z], w = b.x1 - b.x0 + 12, h = b.y1 - b.y0;
      return canvas(w, h, function(c){
        var fl = Math.round((b.feet - (b.rows - 1) * b.rp - b.y0) - b.h * 0.3), i, hd = b.head; fl = clamp(fl, hd + 24, h * 0.62); c.save(); rr(c, 0, 0, w, h, b.small ? 9 : 14); c.clip(); c.fillStyle = lg(c, 0, 0, 0, fl, z ? ['#FFF3D6', '#F8DFA9'] : ['#E7F2FB', '#C2DCF1']); c.fillRect(0, 0, w, h); c.fillStyle = z ? 'rgba(150,95,10,.09)' : 'rgba(20,70,120,.08)'; for(i = 0; i < w; i += b.small ? 16 : 28) c.fillRect(i, hd, b.small ? 7 : 12, fl - hd);
        var wt = hd + Math.max(b.name + 4, (fl - hd) * 0.2), wh = Math.min(fl - wt - 12, b.zw * 0.5), ww = Math.min(b.zw * 0.24, wh * 1.1); if(wh > 24) [0.22, 0.66].forEach(function(f){ [b.x0 - b.x0 + 6 + b.zw * f, w - 6 - b.zw * f - ww].forEach(function(x){ c.fillStyle = '#FDFEFF'; rr(c, x - 4, wt - 4, ww + 8, wh + 8, 3); c.fill(); c.fillStyle = lg(c, 0, hd, 0, fl, ['#A6D2EC', '#DDF0F4']); c.fillRect(x, wt, ww, wh); c.fillStyle = '#A9C99E'; c.fillRect(x, wt + wh * 0.76, ww, wh * 0.24); c.fillStyle = '#FDFEFF'; c.fillRect(x + ww / 2 - 2, wt, 4, wh); c.fillRect(x, wt + wh * 0.46, ww, 3); }); });
        c.fillStyle = lg(c, 0, fl, 0, h, z ? ['#C49A66', '#DDB986'] : ['#B79C79', '#D5BE9C']); c.fillRect(0, fl, w, h - fl); c.strokeStyle = 'rgba(80,50,20,.2)'; c.lineWidth = 1; for(i = -14; i <= 14; i++){ c.beginPath(); c.moveTo(w / 2 + i * w * 0.05, fl); c.lineTo(w / 2 + i * w * 0.1, h); c.stroke(); } c.fillStyle = 'rgba(70,45,20,.35)'; c.fillRect(0, fl - 3, w, 4);
        c.fillStyle = z ? '#8A5600' : '#1C5C93'; c.fillRect(0, 0, w, hd); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, hd - 3, w, 3); c.restore(); rr(c, 1, 1, w - 2, h - 2, b.small ? 9 : 14); c.lineWidth = b.small ? 2 : 3; c.strokeStyle = z ? '#8A5600' : '#1C5C93'; c.stroke();
        var t = X.cap(z ? S.c.z1 : S.c.z0), px = fit(c, t, b.small ? 14 : 19, w - 70), tw = wide(c, t, px); ticket(c, z, w / 2 - tw / 2 - px * 0.75, hd / 2 - 1, px * 0.44); text(c, t, w / 2 + px * 0.2, hd / 2 + (b.small ? 0 : -0.5), px, '#fff', 'center');
      });
    }
    function halls(c){ if(D.room <= 0) return; var e = ease(D.room); [0, 1].forEach(function(z){ var b = G.rooms[z], h = b.y1 - b.y0, w = b.x1 - b.x0 + 12; if(!ROOM[z] || ROOM[z].kase !== S.c){ ROOM[z] = hallPic(z); ROOM[z].kase = S.c; } c.save(); c.beginPath(); c.rect(b.x0 - 6, b.y0 - 2, w, h + 4); c.clip(); c.drawImage(ROOM[z], b.x0 - 6, b.y0 + (1 - e) * h, w, h); c.restore(); }); }
    function flagCloth(c, x, y, w, h, dir, t){ var i, n = 8; c.beginPath(); c.moveTo(x, y - h / 2); for(i = 1; i <= n; i++) c.lineTo(x + dir * w * i / n, y - h / 2 + Math.sin(t - i * 0.7) * h * 0.075 * i / n); for(i = n; i >= 0; i--) c.lineTo(x + dir * w * i / n, y + h / 2 + Math.sin(t - i * 0.7) * h * 0.075 * i / n); c.closePath(); c.fillStyle = lg(c, x, 0, x + dir * w, 0, ['#14663A', '#228B50', '#1B7A43']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); }
    function poles(c, b, v1, v0, up, g1, g0){ // two poles, 0 at the foot and 100 at the ball; the flags are the percents
      if(up <= 0) return; var sm = b.small, d = sm ? Math.min(20, b.pw * 0.16) : Math.min(46, b.pw * 0.15), L = (b.base - b.ptop) * ease(up), y0 = b.base - (sm ? 17 : 30), len = L - (sm ? 17 : 30), H = len * 0.93, fw = Math.min(sm ? 42 : 84, b.pw / 2 - d - 3), fh = sm ? 19 : Math.min(40, fw * 0.55), q = hid(), rest = settled(), t = K.reduced() ? 1 : now0 * 3.1, i, pt = { 1: 0, 0: 0 }; if(len < 8) return;
      [1, 0].forEach(function(x){ var px = b.cx + (x ? -d : d); c.strokeStyle = '#6D5134'; c.lineWidth = sm ? 3.5 : 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, y0); c.lineTo(px, y0 - len); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = sm ? 1 : 1.6; c.beginPath(); c.moveTo(px - 1, y0); c.lineTo(px - 1, y0 - len); c.stroke(); c.fillStyle = '#E0B23C'; c.beginPath(); c.arc(px, y0 - len, sm ? 3.6 : 6, 0, 7); c.fill(); for(i = 0; i <= 4; i++){ c.fillStyle = '#4C3822'; c.fillRect(px - (sm ? 4 : 7), y0 - H * i / 4 - 0.7, sm ? 8 : 14, 1.5); if(!sm && !b.room && up >= 1 && i % 2 === 0) text(c, i * 25 + '%', px + (x ? -13 : 13), y0 - H * i / 4 - (i ? 0 : 6), 12, '#4C3822', x ? 'right' : 'left', true); } });
      if(up >= 1 && !q){ var a = y0 - H * v1 / 100, e = y0 - H * v0 / 100; pt[1] = a; pt[0] = e;
        if(rest && Math.abs(a - e) > 3){ c.strokeStyle = GAP; c.setLineDash([4, 3]); c.lineWidth = 1.6; [a, e].forEach(function(y){ c.beginPath(); c.moveTo(b.cx - d, y); c.lineTo(b.cx + d, y); c.stroke(); }); c.setLineDash([]); c.lineWidth = sm ? 3 : 5; c.beginPath(); c.moveTo(b.cx, a); c.lineTo(b.cx, e); c.stroke(); var hi = Math.min(a, e), lo = Math.max(a, e), w = sm ? 4 : 7; if(lo - hi > 2.4 * w){ c.fillStyle = GAP; [[hi, 1], [lo, -1]].forEach(function(z){ c.beginPath(); c.moveTo(b.cx, z[0]); c.lineTo(b.cx - w, z[0] + z[1] * w * 1.3); c.lineTo(b.cx + w, z[0] + z[1] * w * 1.3); c.closePath(); c.fill(); }); } }
        [1, 0].forEach(function(x){ var px = b.cx + (x ? -d : d), dir = x ? -1 : 1, g = x ? g1 : g0, y = pt[x]; flagCloth(c, px, y, fw, fh, dir, t + x); if(rest) text(c, X.pc(g), px + dir * fw * 0.5, y, fit(c, X.pc(g), sm ? 14 : 22, fw - 5), '#fff', 'center'); }); }
      // the foot: what the space between the flags is
      var bw = sm ? b.pw - 10 : Math.min(b.pw * 0.86, 210), gap = g1 - g0; c.fillStyle = 'rgba(40,30,15,.2)'; c.beginPath(); c.ellipse(b.cx, b.base + 2, bw * 0.55, sm ? 3 : 6, 0, 0, 7); c.fill(); rr(c, b.cx - bw / 2, y0, bw, sm ? 18 : 32, sm ? 5 : 8); c.fillStyle = q || !rest || up < 1 ? '#7D7467' : GAP; c.fill(); if(q) text(c, 'Gap: ?', b.cx, y0 + (sm ? 9.5 : 16.5), sm ? 12.5 : 19, '#fff', 'center'); else if(rest && up >= 1){ var gt = Math.abs(gap) < 0.01 ? 'No gap' : 'Gap: ' + X.pts(gap); text(c, gt, b.cx, y0 + (sm ? 9.5 : 16.5), fit(c, gt, sm ? 12.5 : 19, bw - 8), '#fff', 'center'); }
    }
    function man(c, p){
      var h = p.h, o = { dir: 1 }, walk = p.k < 1 && !(p.wait > 0), yes = p.up > 0.02; if(p.fade < 1) c.globalAlpha = p.fade < 0.02 ? 0 : p.fade; var bob = !walk && !K.reduced() ? Math.sin(now0 * 1.1 + p.id * 1.7) * 0.4 : 0;
      person(c, look(p), yes ? 'hold' : 'stand', p.px + bob, p.py, h, { flip: walk && p.dir < 0, walk: walk ? (p.k * p.d / (h * 0.62)) % 1 : null }); var f = walk && p.dir < 0 ? -1 : 1; if(yes) pennant(c, p.px + f * h * 0.22 + bob, p.py, h, p.up, now0 * 2.6 + p.id); ticket(c, p.z, p.px + bob + h * 0.012 * f, p.py - h * 0.735, h * 0.077); c.globalAlpha = 1;
    }
    function sign(c, t, x, y, w, sm){ var px = sm ? 12.5 : 18; lines(c, t, x, y, px, INK, w, true); }
    function labels(c){
      var st = S.st, k = S.q ? S.q.p.k : 1, sm = G.out.small, b, a = 1 - clamp(D.room * 2, 0, 1), e = clamp(D.room * 2 - 1, 0, 1); if(S.inside && D.room < 1 && a <= 0 || !S.inside && D.room > 0 && a <= 0) a = 0;
      if(a > 0){ b = G.out; c.globalAlpha = a; [1, 0].forEach(function(x){ var q = x ? b.x0 + b.zw / 2 : b.x1 - b.zw / 2, n = X.crowd(st, x), y = b.y1 - b.chip / 2; board(c, x ? S.c.s1 : S.c.s0, q, b.namey, b.zw, sm); if(S.c.z1 && !(S.q && S.q.p.answer && !S.q.done)) tally(c, q - (S.q && !x && window.innerWidth >= 1000 ? 22 : 0), y, b.zw - (S.q && !x && window.innerWidth >= 1000 ? 44 : 0), sm, n.z * k, (N - n.z) * k); });
        lines(c, 'Percent who ' + S.c.y, b.cx, b.ptop - (sm ? 21 : 32), sm ? 12.5 : 18, YES, b.pw - (sm ? 4 : 20), true); c.globalAlpha = 1; }
      if(e > 0){ c.globalAlpha = e; [0, 1].forEach(function(z){ b = G.rooms[z]; [1, 0].forEach(function(x){ var q = x ? b.x0 + b.zw / 2 : b.x1 - b.zw / 2, m = X.cell(st, x, z), px = b.small ? 12 : 16; lines(c, x ? S.c.s1 : S.c.s0, q, b.y0 + b.head + (b.small ? 4 : 9), b.small ? 12 : 17, INK, b.zw - 4, true, true); if(arrived()) pill(c, X.th(m.y * k) + ' of ' + X.th(m.n * k), q, b.y1 - b.chip / 2 - (b.small ? 1 : 3), px, '#fff', YES, YES, b.zw); }); });
        var o = X.gapOut(st), ty = G.rooms[0].y0 - (G.stack ? 13 : 18); pill(c, hid() ? 'All together: ?' : 'All together: ' + (Math.abs(o) < 0.01 ? 'no gap' : 'a gap of ' + X.pts(o)), G.W / 2, ty, G.stack ? 12.5 : 17, '#fff', GAP, GAP, G.W - 20); c.globalAlpha = 1; }
    }
    function board(c, t, x, y, w, sm){ var px = sm ? 12.5 : 18, L = fold(c, t, px, w - 18), m = 0; L.forEach(function(q){ m = Math.max(m, wide(c, q, px)); }); var bw = Math.min(w - 2, m + px * 1.2), h = L.length * px * 1.12 + px * 0.7; rr(c, x - bw / 2, y - h / 2, bw, h, 6); c.fillStyle = lg(c, 0, y - h / 2, 0, y + h / 2, ['#8A6440', '#6E4E30']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#4C3520'; c.stroke(); L.forEach(function(q, i){ text(c, q, x, y + (i - (L.length - 1) / 2) * px * 1.12 + 0.5, fit(c, q, px, bw - 8), '#FFF8EA', 'center'); }); }
    function tally(c, x, y, w, sm, n1, n0){ var px = sm ? 11.5 : 15, a = [[1, n1, S.c.z1], [0, n0, S.c.z0]]; if(sm){ a.forEach(function(q, i){ tk(c, q, x, y + (i - 0.5) * 18, px, w); }); return; } var w1 = tkw(c, a[0], px), w0 = tkw(c, a[1], px); if((w1 + w0 + 12) * 12 / px > w){ a.forEach(function(q, i){ tk(c, q, x, y + (i - 0.5) * 20 - 1, 12, w); }); return; } /* too long for one row, and small print helps nobody */ if(w1 + w0 + 12 > w){ px *= (w - 14) / (w1 + w0); w1 = tkw(c, a[0], px); w0 = tkw(c, a[1], px); } tk(c, a[0], x - (w0 + 10) / 2, y, px, w); tk(c, a[1], x + (w1 + 10) / 2, y, px, w); }
    function tkt(q){ return X.cap(q[2]) + ': ' + X.th(q[1]); } function tkw(c, q, px){ return wide(c, tkt(q), px) + px * 2.5; }
    function tk(c, q, x, y, px, w){ while(px > 8.5 && tkw(c, q, px) > w) px -= 0.5; var W = tkw(c, q, px), h = px * 1.6; x = Math.max(W / 2 + 3, Math.min(G.W - W / 2 - 3, x)); rr(c, x - W / 2, y - h / 2, W, h, h / 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = q[0] ? Z1D : Z0; c.stroke(); ticket(c, q[0], x - W / 2 + px * 1.05, y, px * 0.42); text(c, tkt(q), x + px * 0.6, y + 0.5, px, q[0] ? Z1D : Z0D, 'center'); }
    function paint(){
      if(!G) return; var c = cx, i, g = goals(); if(!bg) bg = backdrop(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(G.hy - G.top > 70 && D.room < 1){ c.save(); c.beginPath(); c.rect(0, 0, G.W, G.hy); c.clip(); for(i = 0; i < 3; i++) cloud(c, ((rnd(i, 2) + i * 0.36) * G.W + now0 * (4 + i * 2)) % (G.W + 160) - 130, G.top + 14 - i * 13, 70 + i * 22); c.restore(); }
      halls(c); poles(c, G.out, D.f[0], D.f[1], D.po, g[0], g[1]); [0, 1].forEach(function(z){ poles(c, G.rooms[z], D.f[2 + 2 * z], D.f[3 + 2 * z], D.pi, g[2 + 2 * z], g[3 + 2 * z]); });
      P.slice().sort(function(a, b){ return a.py - b.py; }).forEach(function(p){ man(c, p); }); labels(c);
      if(G.knob) text(c, S.c.knob + ': ' + S.st.a + ' of 40', G.kx[0] - (G.nar ? 26 : 30), G.ky - 33, fit(c, S.c.knob + ': 30 of 40', G.nar ? 14 : 17, G.kx[1] - G.kx[0] + 50), INK, 'left', true);
      if(FADE){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - ease(FADE.t); c.drawImage(FADE.v, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }

    /* ---- words */
    function aria(){ var st = S.st, c = S.c, m = 'A town square with 80 people in two crowds of 40: ' + c.s1 + ', and ' + c.s0 + '. A raised flag: ' + c.y + '. '; if(!hid()) m += S.inside ? 'They stand in two halls. ' + [0, 1].map(function(z){ return X.cap(z ? c.z1 : c.z0) + ': ' + X.pc(st.r[1][z]) + ' and ' + X.pc(st.r[0][z]); }).join('. ') + '.' : X.pc(X.pct(X.crowd(st, 1))) + ' and ' + X.pc(X.pct(X.crowd(st, 0))) + '.'; cv.setAttribute('aria-label', m); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 2]; }
    var cue = K.cue(layer, { key: 'sgy-tv-same', text: 'Tap: same age', side: 'below', at: function(){ return at(sb[1]); } });
    var tour = K.tour({ key: 'sgy-tv', label: 'Show me how', steps: [
      { id: 'in', text: 'Compare people who are alike. Everyone goes to the hall of their ticket. What is left of the gap?', target: function(){ return seg; } },
      { id: 'mix', text: 'Now change the mix of the crowds. Which gap moves, the one in the halls or the one for all together?', target: function(){ return kA.el.querySelector('.tk2-knob'); } },
      { id: 'case', text: 'Pick another town. The same step can end in five ways.', target: function(){ return sel; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    sel.addEventListener('change', function(){ tour.did('case'); });
    function startTour(){ cue.hide(false); if(!S.q){ S.c = CASES[0]; S.st = copy(CASES[0].st); S.inside = false; keep(); seat(true); change(); } tour.start(true); }
    var ref = el('div', 'tv-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, c = S.c, o = ''; if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The numbers on the picture</h3>' + T.dataTable(['', c.s1, c.s0, 'Gap'], [1, 0].map(function(z){ var p = X.cell(st, 1, z), q = X.cell(st, 0, z); return [X.cap(z ? c.z1 : c.z0), p.y + ' of ' + p.n + ' (' + X.pc(X.pct(p)) + ')', q.y + ' of ' + q.n + ' (' + X.pc(X.pct(q)) + ')', X.num(X.gapIn(st, z))]; }).concat([(function(){ var p = X.crowd(st, 1), q = X.crowd(st, 0); return ['All together', p.y + ' of 40 (' + X.pc(X.pct(p)) + ')', q.y + ' of 40 (' + X.pc(X.pct(q)) + ')', X.num(X.gapOut(st))]; })()]), 'How many ' + c.y);
      ref.innerHTML = o + '<h3 class="ls-title-l">Controlling for a variable</h3><p>To control for age means to compare people of the same age. If a third variable made the gap, the gap is gone inside each group. The link was <b>spurious</b>. A third variable can only do this if it is tied to both things: to who is in which crowd, and to who raises a flag.</p>' +
        '<p>If a gap is left, that is not yet proof of a cause. Another third variable may be behind it, or the effect may have come first.</p>' +
        '<h3 class="ls-title-l">A real gap that went away</h3><p>In 1973 the University of California, Berkeley, admitted 44% of 8,442 men and 35% of 4,321 women who applied for graduate study. Looked at department by department, the gap was gone, and women even did a little better. More women had applied to departments that turn most people away (Bickel, Hammel and O’Connell, <i>Science</i>, 1975). Why the choices differed is a question of its own.</p>' +
        '<h3 class="ls-title-l">When not to split</h3><p>Do not hold still something that the supposed cause brings about. If a course helps people to learn a skill, and the skill brings the job, then comparing only people with the same skill hides what the course did.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All towns and numbers in the tool are invented. There is one third variable, with two groups, and the gap is equally large in both. Real groups of this size jump up and down by chance, and real studies hold many things still at once.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'tv-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(c, st, inside){ S.c = c; S.st = st; S.inside = inside; sync(); G = null; P = []; seat(true); layout(true); change(true); }
    function openQ(){
      var q = S.q, p = q.p; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo + (p.k > 1 ? ' On the picture, one person stands for ' + p.k + '.' : '') }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; show(p.c, p.st, p.view === 'in');
      var form = el('form', 'tv-form'), msg = el('div', 'tv-msg'), sol = el('ol', 'tv-sol'), act = el('div', 'tv-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.table) form.appendChild(el('div', 'tv-table', T.dataTable(p.table.cols, p.table.rows, p.table.cap)));
      if(!p.options){ num = el('label', 'tv-num', '<span class="tv-lab">Your answer</span><span class="tv-in"><input type="text" inputmode="text" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'tv-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'tv-op', '<input type="radio" name="tv-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri tv-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = inp ? null : ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        q.place(); var from = S.inside; S.inside = p.then === 'in'; if(p.after) S.st = p.after; sync(); var was = P.slice(); G = null; layout(true); // the picture plays the answer: people walk, the flags climb
        if(!K.reduced()){ var to = S.inside; S.inside = from; aim(true); S.inside = to; D.room = from ? 1 : 0; D.po = from ? 0 : p.hide ? 0.4 : 1; D.pi = from ? (p.hide ? 0.4 : 1) : 0; if(p.hide) D.f = [0, 0, 0, 0, 0, 0]; P = was; } seat(false); change();
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : X.num(p.key) + (p.unit === 'percent' ? '%' : Math.abs(p.key) === 1 ? ' point' : ' points')) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'tv-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('sociology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(EX.c, EX.st, EX.inside); cue.show(); } refHtml(); if(user) T.event('sociology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tv-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.c, EX.st, false); refHtml(); waiting.push(function(){ paint(); });
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen && !raf && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden && !raf){ last = 0; raf = requestAnimationFrame(tick); } });

    // read by the checks, never by the page
    window.__tv = { S: S, halls: function(){ return ROOM.map(function(v){ return v.kase === S.c; }); }, D: D, P: function(){ return P; }, look: look, lookOf: lookOf, G: function(){ return G; }, goals: goals, busy: function(){ return !settled(); }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
