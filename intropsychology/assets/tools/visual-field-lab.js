/* Visual Field Lab (intropsychology/tools/visual-field-lab.html): docs/tools-v2-visual-field-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the brain sorts by side of the view, not by eye.

   A person seen from above sits at a curved desk and looks at a dot. The student carries a candle along the desk; its light runs into both eyes,
   half the fibers cross, a hemisphere gets it, the bridge shares it, the person speaks and the left hand draws. An eye can be covered and four
   places can be cut. S.st is the state (IpsMath.visualFieldLab decides everything); F.t is how far the light has come since the last change.
   Blue is the left side of the view and the right hemisphere, gold the right side and the left hemisphere, as in the notes.
   Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.IpsTools, M = window.IpsMath, K = window.LevlKit2, X = M && M.visualFieldLab;
  if(!T || !X) return;
  var SLUG = 'visual-field-lab', RAD = Math.PI / 180;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2230', BLUE = '#2F86E0', GOLD = '#F0AE1F', BLUED = '#1656A0', GOLDD = '#8A5A00', RED = '#D5362C';
  // the light: 0 leaves the candle, EYE in the eyes, BRAIN in a hemisphere, ACROSS over the bridge, END said and drawn (seconds)
  var EYE = 0.5, BRAIN = 1.5, ACROSS = 2.15, END = 3.3;

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); }
  function line(c, pts, w, col, dash){ c.beginPath(); c.setLineDash(dash || []); pts.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.lineWidth = w; c.strokeStyle = col; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); }
  // things on the desk: parts in a box from -50 to 50, [path, fill or '' for a line]
  var ART = {
    candle: [['M-28 38H28Q26 50 0 50Q-26 50 -28 38Z', '#9A6B35'], ['M-13 40V-12Q0 -17 13 -12V40Z', '#FFF1CF'], ['M0 -14V-21', ''], ['M0 -48C11 -34 12 -25 0 -18C-12 -25 -11 -34 0 -48Z', '#FFB02E']],
    boot: [['M-18 -40H14V6Q18 14 34 17Q47 21 46 40H-18Z', '#8A4B2A'], ['M-21 38H48V48H-21Z', '#3B2418'], ['M-21 -48H17V-35H-21Z', '#B5713F'], ['M14 -12H2M15 0H4', '']],
    cup: [['M19 -14C46 -20 46 24 15 20', ''], ['M-32 -26H22L15 42Q-5 48 -25 42Z', '#3F8FB5'], ['M-32 -26A27 7 0 1 0 22 -26A27 7 0 1 0 -32 -26Z', '#5A3A22']],
    key: [['M-6 -9H46V1H40V16H31V1H25V12H16V1H-6Z', '#D9A520'], ['M-46 -4A20 20 0 1 0 -6 -4A20 20 0 1 0 -46 -4Z', '#D9A520'], ['M-35 -4A9 9 0 1 0 -17 -4A9 9 0 1 0 -35 -4Z', '#FFF7DE']],
    apple: [['M0 -20C-16 -34 -43 -24 -39 8C-36 34 -16 49 0 42C16 49 36 34 39 8C43 -24 16 -34 0 -20Z', '#D23B32'], ['M0 -20C0 -32 3 -40 9 -46', ''], ['M4 -31C14 -46 30 -42 35 -36C24 -25 12 -25 4 -31Z', '#4E9A3F']],
    umbrella: [['M0 -32V34C0 48 -17 48 -17 35', ''], ['M-46 4C-42 -40 42 -40 46 4C35 -6 25 -6 16 4C8 -6 -8 -6 -16 4C-25 -6 -35 -6 -46 4Z', '#7A4FB0']],
    fish: [['M24 0L48 -22V22Z', '#C95F1B'], ['M-44 0C-22 -32 16 -30 31 0C16 30 -22 32 -44 0Z', '#E9792B'], ['M-30 -6A4 4 0 1 0 -22 -6A4 4 0 1 0 -30 -6Z', '#1B2230'], ['M-8 -16Q4 0 -8 16', '']],
    leaf: [['M-36 36C-46 -12 0 -46 43 -43C45 4 10 46 -36 36Z', '#4E9A3F'], ['M-46 47L26 -26M-14 14V-12M4 -5H-0M-14 14H12', '']]
  };
  function thing(c, k, x, y, s){ c.save(); c.translate(x, y); c.scale(s / 100, s / 100); ART[k].forEach(function(a){ var p = a.p || (a.p = new Path2D(a[0])); if(a[1]){ c.fillStyle = a[1]; c.fill(p); } c.lineWidth = a[1] ? 3 : 5; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = a[1] ? 'rgba(40,20,10,.55)' : '#3B2A20'; c.stroke(p); }); c.restore(); }
  function sketch(c, k, x, y, s, u){ c.save(); c.translate(x, y); c.scale(s / 100, s / 100); var n = ART[k].length; ART[k].forEach(function(a, i){ var p = a.p || (a.p = new Path2D(a[0])), v = clamp(u * n - i, 0, 1); if(v <= 0) return; c.lineWidth = 4.4; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#2B3A55'; c.setLineDash([340 * v, 600]); c.stroke(p); }); c.setLineDash([]); c.restore(); }
  function glow(c, x, y, r, col, a){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // the folds of the brain: waves of one length in many directions; their zero lines are the grooves
  var FOLD = null; function folds(){
    if(FOLD) return FOLD; var W = 210, H = 300, v = document.createElement('canvas'), c = v.getContext('2d'), im = c.createImageData(W, H), h = new Float32Array(W * H), D = [], i, x, y; v.width = W; v.height = H;
    for(i = 0; i < 26; i++){ var a = Math.PI * (i + rnd(i, 1)) / 26, k = 0.215 * (0.9 + rnd(i, 2) * 0.2); D.push([Math.cos(a) * k, Math.sin(a) * k, rnd(i, 3) * 6.283]); }
    for(y = 0; y < H; y++) for(x = 0; x < W; x++){ var s = 0, wx = x + 5 * Math.sin(y * 0.05), wy = y + 5 * Math.sin(x * 0.045); for(i = 0; i < 26; i++) s += Math.cos(wx * D[i][0] + wy * D[i][1] + D[i][2]); s /= 3.6; h[y * W + x] = 1 - Math.exp(-s * s * 3.4); }
    for(y = 0; y < H; y++) for(x = 0; x < W; x++){ var p = y * W + x, dx = h[y * W + Math.min(W - 1, x + 1)] - h[y * W + Math.max(0, x - 1)], dy = h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x], l = clamp(0.62 + h[p] * 0.4 - dx * 0.55 - dy * 0.7, 0.2, 1.18), q = p * 4; im.data[q] = clamp(232 * l + 8, 0, 255); im.data[q + 1] = clamp(176 * l, 0, 255); im.data[q + 2] = clamp(170 * l + 4, 0, 255); im.data[q + 3] = 255; }
    c.putImageData(im, 0, 0); return (FOLD = v);
  }
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), LOADED = null, BUST = new Image(); BUST.onload = function(){ if(LOADED) LOADED(); }; BUST.src = BASE + 'bust.webp'; // a drawn person (assets/course/people/, scripts/people/drawn)

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, st: null }, dpr = 1, font = 'sans-serif', bg = null;
    var EX = X.state({ a: -40 }); S.st = EX;

    /* ---- the stage */
    var stage = el('div', 'vf-stage'), head = K.head({ purpose: 'Carry the candle across. Which half of the brain gets it?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'vf-row'), pre = el('div', 'vf-pre'), opt = el('div', 'vf-opt'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases'); opt.setAttribute('role', 'group'); opt.setAttribute('aria-label', 'More');
    var CASES = [['whole', 'Whole brain', {}], ['eye', 'One eye covered', { cover: { R: true } }], ['nerve', 'Nerve cut', { cut: { nerveL: true } }], ['cross', 'Crossing cut', { cut: { cross: true }, a: -75 }], ['bridge', 'Bridge cut', { cut: { bridge: true } }], ['two', 'Two things', { cut: { bridge: true }, b: 40 }]];
    CASES.forEach(function(o){ var b = el('button', 'vf-b', o[1]); b.type = 'button'; b.addEventListener('click', function(){ first(); Object.assign(EX, X.state(Object.assign({ a: -40 }, o[2]))); sync(); restart(); use('case-' + o[0]); tour.did(o[0]); }); pre.appendChild(b); o.b = b; });
    function toggle(t, fn){ var b = el('button', 'vf-t', '<i aria-hidden="true"></i><span>' + t + '</span>'); b.type = 'button'; b.setAttribute('role', 'switch'); b.addEventListener('click', function(){ first(); fn(); sync(); restart(); }); opt.appendChild(b); return b; }
    var tTwo = toggle('Add a boot', function(){ var st = S.st; st.b = st.b == null ? 40 : null; use('boot'); }), tFree = toggle('Eyes may move', function(){ S.st.free = !S.st.free; use('free'); });
    row.appendChild(pre); row.appendChild(opt);
    var scene = el('div', 'vf-scene', '<svg class="vf-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="vf-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'vf-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'vf-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 500); }
    function use(w){ T.event('intropsychology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q) S.q.touched(); }

    /* ---- controls on the picture */
    function put(a){ var q = G ? arc(a) : [0, 0]; return q; }
    function angleAt(x, y, v){ if(!G) return v; var a = Math.atan2((x - G.cx) / G.rx, Math.max(0, G.ey - y) / G.ry) / RAD; if(y > G.ey) a = x < G.cx ? -90 : 90; a = Math.round(a); return clamp(a, -88, 88); }
    function words2(a){ return Math.abs(a) <= X.MID ? 'on the dot' : Math.abs(a) + ' degrees to the ' + (a < 0 ? 'left' : 'right'); }
    var hA = K.handle(layer, { key: 'ips-vf-candle', label: 'The candle, from left to right', value: -40, min: -88, max: 88, step: 2, at: put, dir: function(v){ return v * 0.8; }, pick: angleAt, valuetext: words2, chip: false, onStart: first, onInput: function(v){ S.st.a = v; moved('drag'); } });
    var hB = K.handle(layer, { key: 'ips-vf-boot', label: 'The boot, from left to right', value: 40, min: -88, max: 88, step: 2, at: put, dir: function(v){ return v * 0.8; }, pick: angleAt, valuetext: words2, quiet: true, onStart: first, onInput: function(v){ S.st.b = v; moved('drag'); } });
    var eyes = {}; ['L', 'R'].forEach(function(e){ var b = el('button', 'vf-eye'); b.type = 'button'; b.setAttribute('aria-label', 'Cover the ' + (e === 'L' ? 'left' : 'right') + ' eye'); b.addEventListener('click', function(){ first(); S.st.cover[e] = !S.st.cover[e]; sync(); restart(); use('cover'); tour.did('cover'); }); layer.el.appendChild(b); eyes[e] = b; });
    var SITES = [['nerveL', 'nerve'], ['cross', 'crossing'], ['pathR', 'path'], ['bridge', 'bridge']], cuts = {}, SC = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6.5" r="3"/><circle cx="6" cy="17.5" r="3"/><path d="M8.6 8.2 20 17M8.6 15.8 20 7"/></svg>';
    SITES.forEach(function(q){ var b = el('button', 'vf-cut', SC + '<span></span>'); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st.cut[q[0]] = !S.st.cut[q[0]]; sync(); restart(); use('cut-' + q[0]); tour.did(q[0]); }); layer.el.appendChild(b); cuts[q[0]] = b; b.n = q[1]; });
    function sync(){
      var st = S.st, q = S.q, on = !q || q.p.type === 'set' && !q.done; hA.value(st.a); hB.value(st.b == null ? 40 : st.b); hA.hide(!on); hB.hide(!on || st.b == null);
      hA.knob.setAttribute('aria-label', X.cap(X.the(st.item)) + ', from left to right');
      ['L', 'R'].forEach(function(e){ eyes[e].hidden = !on; eyes[e].setAttribute('aria-pressed', st.cover[e] ? 'true' : 'false'); });
      SITES.forEach(function(x){ var b = cuts[x[0]], y = st.cut[x[0]]; b.hidden = !on; b.classList.toggle('is-on', y); b.lastChild.textContent = (y ? 'mend ' : 'cut ') + b.n; b.setAttribute('aria-label', (y ? 'Mend' : 'Cut') + ': ' + X.PLACE[x[0]]); });
      tTwo.setAttribute('aria-checked', st.b != null ? 'true' : 'false'); tFree.setAttribute('aria-checked', st.free ? 'true' : 'false');
      CASES.forEach(function(o){ var z = X.state(Object.assign({ a: -40 }, o[2])), y = JSON.stringify([z.cut, z.cover, z.b != null]) === JSON.stringify([st.cut, st.cover, st.b != null]) && !st.free; o.b.setAttribute('aria-pressed', y ? 'true' : 'false'); });
    }

    /* ================================================================ layout */
    var G = null; LOADED = function(){ if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; }
    function secret(){ var q = S.q; return !!q && !q.done && !q.p.hide; } // the answer may not be on the picture yet
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var w = scene.clientWidth || vw;
      scene.style.height = (w < 620 ? Math.round(w * 1.06) + (secret() ? 0 : 236) : w < 780 ? Math.round(w * 0.82) + (secret() ? 0 : 290) : 560) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var nar = W < 620, g = { W: W, H: H, nar: nar }, stk = W < 780, side = stk ? !secret() : true; g.stk = stk; g.pw = stk ? W : side ? Math.round(W * (W > 1000 ? 0.6 : 0.58)) : W; g.ph = stk && side ? H - (nar ? 236 : 290) : H;
      var k = g.k = Math.min(g.pw / (nar ? 384 : 700), g.ph / (nar ? 407 : 630)); // everything about the head scales with k
      if(nar) k = g.k = k * 0.66; g.cx = g.pw / 2; g.rx = Math.min(g.pw / 2 - (nar ? 27 : 36), 400 * k); g.ob = clamp(66 * k, nar ? 44 : 46, 70); var top = g.ob + (nar ? 14 : 22); var hh = (nar ? 317 : 325) * k; g.ey = nar ? Math.round(g.ph * 0.415) : clamp(g.ph - 42 * k - hh, top + 120 * k, top + g.rx * 0.8); g.back = Math.min(g.ph - 30 * (nar ? 1 : k), g.ey + hh); g.ry = Math.max(40, g.ey - top);
      g.R = 34 * k; g.ex = 64 * k; g.cyx = g.ey + 112 * k; g.hw = 158 * k; g.b0 = g.ey + 40 * k; g.b1 = g.back - 16 * k; g.br = g.cyx + (g.b1 - g.cyx) * 0.4; g.pn = side ? stk ? [0, g.ph, W, H - g.ph] : [g.pw, 0, W - g.pw, H] : null;
      G = g; bg = null; ways(); place(); hA.place(); hB.place(); if(cue.active()) cue.place(); paint();
    }
    function arc(a){ return [G.cx + G.rx * Math.sin(a * RAD), G.ey - G.ry * Math.cos(a * RAD)]; }
    function lamp(a){ var p = arc(a); return [p[0], p[1] - G.ob * 0.62]; } // the thing stands on its knob: where its light leaves
    function eyeAt(e){ return [G.cx + (e === 'L' ? -1 : 1) * G.ex, G.ey]; }
    function place(){
      ['L', 'R'].forEach(function(e){ var p = eyeAt(e), r = Math.max(22, G.R * 1.15); eyes[e].style.cssText = 'left:' + (p[0] - r) + 'px;top:' + (p[1] - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px'; });
      var W = G.nar ? 66 : G.pw < 560 ? 130 : 146, h = G.nar ? 46 : 40, L = G.nar ? 4 : Math.max(8, G.cx - G.hw - W - 34 * G.k), R = G.nar ? G.pw - W - 4 : Math.min(G.pw - W - 8, G.cx + G.hw + 34 * G.k), y1 = G.nar ? G.ey + 34 : G.cyx - 30, y2 = G.nar ? y1 + 60 : G.br + 6;
      G.pill = { nerveL: [L, y1], bridge: [L, y2], cross: [R, y1], pathR: [R, y2], w: W, h: h }; SITES.forEach(function(q){ var p = G.pill[q[0]]; cuts[q[0]].style.cssText = 'left:' + p[0] + 'px;top:' + p[1] + 'px;width:' + W + 'px;height:' + h + 'px'; });
    }
    /* the ways of the fibers: from each eye to each hemisphere, as lists of points */
    var WAY = {};
    function smooth(P){ var o = [], i, t; for(i = 0; i < P.length - 1; i++){ var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for(t = 0; t < 1; t += 0.0625){ var u = t * t, v = u * t; o.push([0, 1].map(function(k){ return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v); })); } } o.push(P[P.length - 1]); return o; }
    function long(P){ var l = [0], i; for(i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); P.len = l; P.all = l[l.length - 1]; return P; }
    function at(P, u){ var d = clamp(u, 0, 1) * P.all, i = 1; while(i < P.length - 1 && P.len[i] < d) i++; var t = (d - P.len[i - 1]) / Math.max(0.001, P.len[i] - P.len[i - 1]); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; }
    function ways(){
      var k = G.k, cX = G.cx, cy = G.cyx; WAY = {}; ['L', 'R'].forEach(function(e){ ['L', 'R'].forEach(function(h){
        var d = h === 'R' ? 1 : -1, s = e === 'R' ? 1 : -1, E = [cX + s * G.ex + d * 4.5 * k, G.ey + G.R * 0.98], same = e === h, o = same ? 5 * k : -5 * k, P = [E, [cX + s * 44 * k + d * 4 * k, G.ey + 74 * k]];
        if(same) P.push([cX + d * 19 * k, cy], [cX + d * 38 * k, cy + 32 * k]); else P.push([cX + s * 11 * k, cy - 8 * k], [cX + d * 11 * k, cy + 9 * k], [cX + d * 29 * k, cy + 36 * k]);
        P.push([cX + d * (72 * k + o), cy + 58 * k], [cX + d * (104 * k + o), mix(cy + 58 * k, G.b1, 0.42)], [cX + d * (78 * k + o), mix(cy + 58 * k, G.b1, 0.78)], [cX + d * (30 * k + o * 0.6), G.b1 - 30 * k]); WAY[e + h] = long(smooth(P)); }); });
      function frac(P, y){ for(var i = 0; i < P.length; i++) if(P[i][1] >= y) return P.len[i] / P.all; return 1; }
      G.cutAt = { nerve: function(e, h){ return frac(WAY[e + h], G.ey + 78 * k); }, cross: function(e, h){ return frac(WAY[e + h], cy); }, path: function(e, h){ return frac(WAY[e + h], cy + 44 * k); } };
      G.span = []; for(var i = -1; i <= 1; i++) G.span.push(long([[cX + 62 * k, G.br + i * 8 * k - 8 * k * 0], [cX, G.br + i * 8 * k + 5 * k], [cX - 62 * k, G.br + i * 8 * k]]));
    }
    function cutPos(id){ var P = WAY.LR, c = G.cutAt; return id === 'nerveL' ? [mix(at(WAY.LL, c.nerve('L', 'L'))[0], at(P, c.nerve('L', 'R'))[0], 0.5), G.ey + 78 * G.k] : id === 'nerveR' ? [2 * G.cx - cutPos('nerveL')[0], G.ey + 78 * G.k] : id === 'cross' ? [G.cx, G.cyx] : id === 'bridge' ? [G.cx, G.br] : (function(){ var a = at(WAY.RR, c.path('R', 'R')), b = at(P, c.path('L', 'R')), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return id === 'pathR' ? m : [2 * G.cx - m[0], m[1]]; })(); }

    /* ================================================================ time */
    var F = { t: END, fog: null, sig: '', snip: {} }, raf = 0, last = 0, now0 = 0, seen = true;
    function sig(){ var st = S.st, o = X.out(st); return JSON.stringify([st.item, st.item2, st.cover, st.cut, st.free, o.a.eyes, o.a.hemi, o.b && [o.b.eyes, o.b.hemi]]); }
    function still(){ return secret() || S.q && S.q.p.hide && !S.q.done; }
    function restart(){ F.sig = sig(); F.t = K.reduced() ? END : 0; words(); fogTo(K.reduced()); paint(); run(); }
    function moved(w){ if(sig() !== F.sig) restart(); else paint(); if(w && !moved.said){ moved.said = 1; use(w); tour.did('candle'); } }
    function gaze(){ // where the eyes point, in degrees: the dot, or with free eyes to and fro past the things on the desk
      var st = S.st; if(!st.free || still()) return 0; var b = st.b == null ? st.a : st.b, m = (st.a + b) / 2, w = Math.abs(st.a - b) / 2 + X.SWEEP; if(K.reduced()){ var o = X.look(st, st.a); return m + (o.hemi.R ? 1 : -1) * w; } return m + Math.sin(now0 * 1.5) * w;
    }
    function goalFog(){ return ['both', 'L', 'R'].map(function(e){ return X.field(S.st, e).map(function(v){ return v ? 0 : 1; }); }); }
    function fogTo(now){ var g = goalFog(); if(!F.fog || now) F.fog = g; F.want = g; }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ F.t = END; fogTo(true); paint(); words(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; var was = F.t >= ACROSS + 0.35; if(!still()) F.t = Math.min(END, F.t + dt); if(!was && F.t >= ACROSS + 0.35) words();
      F.fog.forEach(function(r, i){ r.forEach(function(v, j){ r[j] = v + clamp(F.want[i][j] - v, -dt * 2.6, dt * 2.6); }); }); X.CUTS.forEach(function(c){ var v = F.snip[c] || 0; F.snip[c] = v + clamp((S.st.cut[c] ? 1 : 0) - v, -dt * 4, dt * 4); });
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function arrived(){ return F.t >= ACROSS + 0.35; }
    function words(){
      var hid = still(), st = S.st; cv.setAttribute('aria-label', 'A person seen from above looks at a dot. ' + X.cap(X.ITEMS[st.item]) + ' stands ' + words2(st.a) + '.' + (st.b != null ? ' ' + X.cap(X.ITEMS[st.item2]) + ' stands ' + words2(st.b) + '.' : '') + (hid ? '' : ' ' + X.sentence(st).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1')) + (S.q && S.q.p.hide ? ' ' + views() : '')); if(S.q) return;
      if(!arrived()){ cause.say('The light is on its way.'); return; } cause.say(X.sentence(st)); say(cause.el.textContent);
    }
    function views(){ return ['L', 'R'].map(function(e){ var f = X.field(S.st, e), n = e === 'L' ? 'left' : 'right', a = f[1] || f[0], b = f[2] || f[3], full = X.field(X.state(), e), same = f.every(function(v, i){ return v === full[i]; }); return 'The ' + n + ' eye alone sees ' + (same ? 'all it should' : !a && !b ? 'nothing' : a ? 'only the left side' : 'only the right side') + '.'; }).join(' '); }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function tagAt(c, t, x, y, px, col, al, bgc){ var w = wid(c, t, px) + px * 1.1, h = px * 1.65, x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; rr(c, x0, y - h / 2, w, h, h / 2, bgc || 'rgba(255,253,246,.96)'); text(c, t, x0 + px * 0.55, y + 0.6, px, col); return [x0, y - h / 2, w, h]; }
    function hemiPath(c, d){ // one hemisphere from above: d 1 right, -1 left
      var x = G.cx, w = G.hw * 0.93, a = G.b0, b = G.b1, h = b - a; c.beginPath(); c.moveTo(x + d * 3 * G.k, a + h * 0.1); c.bezierCurveTo(x + d * w * 0.16, a - h * 0.03, x + d * w * 0.62, a - h * 0.02, x + d * w * 0.84, a + h * 0.2); c.bezierCurveTo(x + d * w * 1.06, a + h * 0.42, x + d * w * 1.03, a + h * 0.72, x + d * w * 0.72, a + h * 0.9); c.bezierCurveTo(x + d * w * 0.5, a + h * 1.02, x + d * w * 0.12, a + h * 1.02, x + d * 3 * G.k, a + h * 0.95); c.closePath();
    }
    function headPath(c, g){ var x = G.cx, w = G.hw + g, y0 = G.ey - G.R * 0.42 - g, y1 = G.back + g; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + w * 0.72, y0, x + w * 0.98, y0 + (y1 - y0) * 0.24, x + w, y0 + (y1 - y0) * 0.52); c.bezierCurveTo(x + w * 1.02, y0 + (y1 - y0) * 0.86, x + w * 0.55, y1, x, y1); c.bezierCurveTo(x - w * 0.55, y1, x - w * 1.02, y0 + (y1 - y0) * 0.86, x - w, y0 + (y1 - y0) * 0.52); c.bezierCurveTo(x - w * 0.98, y0 + (y1 - y0) * 0.24, x - w * 0.72, y0, x, y0); c.closePath(); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, k = G.k, i, g, x = G.cx; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, G.ph); g.addColorStop(0, '#33485E'); g.addColorStop(1, '#22313F'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, G.pw, G.ph); c.clip(); // floor boards in evening light
      for(i = 0; i * 34 < G.pw + 34; i++){ box(c, i * 34, 0, 33, G.ph, 'rgba(255,255,255,' + (0.015 + rnd(i, 1) * 0.035) + ')'); for(var j = 0; j < 4; j++) box(c, i * 34, (rnd(i, j + 4) + j) * G.ph / 4, 33, 1.4, 'rgba(0,0,0,.22)'); }
      // the curved desk with its two runners: blue for the left side of the view, gold for the right
      var w0 = (G.nar ? 25 : 34), dk = function(a, col){ c.beginPath(); c.ellipse(x, G.ey, G.rx + a, G.ry + a * (G.nar ? 0.8 : 0.9), 0, Math.PI, 0); c.lineTo(x + G.rx - a, G.ey); c.ellipse(x, G.ey, Math.max(1, G.rx - a), Math.max(1, G.ry - a * 0.9), 0, 0, Math.PI, true); c.closePath(); c.fillStyle = col; c.fill(); };
      c.save(); c.translate(0, 9); dk(w0, 'rgba(8,14,22,.4)'); c.restore(); dk(w0, '#7C5230'); dk(w0 - 3, '#A87444'); dk(w0 - 9, '#8D5E35'); c.save(); c.beginPath(); c.rect(0, 0, x, G.H); c.clip(); dk(w0 - 11, '#3C78B8'); c.restore(); c.save(); c.beginPath(); c.rect(x, 0, G.W, G.H); c.clip(); dk(w0 - 11, '#D79B24'); c.restore();
      var d0 = arc(0); dot(c, d0[0], d0[1], 9, 9, '#1B2230'); dot(c, d0[0], d0[1], 5, 5, '#fff');
      // shoulders behind the head, then ears and nose
      c.beginPath(); c.ellipse(x, G.back + 6 * k, G.hw * 1.65, 74 * k, 0, 0, 7); g = c.createLinearGradient(0, G.back - 66 * k, 0, G.back + 70 * k); g.addColorStop(0, '#4C8E77'); g.addColorStop(1, '#2C5C4B'); c.fillStyle = g; c.fill(); if(G.ph > G.back + 10 * k) c.fillRect(x - G.hw * 1.65, G.back + 6 * k, G.hw * 3.3, G.ph - G.back);
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 22 * k; c.shadowOffsetY = 8 * k; headPath(c, 0); c.fillStyle = '#E3AD88'; c.fill(); c.restore();
      [-1, 1].forEach(function(d){ dot(c, x + d * (G.hw + 5 * k), G.ey + (G.back - G.ey) * 0.42, 12 * k, 27 * k, '#D79C77'); dot(c, x + d * (G.hw + 7 * k), G.ey + (G.back - G.ey) * 0.42, 5 * k, 16 * k, '#B97B58'); });
      c.beginPath(); c.moveTo(x - 21 * k, G.ey - G.R * 0.3); c.quadraticCurveTo(x - 13 * k, G.ey - 52 * k, x, G.ey - 56 * k); c.quadraticCurveTo(x + 13 * k, G.ey - 52 * k, x + 21 * k, G.ey - G.R * 0.3); c.closePath(); g = c.createLinearGradient(x - 20 * k, 0, x + 20 * k, 0); g.addColorStop(0, '#CF9570'); g.addColorStop(0.45, '#F0C09C'); g.addColorStop(1, '#D79D78'); c.fillStyle = g; c.fill();
      if(S.q && S.q.p.hide && !S.q.done){ // the head closed: hair from above
        c.save(); headPath(c, 3 * k); c.clip(); box(c, 0, G.ey + 26 * k, W, G.H, '#4A3527'); c.lineCap = 'round'; for(i = 0; i < 260; i++){ var a = -Math.PI * 1.12 + rnd(i, 3) * Math.PI * 3.3, r0 = rnd(i, 5) * 0.75, y0 = mix(G.b0, G.b1, 0.52); c.beginPath(); c.moveTo(x + Math.cos(a) * G.hw * r0, y0 + Math.sin(a) * (G.b1 - G.b0) * 0.5 * r0); c.quadraticCurveTo(x + Math.cos(a + 0.12) * G.hw * (r0 + 0.18), y0 + Math.sin(a + 0.12) * (G.b1 - G.b0) * 0.5 * (r0 + 0.18), x + Math.cos(a + 0.2) * G.hw * (r0 + 0.42), y0 + Math.sin(a + 0.2) * (G.b1 - G.b0) * 0.5 * (r0 + 0.42)); c.lineWidth = 2.4 * k; c.strokeStyle = i % 3 ? 'rgba(30,18,10,.4)' : 'rgba(150,112,80,.4)'; c.stroke(); } c.restore(); text(c, '?', x, mix(G.b0, G.b1, 0.52), 92 * k, 'rgba(255,248,230,.95)', 'center');
      } else {
        headPath(c, -8 * k); c.fillStyle = '#F2E6CF'; c.fill(); headPath(c, -15 * k); c.fillStyle = '#5B2B33'; c.fill();
        [-1, 1].forEach(function(d){ c.save(); hemiPath(c, d); c.clip(); c.drawImage(folds(), G.cx + (d > 0 ? 0 : -G.hw), G.b0 - 6 * k, G.hw, G.b1 - G.b0 + 12 * k); g = c.createRadialGradient(x + d * G.hw * 0.42, mix(G.b0, G.b1, 0.45), G.hw * 0.2, x + d * G.hw * 0.45, mix(G.b0, G.b1, 0.5), G.hw * 1.05); g.addColorStop(0, 'rgba(255,240,230,.2)'); g.addColorStop(0.55, 'rgba(120,40,50,0)'); g.addColorStop(1, 'rgba(80,16,34,.62)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); hemiPath(c, d); c.lineWidth = 1.6 * k; c.strokeStyle = 'rgba(90,30,40,.8)'; c.stroke(); });
        // the bridge: a pale band of fibers through the gap
        c.beginPath(); c.roundRect(x - 62 * k, G.br - 17 * k, 124 * k, 34 * k, 15 * k); c.fillStyle = 'rgba(70,20,32,.45)'; c.fill(); c.beginPath(); c.roundRect(x - 58 * k, G.br - 14 * k, 116 * k, 28 * k, 12 * k); c.fillStyle = '#F6E4C8'; c.fill(); for(i = -5; i <= 5; i++) line(c, [[x - 52 * k, G.br + i * 2.3 * k], [x + 52 * k, G.br + i * 2.3 * k]], 0.9 * k, i % 2 ? 'rgba(170,120,80,.5)' : 'rgba(255,255,255,.7)');
        // the paths: a pale sheath, the fibers of each side of the view inside
        ['LL', 'RR', 'LR', 'RL'].forEach(function(n){ line(c, WAY[n], 10.5 * k, 'rgba(70,20,32,.5)'); }); ['LL', 'RR', 'LR', 'RL'].forEach(function(n){ line(c, WAY[n], 8 * k, '#F4E3CC'); }); ['LL', 'RR', 'LR', 'RL'].forEach(function(n){ line(c, WAY[n], 4.6 * k, n[1] === 'R' ? '#8FBDEB' : '#F2CE7E'); });
      }
      c.restore(); if(G.pn) panelBg(c); return v;
    }
    function panelBg(c){ var P = G.pn, g = c.createLinearGradient(P[0], 0, P[0] + P[2], 0); g.addColorStop(0, '#EFE4D0'); g.addColorStop(1, '#F7EFDF'); c.fillStyle = g; c.fillRect(P[0], P[1], P[2], P[3]); if(G.stk) box(c, 0, P[1], P[2], 4, '#8C6F52'); else box(c, P[0], 0, 5, P[3], '#8C6F52'); }
    /* an eye from above: white, iris, lens, and the two halves of its retina */
    function eyeball(c, e){
      var p = eyeAt(e), R = G.R, d0 = arc(0), gz = Math.atan2(d0[1] - p[1], d0[0] - p[0]), st = S.st, k = G.k; if(st.free && !still()){ var q = arc(gaze()); gz = clamp(Math.atan2(q[1] - p[1], q[0] - p[0]), -Math.PI * 0.82, -Math.PI * 0.18); }
      c.save(); c.translate(p[0], p[1]); dot(c, 0, 3 * k, R * 1.06, R * 1.06, 'rgba(60,20,20,.35)'); c.rotate(gz + Math.PI / 2); var g = c.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#DCD6CC'); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = g; c.fill();
      [[Math.PI * 0.5, Math.PI * 0.98, GOLD], [Math.PI * 0.02, Math.PI * 0.5, BLUE]].forEach(function(q){ c.beginPath(); c.arc(0, 0, R * 0.87, q[0], q[1]); c.lineWidth = R * 0.17; c.lineCap = 'butt'; c.strokeStyle = q[2]; c.stroke(); });
      c.beginPath(); c.ellipse(0, -R * 0.86, R * 0.5, R * 0.26, 0, 0, 7); c.fillStyle = 'rgba(190,225,240,.85)'; c.fill(); c.beginPath(); c.ellipse(0, -R * 0.68, R * 0.5, R * 0.13, 0, 0, 7); c.fillStyle = '#5E7F3C'; c.fill(); c.beginPath(); c.ellipse(0, -R * 0.68, R * 0.2, R * 0.12, 0, 0, 7); c.fillStyle = '#12151C'; c.fill(); c.beginPath(); c.ellipse(0, -R * 0.46, R * 0.32, R * 0.14, 0, 0, 7); c.fillStyle = 'rgba(214,236,246,.95)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(90,120,140,.6)'; c.stroke(); c.restore();
      if(st.cover[e]) patch(c, p[0], p[1] - R * 0.55, R); return gz;
    }
    function patch(c, x, y, R){ c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-R * 1.18, R * 0.1); c.bezierCurveTo(-R * 0.9, -R * 0.75, R * 0.9, -R * 0.75, R * 1.18, R * 0.1); c.bezierCurveTo(R * 0.7, -R * 0.02, -R * 0.7, -R * 0.02, -R * 1.18, R * 0.1); c.closePath(); c.fillStyle = '#14181F'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5A6472'; c.stroke(); c.restore(); }
    function col(a){ return a < 0 ? BLUE : GOLD; }
    function rays(c, k, a, L, gz){ // the light of one thing into the eyes that catch it
      var p = lamp(a), u = clamp(F.t / EYE, 0, 1), m = Math.abs(a) <= X.MID; ['L', 'R'].forEach(function(e){
        if(S.st.cover[e] || !S.st.free && !L.eyes[e]) { if(S.st.cover[e] || S.st.free) { if(!S.st.cover[e]) return; var b = eyeAt(e), v = [b[0], b[1] - G.R * 0.95]; if(Math.abs(a) <= X.NOSE || (a < 0) === (e === 'L')) line(c, [p, [mix(p[0], v[0], u), mix(p[1], v[1], u)]], 2.6, 'rgba(255,214,120,.5)', [6, 6]); } return; }
        var E = eyeAt(e), n = [E[0] + Math.cos(gz[e]) * G.R * 0.42, E[1] + Math.sin(gz[e]) * G.R * 0.42], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy), w = [dx / l, dy / l], bx = n[0] - E[0], by = n[1] - E[1], B = bx * w[0] + by * w[1], C = bx * bx + by * by - Math.pow(G.R * 0.86, 2), t = -B + Math.sqrt(Math.max(0, B * B - C)), hit = [n[0] + w[0] * t, n[1] + w[1] * t], full = l + t, end = [p[0] + w[0] * full * u, p[1] + w[1] * full * u];
        line(c, [p, end], 6.5, 'rgba(255,226,140,.28)'); line(c, [p, end], 2.4, '#FFE7A0'); if(u >= 1){ glow(c, hit[0], hit[1], G.R * 0.42, 'rgba(255,240,170,A)', 0.95); dot(c, hit[0], hit[1], Math.max(2.4, 3.4 * G.k), null, '#fff'); } }); }
    function pulses(c, L){ // along the fibers: beads in the color of their side of the view
      var done = {}; L.fibers.forEach(function(f){ var id = f.eye + f.hemi + f.cut; if(done[id]) return; done[id] = 1; var P = WAY[f.eye + f.hemi], stop = f.cut ? G.cutAt[f.cut === 'cross' ? 'cross' : f.cut.slice(0, -1)](f.eye, f.hemi) - 0.02 : 1, C = f.hemi === 'R' ? BLUE : GOLD, front = clamp((F.t - EYE) / (BRAIN - EYE), 0, 1); if(front <= 0) return; var lim = Math.min(stop, front), i, Q = [], n = 40; for(i = 0; i <= n; i++) Q.push(at(P, lim * i / n)); line(c, Q, 5.4 * G.k, C); n = Math.round(P.all / (26 * G.k)); for(i = 0; i < n; i++){ var u = ((K.reduced() ? 0.5 : now0 * 0.32) + i / n) % 1; if(u > lim) continue; var q = at(P, u); dot(c, q[0], q[1], 4.6 * G.k, null, '#fff'); dot(c, q[0], q[1], 2.9 * G.k, null, C === BLUE ? BLUED : '#C77F00'); } if(f.cut && front >= stop){ var z = at(P, stop); glow(c, z[0], z[1], 13 * G.k, 'rgba(255,90,70,A)', 0.8); } });
    }
    function token(c, k, x, y, r, a){ if(a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a * 1.5); c.translate(x, y); var z = 0.6 + 0.4 * ease(a); c.scale(z, z); dot(c, 0, 3, r * 1.02, r * 1.02, 'rgba(40,10,20,.4)'); dot(c, 0, 0, r, r, '#FFFDF6'); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); thing(c, k, 0, 0, r * 1.22); c.restore(); }
    function brainNow(c, o){
      var hot = { L: 0, R: 0 }, st = S.st, all = [[st.item, o.a]].concat(o.b ? [[st.item2, o.b]] : []), b = ease((F.t - BRAIN + 0.1) / 0.35), x2 = ease((F.t - BRAIN) / (ACROSS - BRAIN)); all.forEach(function(q){ ['L', 'R'].forEach(function(h){ if(q[1].hemi[h]) hot[h] = b; }); });
      ['L', 'R'].forEach(function(h){ if(!hot[h]) return; var d = h === 'R' ? 1 : -1; c.save(); hemiPath(c, d); c.globalAlpha = hot[h]; c.fillStyle = h === 'R' ? 'rgba(47,134,224,.42)' : 'rgba(240,174,31,.42)'; c.fill(); c.lineWidth = 4 * G.k; c.strokeStyle = h === 'R' ? '#9CD0FF' : '#FFE08A'; c.stroke(); c.restore(); }); return { b: b, x: x2, all: all };
    }
    function tokens(c, z){ // what each hemisphere knows: its own things at once, the other side's once they have come over the bridge
      var r = (G.nar ? 25 : 27) * G.k, n = { L: 0, R: 0 }, st = S.st, y = G.br + (G.b1 - G.br) * 0.4; if(!st.cut.bridge) z.all.forEach(function(q){ ['L', 'R'].forEach(function(h){ if(!q[1].hemi[h] || q[1].hemi[h === 'L' ? 'R' : 'L']) return; if(F.t <= BRAIN) return; var d = h === 'R' ? 0 : 1; G.span.forEach(function(P, i){ for(var j = 0; j < 4; j++){ var u = ((K.reduced() ? 0.3 : now0 * 0.7) + j / 4 + i * 0.09) % 1; if(u > z.x) continue; var p = at(P, d ? 1 - u : u); dot(c, p[0], p[1], 3.8 * G.k, null, h === 'R' ? BLUE : '#D98C00'); } }); }); });
      z.all.forEach(function(q){ ['R', 'L'].forEach(function(h){ if(!q[1].know[h]) return; var d = h === 'R' ? 1 : -1, own = q[1].hemi[h], a = own ? z.b : ease((F.t - ACROSS + 0.1) / 0.3), i = n[h]++; token(c, q[0], G.cx + d * (48 + i * 0) * G.k, y + (i ? -1 : 0) * 0 + i * r * 2.15 - (z.all.length > 1 ? r * 0.75 : 0), r, a); }); });
    }
    function gap(c, id){ var v = F.snip[id] == null ? S.st.cut[id] ? 1 : 0 : F.snip[id]; if(K.reduced()) v = S.st.cut[id] ? 1 : 0; if(v <= 0.01) return; var p = cutPos(id), k = G.k, vert = id === 'cross' || id === 'bridge', L = (id === 'cross' ? 26 : id === 'bridge' ? 27 : 19) * k, a = vert ? 0 : id === 'pathR' ? 0.75 : id === 'pathL' ? -0.75 : Math.PI / 2 + (id === 'nerveL' ? -0.25 : 0.25); c.save(); c.translate(p[0], p[1]); c.rotate(id === 'pathR' ? -0.5 : id === 'pathL' ? 0.5 : a); c.scale(1, v); c.beginPath(); c.moveTo(0, -L); c.quadraticCurveTo(7 * k, 0, 0, L); c.quadraticCurveTo(-7 * k, 0, 0, -L); c.fillStyle = '#4A1520'; c.lineWidth = 3.4 * k; c.strokeStyle = RED; c.fill(); c.stroke(); c.restore(); }
    function leader(c, id){ var q = G.pill[id], p = cutPos(id), left = q[0] < G.cx, x0 = left ? q[0] + q.w0 : q[0], y0 = q[1] + G.pill.h / 2; x0 = left ? q[0] + G.pill.w : q[0]; line(c, [[x0, y0], [p[0], p[1]]], 4, 'rgba(20,24,34,.55)'); line(c, [[x0, y0], [p[0], p[1]]], 1.8, '#FFF9EA'); dot(c, p[0], p[1], 4.4, null, '#FFF9EA'); dot(c, p[0], p[1], 2.6, null, INK); }

    /* ---- the panel: what the eyes give, what is said, what is drawn */
    function viewAt(c, R, e, fog){ // a window on the room, 180 degrees wide
      var x = R[0], y = R[1], w = R[2], h = R[3], X1 = function(a){ return x + (a + 90) / 180 * w; }, turn = gaze(), X0 = function(a){ return X1(a - turn); }, st = S.st, i; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.clip(); var g = c.createLinearGradient(0, y, 0, y + h * 0.72); g.addColorStop(0, '#5F87A6'); g.addColorStop(1, '#8FB1C7'); c.fillStyle = g; c.fillRect(x, y, w, h);
      for(i = 0; i < 9; i++) box(c, x + i * w / 9, y, 1.2, h * 0.7, 'rgba(255,255,255,.12)'); [[-62, 26], [62, 26]].forEach(function(q){ var a = X0(q[0] - 12), b = X0(q[0] + 12); box(c, a - 2, y + h * 0.1, b - a + 4, h * 0.44, '#F3EAD8'); box(c, a + 1, y + h * 0.13, b - a - 2, h * 0.38, q[0] < 0 ? '#22395C' : '#4D7E52'); if(q[0] < 0) dot(c, (a + b) / 2, y + h * 0.27, h * 0.07, null, '#FBEFC2'); else dot(c, (a + b) / 2, y + h * 0.42, (b - a) * 0.3, h * 0.14, '#A9CF7F'); });
      box(c, x, y + h * 0.7, w, h * 0.3, '#8D5E35'); box(c, x, y + h * 0.76, w, h * 0.24, '#3C78B8'); box(c, X0(0), y + h * 0.76, w * 2, h * 0.24, '#D79B24'); box(c, x, y + h * 0.7, w, 2, '#5E3C20'); dot(c, X0(0), y + h * 0.5, Math.max(3, h * 0.045), null, '#1B2230'); dot(c, X0(0), y + h * 0.5, Math.max(1.6, h * 0.024), null, '#fff');
      [[st.item, st.a]].concat(st.b != null ? [[st.item2, st.b]] : []).forEach(function(q){ var u = h * 0.5, z = turn ? X0(q[1]) : clamp(X0(q[1]), x + u * 0.36, x + w - u * 0.36); if(q[0] === 'candle') glow(c, z, y + h * 0.4, h * 0.42, 'rgba(255,214,120,A)', 0.6); thing(c, q[0], z, y + h * 0.58, u); });
      [[-90, -60], [-60, 0], [0, 60], [60, 90]].forEach(function(q, j){ var v = fog[j]; if(v <= 0) return; var a = X1(q[0]), b = X1(q[1]); c.globalAlpha = v; box(c, a - 0.5, y, b - a + 1, h, '#565E69'); c.globalAlpha = v * 0.5; for(i = 0; i < 8; i++) line(c, [[a + i * (b - a) / 7 - 14, y + h], [a + i * (b - a) / 7 + 14, y]], 1, 'rgba(255,255,255,.12)'); c.globalAlpha = 1; });
      if(e !== 'both' && !st.cover[e]){ var s = e === 'L' ? 1 : -1, nx = X1(s * 60), ed = X1(s * 90); c.beginPath(); c.moveTo(ed, y + h * 0.12); c.quadraticCurveTo(nx + s * w * 0.03, y + h * 0.3, nx, y + h * 0.62); c.quadraticCurveTo(nx - s * w * 0.012, y + h * 0.86, nx + s * w * 0.03, y + h); c.lineTo(ed, y + h); c.closePath(); g = c.createLinearGradient(nx, 0, ed, 0); g.addColorStop(0, '#C98F6B'); g.addColorStop(1, '#8E5B40'); c.fillStyle = g; c.fill(); }
      c.restore(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.lineWidth = 3; c.strokeStyle = '#6E5236'; c.stroke();
    }
    function wrap(c, t, px, w){ c.font = '900 ' + px + 'px ' + font; var o = [], l = ''; t.split(' ').forEach(function(z){ var n = l ? l + ' ' + z : z; if(c.measureText(n).width > w && l){ o.push(l); l = z; } else l = n; }); o.push(l); return o; }
    function panel(c, o){
      var P = G.pn, nar = G.nar, stk = G.stk, pad = nar ? 8 : 18, x = P[0] + pad + (nar ? 0 : 4), w = P[2] - pad * 2 - (nar ? 0 : 4), y = P[1] + (nar ? 10 : 14), px = nar ? 12 : W3(14.5), sec = secret(), fog = F.fog, gp = nar ? 6 : 12, st = S.st; function W3(v){ return w < 330 ? 12.5 : v; }
      var hb, hs; if(stk){ var tw = (w - gp * 2) / 3; hs = nar ? 74 : 96; [['both', 'Both eyes', 0], ['L', 'Left eye alone', 1], ['R', 'Right eye alone', 2]].forEach(function(q){ var r = [x + q[2] * (tw + gp), y + 17, tw, hs]; text(c, q[1], r[0] + tw / 2, y + 6, w < 330 ? 10.5 : nar ? 12 : 14, INK, 'center'); viewAt(c, r, q[0], fog[q[2]]); if(st.cover[q[0]]) tagAt(c, 'covered', r[0] + tw / 2, r[1] + hs / 2, 11, INK); }); y += hs + 26; }
      else { hb = Math.min(w * 0.46, (P[3] - 60) * 0.3); hs = Math.min(w * 0.23, (P[3] - 60) * 0.19); if(sec){ curtain(c, [x, y + 22, w, hb]); curtain(c, [x, y + 52 + hb, (w - gp) / 2, hs]); curtain(c, [x + (w + gp) / 2, y + 52 + hb, (w - gp) / 2, hs]); } else { viewAt(c, [x, y + 22, w, hb], 'both', fog[0]); viewAt(c, [x, y + 52 + hb, (w - gp) / 2, hs], 'L', fog[1]); viewAt(c, [x + (w + gp) / 2, y + 52 + hb, (w - gp) / 2, hs], 'R', fog[2]); ['L', 'R'].forEach(function(e, i){ if(st.cover[e]) tagAt(c, 'covered', x + (w + gp) / 2 * i + (w - gp) / 4, y + 52 + hb + hs / 2, 13, INK); }); }
        text(c, 'What both eyes see together', x, y + 9, px, INK); text(c, 'Left eye alone', x, y + 39 + hb, px, INK); text(c, 'Right eye alone', x + (w + gp) / 2, y + 39 + hb, px, INK); y += hb + hs + 66; }
      // the left hand and its paper, then the speaker
      var H = P[1] + P[3] - y - (nar ? 6 : 10), lw = Math.round(w * (nar ? 0.4 : 0.42)), know = !sec, t = !know ? 0 : still() ? END : F.t; var py = y + (nar ? 16 : 24), ph = H - (nar ? 16 : 24), pg; ph = Math.min(ph, lw * 1.12); pg = [x, py, lw, ph];
      text(c, 'Left hand draws', x, y + (nar ? 5 : 8), px, INK); c.save(); c.shadowColor = 'rgba(60,40,20,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; rr(c, pg[0], pg[1], pg[2], pg[3], 4, '#FFFEF8'); c.restore(); c.save(); c.beginPath(); c.rect(pg[0], pg[1], pg[2], pg[3]); c.clip(); var dr = know ? o.draws : [], u = clamp((t - ACROSS) / (END - ACROSS), 0, 1), sz = Math.min(ph * 0.68, lw * (dr.length > 1 ? 0.42 : 0.6)), tip = null; dr.forEach(function(k, i){ var q = [x + lw * (dr.length > 1 ? 0.27 + i * 0.44 : 0.52), py + ph * 0.44], v = clamp(u * dr.length - i, 0, 1); sketch(c, k, q[0], q[1], sz, v); if(v > 0 && v < 1) tip = [q[0] - sz * 0.3 + Math.sin(now0 * 9) * sz * 0.2 + v * sz * 0.4, q[1] + Math.cos(now0 * 7) * sz * 0.25]; });
      hand(c, tip || [x + lw * 0.2, py + ph * 0.86], Math.min(1, ph / 150) * (nar ? 0.95 : 1)); c.restore();
      var bx = x + lw + gp, bw = w - lw - gp, bh = Math.min(H, bw * 0.8), said = know && t >= ACROSS + 0.35 ? X.speech(st) : sec ? '?' : '…', bp = nar ? 13.5 : clamp(bw / 15, 14, 18), im = BUST.complete && BUST.naturalWidth, iw = Math.min(bw * (nar ? 0.5 : 0.8), H * 0.84), ih = iw * 1.05;
      c.save(); c.beginPath(); c.rect(bx, y, bw, H + 12); c.clip(); if(im) c.drawImage(BUST, bx + bw - iw, y + H + 10 - ih, iw, ih); c.restore(); var L = wrap(c, said, bp, bw * (nar ? 0.6 : 0.62)), tw2 = Math.max(62, Math.max.apply(null, L.map(function(z){ return wid(c, z, bp); })) + bp * 1.5), th = L.length * bp * 1.22 + bp * 1.1, mx = bx + bw - iw * 0.62, my = y + H + 10 - ih * 0.8, bxx = clamp(mx - tw2 * 0.86, bx, bx + bw - tw2), byy = Math.max(y, my - th - 26), t0 = clamp(mx - 34, bxx + 14, bxx + tw2 - 32); rr(c, bxx, byy, tw2, th, 13, '#fff'); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(t0, byy + th - 1.3); c.lineTo(Math.min(mx, t0 + 26), clamp(my - 4, byy + th + 9, byy + th + 24)); c.lineTo(t0 + 15, byy + th - 1.3); c.fillStyle = '#fff'; c.fill(); c.stroke(); box(c, t0 + 1.5, byy + th - 3, 12, 3, '#fff'); L.forEach(function(z, i){ var mid = L.length < 2; text(c, z, mid ? bxx + tw2 / 2 : bxx + bp * 0.75, byy + bp * 1.18 + i * bp * 1.22, bp, INK, mid ? 'center' : 'left'); });
    }
    function curtain(c, R){ c.save(); c.beginPath(); c.roundRect(R[0], R[1], R[2], R[3], 9); c.clip(); for(var i = 0; i * 16 < R[2]; i++){ var g = c.createLinearGradient(R[0] + i * 16, 0, R[0] + i * 16 + 16, 0); g.addColorStop(0, '#7C3440'); g.addColorStop(0.5, '#A84C58'); g.addColorStop(1, '#7C3440'); c.fillStyle = g; c.fillRect(R[0] + i * 16, R[1], 16.5, R[3]); } c.restore(); c.beginPath(); c.roundRect(R[0], R[1], R[2], R[3], 9); c.lineWidth = 3; c.strokeStyle = '#6E5236'; c.stroke(); }
    function hand(c, p, k){ // a left hand with a pencil; its point at p
      c.save(); c.translate(p[0], p[1]); c.scale(k, k); c.save(); c.rotate(0.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-4.5, 11); c.lineTo(4.5, 11); c.closePath(); c.fillStyle = '#E8C79A'; c.fill(); box(c, -4.5, 11, 9, 62, '#E0532F'); box(c, -1.4, 11, 2.8, 62, '#F07A54'); c.restore();
      c.beginPath(); c.moveTo(-120, 88); c.lineTo(-52, 28); c.quadraticCurveTo(-36, 14, -20, 14); c.quadraticCurveTo(-8, 14, -6, 24); c.quadraticCurveTo(4, 30, -2, 40); c.quadraticCurveTo(2, 50, -8, 56); c.quadraticCurveTo(-10, 68, -26, 68); c.lineTo(-90, 128); c.closePath(); var g = c.createLinearGradient(-60, 20, -20, 80); g.addColorStop(0, '#F0C09C'); g.addColorStop(1, '#CF9570'); c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(120,66,40,.7)'; c.stroke(); [[-26, 27, -7, 25], [-27, 41, -3, 40], [-29, 55, -9, 56]].forEach(function(q){ line(c, [[q[0], q[1]], [q[2], q[3]]], 1.5, 'rgba(120,66,40,.6)'); }); c.restore();
    }

    function paint(){
      if(!G || stage.hidden) return; var c = cx, st = S.st, o = X.out(st), hid = still(), closed = S.q && S.q.p.hide && !S.q.done, k = G.k, nar = G.nar;
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.save(); c.beginPath(); c.rect(0, 0, G.pw, G.ph); c.clip();
      var all = [[st.item, st.a, o.a]].concat(o.b ? [[st.item2, st.b, o.b]] : []), z = null; if(!closed){ if(!hid){ z = brainNow(c, o); ['LL', 'RR', 'LR', 'RL'].forEach(function(n){ line(c, WAY[n], 4.6 * k, n[1] === 'R' ? '#8FBDEB' : '#F2CE7E'); }); all.forEach(function(q){ pulses(c, q[2]); }); } X.CUTS.forEach(function(id){ gap(c, id); }); if(z) tokens(c, z); }
      var gz = { L: eyeball(c, 'L'), R: eyeball(c, 'R') }; if(!hid) all.forEach(function(q){ rays(c, q[0], q[1], q[2], gz); }); else if(!closed){ /* nothing shines before the answer */ }
      if(!cuts.cross.hidden) SITES.forEach(function(q){ leader(c, q[0]); });
      all.forEach(function(q){ var p = arc(q[1]), fl = K.reduced() ? 1 : 1 + Math.sin(now0 * 11) * 0.05 + Math.sin(now0 * 17.3) * 0.03, on = !hA.el.hidden, y = p[1] - (on ? G.ob * 0.5 + (nar ? 12 : 13) : G.ob * 0.4); dot(c, p[0], y + G.ob * 0.47, G.ob * 0.3, G.ob * 0.09, 'rgba(10,10,20,.35)'); if(q[0] === 'candle') glow(c, p[0], y - G.ob * 0.3, G.ob * 1.05 * fl, 'rgba(255,206,110,A)', 0.55); thing(c, q[0], p[0], y, G.ob); });
      var px = nar ? 11.5 : 14.5, yl = G.stk ? G.ph - (nar ? 13 : 20) : Math.min(G.ph - 20, G.back + 34 * k), fr = S.q && !G.pn && !narrow() ? 44 : 5 /* the frame's full screen button */; var sh = nar || G.pw < 640; if(!closed){ tagAt(c, sh ? 'Left hemisphere' : 'Left hemisphere: speaks', nar ? 5 : G.cx - 16 * k, yl, px, GOLDD, nar ? 'left' : 'right'); tagAt(c, sh ? 'Right hemisphere' : 'Right hemisphere: moves the left hand', nar ? G.pw - fr : G.cx + 16 * k, yl, px, BLUED, nar ? 'right' : 'left'); }
      tagAt(c, nar ? 'left side' : 'left side of the view', nar ? 5 : Math.max(10, G.cx - G.rx - 26), nar ? 13 : 20, px, BLUED, 'left'); tagAt(c, nar ? 'right side' : 'right side of the view', nar ? G.pw - 5 : Math.min(G.pw - 10, G.cx + G.rx + 26), nar ? 13 : 20, px, GOLDD, 'right'); c.restore(); if(G.pn) panel(c, o);
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'ips-vf-drag', text: 'Drag the candle', side: 'below', at: function(){ var p = G ? arc(S.st.a) : [0, 0]; return [p[0], p[1] + 20]; } });
    var tour = K.tour({ key: 'ips-vf', label: 'Show me how', steps: [
      { id: 'candle', text: 'Drag the candle across the dot. The other hemisphere takes over.', target: function(){ return hA.knob; } },
      { id: 'cover', text: 'Tap an eye to cover it. The candle still goes to the same hemisphere.', target: function(){ return eyes.R; } },
      { id: 'bridge', text: 'Cut the bridge, with the candle on the left. Now watch the speech bubble and the left hand.', target: function(){ return cuts.bridge; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ Object.assign(EX, X.state({ a: -40 })); show(); } tour.start(true); }
    function show(){ sync(); G = null; F.sig = sig(); F.snip = {}; fogTo(true); X.CUTS.forEach(function(c){ F.snip[c] = S.st.cut[c] ? 1 : 0; }); layout(true); words(); run(); }
    var ref = el('div', 'vf-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Two steps, every time</h3>' + T.dataTable(['', 'Thing on the left', 'Thing on the right'], [['Goes to', 'right hemisphere', 'left hemisphere'], ['Can it say the name?', 'mostly not', 'yes, in most people'], ['Which hand does it move?', 'left', 'right'], ['If the bridge is cut', 'not named, left hand draws it', 'named, left hand does not know']], 'From the side of the view to the answer') +
        '<h3 class="ls-title-l">What each cut takes away</h3>' + T.dataTable(['Cut', 'Left eye alone', 'Right eye alone'], [['Left nerve', 'sees nothing', 'sees all it can'], ['Crossing', 'loses the far and near left', 'loses the far and near right'], ['Right path', 'loses the left side', 'loses the left side'], ['Bridge', 'sees all it can', 'sees all it can']], 'What is missing after each cut') +
        '<p>The crossing is called the <b>optic chiasm</b>, and the bridge the <b>corpus callosum</b>. The path behind the crossing is the <b>optic tract</b>.</p><h3 class="ls-title-l">What newer studies add</h3><p>Early reports said that split-brain patients “saw nothing” on the left. Yair Pinto’s team tested two patients in 2017. They could not compare pictures across the middle. But they could tell that something was there and where, and recognize it better than by chance, with either hand and in words. A review in 2020 (de Haan and colleagues) says that how far awareness is split is still open. So the bubble here says “I can’t say what it was”, not “nothing”.</p><p>In daily life the eyes move, and both hemispheres see everything. Such patients act as one person.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>One eye covers about 90 degrees toward its own ear and 60 past the nose (<i>Clinical Methods</i>, chapter on the visual field). Real edges are not that sharp. The blind spot is left out, and so is the small middle part that some patients keep after a stroke. Speech sits on the left here; in about 4 of 100 strongly right-handed people it sits mainly on the right. One hemisphere can move the hand on its own side a little too. The crossing and the bridge lie at different heights in the head and are drawn on one level. The gray parts of the view stand for what is missing. People do not see gray there. They see nothing at all, as you do behind your head.</p><p>This picture is for learning how the paths run. It is not a test of anybody’s eyes.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'vf-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = X.state(p.st); S.st = q.st; var set = p.type === 'set';
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; F.t = K.reduced() ? END : 0; show();
      var form = el('form', 'vf-form'), msg = el('div', 'vf-msg'), sol = el('ol', 'vf-sol'), act = el('div', 'vf-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){ var fs = el('fieldset', 'vf-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'vf-op', '<input type="radio" name="vf-op" value="' + o.key + '"><span>' + X.cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); } form.addEventListener('change', function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); });
      var chk = el('button', 'tk2-btn tk2-btn-pri vf-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (q.done || set || p.hide), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ if(!q.done) msg.innerHTML = ''; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, set ? S.st : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown) q.st = S.st = X.state(p.sol); if(p.type === 'look') q.st = S.st = X.state(p.st2);
        var ans = set ? shown ? 'one way is on the picture' : 'that does it' : X.cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t); Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (set && !shown ? 'Your picture does it' : ans) + '.</span></p>';
        sol.innerHTML = (set && !shown ? [X.sentence(S.st).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1')] : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'vf-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('intropsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); show(); F.t = K.reduced() ? END : 0; words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; F.t = K.reduced() ? END : 0; show(); cue.show(); }
      refHtml(); if(user) T.event('intropsychology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'vf-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else { F.t = K.reduced() ? END : 0; words(); cue.show(); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__vf = { S: S, F: F, G: function(){ return G; }, arrived: arrived, arc: arc, secret: secret };
  });
})();
