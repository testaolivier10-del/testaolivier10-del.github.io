/* Loop of Henle Lab (humanphysiology/tools/loop-of-henle-lab.html): docs/tools-v2-loop-of-henle-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a small step at every level, plus fluid that turns back on itself, adds up to a large gradient.

   A slice of kidney medulla, from the cortex down to the tip, its tissue deeper in color the saltier it is. In it one loop of Henle:
   a falling limb with a wall of thin flat cells that lets water out, a rising limb of thick cells full of mitochondria with a pump at
   every level, the straight blood vessels alongside, and a collecting duct that ends in a drop of urine. The same color scale and the
   same count of salt grains (one for each 100 mOsm/L) serve the tissue and the fluid. The student works one lever: pull it
   to pump, let it go and the fluid moves on by one box. Every number is from HphMath.loopOfHenleLab.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js) for the lettering. */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.loopOfHenleLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'loop-of-henle-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var SALT = '#1F8F76', WATER = '#2F86CF', URINE = '#F0C94E', INK = '#2B1A22';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, anim: 1, kind: '', shown: null, hold: 0 }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

    /* ---- the stage */
    var stage = el('div', 'lh-stage'), head = K.head({ purpose: 'Repeat two moves. How far does the tissue climb?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'lh-row'), pre = el('div', 'lh-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'lh-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); apply(p); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var scene = el('div', 'lh-scene', '<svg class="lh-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="lh-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'lh-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'lh-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }
    // a case changes the machine and keeps what has been built, so a student can watch a gradient wash away; Fresh start empties it
    function apply(p){
      // a case sets the whole machine, so two cases never add up; the gradient already built stays, unless the case starts fresh
      var o = { len: p.s.len || S.st.len, pumps: p.s.pumps !== false, fast: !!p.s.fast, adh: p.s.adh !== false, leaky: false };
      if(!p.fresh && o.len === S.st.len){ o.I = S.st.I; o.A = S.st.A; o.D = S.st.D; o.rounds = S.st.rounds; o.phase = S.st.phase; o.left = S.st.left; }
      // with nothing built yet there is nothing to wash away: the pumps, the blood and ADH are tried on a loop that has been running
      if(!p.fresh && X.fresh(S.st)){ var u = X.steady(X.state({ len: o.len }), 400); o.I = u.I; o.A = u.A; o.D = u.D; o.rounds = 60; o.phase = u.phase; o.left = u.left; }
      S.shown = p.fresh ? null : snap(); if(S.shown && S.shown.I.length !== X.B.LEN[o.len]) S.shown = null;
      S.st = X.state(o); EX = S.st; S.kind = ''; S.anim = S.shown && !K.reduced() ? 0 : 1; sync(); words(); layout(true); run();
    }

    /* ---- the one main control: the lever. Up is a pump, letting go is a flow. */
    var lever = K.drag(layer, { key: 'hph-lh', label: 'The lever: pull it up to pump, let it go to let the fluid move on', min: 0, max: 100, step: 5, value: 0, track: [0, 0, 0, 10], chip: false,
      valuetext: function(v){ return v >= 60 ? 'Pumping' : 'The fluid moves on'; }, tag: function(v){ return v >= 60 ? 'Pump' : 'Flow'; }, tagSide: 'right',
      onInput: function(v){ first(); if(v >= 60) doPump(); else if(v <= 20) doFlow(); if(!lever.said){ lever.said = 1; use('lever'); } tour.did('lever'); } });
    lever.el.classList.add('lh-lever');
    // one key press is one move: up pumps, down lets the fluid move on
    lever.el.addEventListener('keydown', function(e){ var up = /^Arrow(Up|Right)$/.test(e.key), dn = /^Arrow(Down|Left)$/.test(e.key); if(!up && !dn) return; e.preventDefault(); e.stopPropagation(); first(); lever.value(up ? 100 : 0, false); if(up) doPump(); else doFlow(); tour.did('lever'); }, true);
    var leaky = el('button', 'lh-what', 'What if: water out of the rising limb too'); leaky.type = 'button';
    leaky.addEventListener('click', function(){ first(); S.st = X.state({ len: S.st.len, pumps: S.st.pumps, fast: S.st.fast, adh: S.st.adh, leaky: !S.st.leaky, I: S.st.I, A: S.st.A, D: S.st.D, rounds: S.st.rounds, phase: S.st.phase, left: S.st.left }); EX = S.st; sync(); words(); run(); use('leaky'); });
    row.appendChild(leaky);
    function doPump(){ if(S.st.phase === 'pump') return; S.shown = snap(); X.pump(S.st); S.kind = 'pump'; S.anim = K.reduced() ? 1 : 0; words(); run(); }
    function doFlow(){ if(S.st.phase === 'flow') return; S.shown = snap(); X.flow(S.st); S.kind = 'flow'; S.adv = 1; S.anim = K.reduced() ? 1 : 0; words(); run(); }
    function snap(){ return { I: S.st.I.slice(), A: S.st.A.slice(), D: S.st.D.slice() }; }
    // held at the top: the two moves keep going by themselves, so a student can watch it climb
    var held = false;
    lever.el.addEventListener('pointerdown', function(){ held = true; holdTick(); }, true);
    ['pointerup', 'pointercancel'].forEach(function(t){ window.addEventListener(t, function(){ if(held){ held = false; if(S.st.phase === 'pump') doFlow(); lever.value(0, false); } }); });
    function holdTick(){ setTimeout(function(){ if(!held || S.q) return; if(lever.input && +lever.input.value >= 60 && S.anim >= 1){ if(S.st.phase === 'pump') doFlow(); else doPump(); } if(held) holdTick(); }, K.reduced() ? 240 : 560); }
    function sync(){
      var on = !S.q, w = X.which(S.st);
      lever.hide(!on); leaky.hidden = !on;
      leaky.setAttribute('aria-pressed', S.st.leaky ? 'true' : 'false'); leaky.classList.toggle('is-on', !!S.st.leaky);
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
    }

    /* ================================================================ the moves, drawn */
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt;
      if(S.anim < 1){ S.anim = Math.min(1, S.anim + dt * 2.4); words(); }
      paint(); if(seen && !document.hidden && (!K.reduced() || S.anim < 1)) raf = requestAnimationFrame(tick);
    }
    // what the picture draws now: the state eased from the one before the move
    function drawn(){
      var st = S.st, a = S.anim, o = S.shown, e = a < 1 ? a * a * (3 - 2 * a) : 1;
      if(!o || e >= 1) return { I: st.I, A: st.A, D: st.D, e: 1 };
      var f = function(now, was){ return now.map(function(v, i){ return mix(was[i] == null ? v : was[i], v, e); }); };
      return { I: f(st.I, o.I), A: f(st.A, o.A), D: f(st.D, o.D), e: e };
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 600 : 560) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000, g = { W: W, H: H, ph: ph, wide: wide, n: S.st.n };
      g.lev = S.q ? (ph ? 8 : 14) : ph ? 52 : 64;                                                         // the lever's lane on the left
      var big = W >= 860 && H >= 500;
      g.side = ph ? 46 : big ? 196 : 92;                                       // the small kidney and the color scale, at the right
      g.top = ph ? 78 : 80; g.bot = H - (ph ? 74 : 84); g.tip = g.bot + (ph ? 22 : 28);
      g.kid = { x: g.lev, w: W - g.lev - g.side }; g.cx = g.kid.x + g.kid.w * 0.5;
      g.h = (g.bot - g.top) / g.n;
      var U = g.kid.w, X0 = function(f, p, t){ return g.cx + U * (ph ? p : U < 620 ? t : f); };
      g.dx = X0(-0.28, -0.355, -0.3); g.ax = X0(-0.115, -0.12, -0.13); g.tx = X0(0.005, 0.06, 0.04); g.cd = X0(0.125, 0.24, 0.185); g.v0 = X0(0.255, 0.385, 0.3); g.v1 = X0(0.3, 0.45, 0.355);
      g.lw = ph ? 28 : 36; g.thin = ph ? 4 : 6; g.thick = ph ? 8 : 15; g.dw = ph ? 7 : 12;       // half open widths and walls
      g.ys = []; for(var i = 0; i < g.n; i++) g.ys.push(g.top + (i + 0.5) * g.h);
      var yb = g.ys[g.n - 1], dep = Math.max(16, g.h * 0.44), rr0 = Math.min(dep, (g.ax - g.dx) / 2), P = [[g.dx, g.top - 12], [g.dx, yb + dep - rr0]], j;
      for(j = 1; j <= 8; j++) P.push([g.dx + rr0 * (1 - Math.cos(j / 8 * PI / 2)), yb + dep - rr0 + rr0 * Math.sin(j / 8 * PI / 2)]);
      for(j = 8; j >= 1; j--) P.push([g.ax - rr0 * (1 - Math.cos(j / 8 * PI / 2)), yb + dep - rr0 + rr0 * Math.sin(j / 8 * PI / 2)]);
      P.push([g.ax, yb + dep - rr0], [g.ax, g.top - 12]); g.path = B.long(P); g.dep = dep; g.rr = rr0;
      var y0 = g.top - 12;
      var vb = g.ys[g.n - 1] + g.h * 0.2, vm = (g.v0 + g.v1) / 2, V = [[g.v0, y0]], vq = (g.v1 - g.v0) / 2; for(j = 0; j <= 12; j++) V.push([vm - vq * Math.cos(j / 12 * PI), vb - 6 + vq * Math.sin(j / 12 * PI)]); V.push([g.v1, y0]); B.long(V); g.vasa = V; g.vr = g.ph ? 4.6 : 8;
      g.sc = { x: W - g.side + (ph ? 4 : big ? 74 : 22), y: ph ? g.top : big ? 236 : g.top, w: ph ? 10 : 18 }; g.sc.h = g.bot - g.sc.y;
      G = g; bg = null;
      g.lv = ph ? g.bot - 128 : g.bot - 34; g.lt = Math.max(g.top + (ph ? 88 : 40), g.lv - 180);      // on a phone the lever stands higher, so it is on the first screen
      lever.place([g.lev / 2, g.lv, g.lev / 2, g.lt], 'right');
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function tone(v){ return v < 300 ? [[222, 241, 251], [247, 224, 206], clamp((v - 50) / 250, 0, 1)] : [[247, 224, 206], [132, 38, 82], clamp((v - 300) / 1000, 0, 1)]; }
    function tint(v){ var q = tone(v); return 'rgb(' + q[0].map(function(k, i){ return Math.round(mix(k, q[1][i], q[2])); }) + ')'; }
    // a number written on tinted fluid or tissue: dark on pale, light on deep, with a soft edge so it reads on both
    function num(c, v, x, y, px){ var deep = v > 760; c.save(); c.font = '900 ' + px + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = deep ? 'rgba(92,20,56,.85)' : 'rgba(255,250,244,.85)'; var w0 = G.ph ? String(Math.round(v)) : X.num(v); c.strokeText(w0, x, y + 0.5); c.fillStyle = deep ? '#FFFFFF' : INK; c.fillText(w0, x, y + 0.5); c.restore(); }
    function grain(c, x, y, r){ B.rr(c, x - r, y - r, r * 2, r * 2, r * 0.5); c.fillStyle = SALT; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); }
    function water(c, x, y, r){ dot(c, x - r * 0.75, y + r * 0.6, r * 0.55, null, '#CFE8FA'); dot(c, x + r * 0.75, y + r * 0.6, r * 0.55, null, '#CFE8FA'); dot(c, x, y, r, null, WATER); dot(c, x - r * 0.3, y - r * 0.35, r * 0.28, null, 'rgba(255,255,255,.8)'); }

    /* ---- the slice: a pyramid of medulla, wide under the cortex, rounded at the tip */
    function slice(c){
      var g = G, a = g.kid.x + 6, b = g.kid.x + g.kid.w - 6, y0 = g.top - 8, y1 = g.tip, n = g.kid.w * (g.ph ? 0.03 : g.kid.w < 620 ? 0.08 : 0.12), m = g.kid.w * (g.ph ? 0.09 : 0.21);
      c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo((a + b) / 2, y0 - (g.ph ? 8 : 14), b, y0); c.bezierCurveTo(b - n * 0.35, mix(y0, y1, 0.4), b - n, mix(y0, y1, 0.75), b - n, y1 - 46); c.quadraticCurveTo(b - n, y1 - 6, b - m, y1); c.lineTo(a + m, y1); c.quadraticCurveTo(a + n, y1 - 6, a + n, y1 - 46); c.bezierCurveTo(a + n, mix(y0, y1, 0.75), a + n * 0.35, mix(y0, y1, 0.4), a, y0); c.closePath();
    }
    /* ---- walls made of cells, along one straight side of a tube. x: the inner face; d: outward, 1 or -1 */
    function wall(c, kind, x, d, y0, y1, t){
      var n = Math.max(2, Math.round((y1 - y0) / (kind === 'thin' ? 34 : kind === 'thick' ? 23 : 21))), h = (y1 - y0) / n, i, k = G.ph ? 0.62 : 1;
      for(i = 0; i < n; i++){ var y = y0 + i * h, mx = x + d * t / 2, left = d > 0 ? x : x - t;
        if(kind === 'thin'){ // flat cells: a film that swells only where the nucleus is
          c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.lineTo(x + d * t * 0.5, y + h); c.quadraticCurveTo(x + d * t * 0.7, y + h * 0.72, x + d * t * 1.55, y + h * 0.5); c.quadraticCurveTo(x + d * t * 0.7, y + h * 0.28, x + d * t * 0.5, y); c.closePath(); c.fillStyle = '#F4C6B2'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#9A4F4C'; c.stroke(); dot(c, x + d * t * 0.72, y + h * 0.5, t * 0.36, h * 0.13, '#7D3F72');
        } else {
          B.rr(c, left, y + 0.6, t, h - 1.2, 3.5); c.fillStyle = kind === 'thick' ? B.lin(c, x, 0, x + d * t, 0, ['#F4B5A3', '#DB8276']) : B.lin(c, x, 0, x + d * t, 0, ['#FBE3B0', '#E3B668']); c.fill(); c.lineWidth = 1.2; c.strokeStyle = kind === 'thick' ? '#7E3640' : '#8A6427'; c.stroke();
          dot(c, mx - d * t * 0.14, y + h * 0.5, 4.1 * k, 4.3 * k, '#7D3F72'); dot(c, mx - d * t * 0.14, y + h * 0.5 - 1, 1.4 * k, 1.4 * k, 'rgba(255,255,255,.4)');
          if(kind === 'thick') [[0.24, 0.22], [0.27, 0.8], [0.02, 0.86], [0.02, 0.14]].forEach(function(q, j){ if(G.ph && j > 1) return; dot(c, mx + d * t * q[0], y + h * q[1], 3 * k, 1.7 * k, '#A65A16', 0.25); dot(c, mx + d * t * q[0], y + h * q[1], 2.2 * k, 1 * k, '#F6B548', 0.25); });   // mitochondria
          else if(S.st.adh) [0.25, 0.75].forEach(function(q){ line(c, [[x - d * 1.5, y + h * q - 2.2], [x + d * 3.5, y + h * q - 2.2]], 1.8, '#1F6FB2'); line(c, [[x - d * 1.5, y + h * q + 2.2], [x + d * 3.5, y + h * q + 2.2]], 1.8, '#1F6FB2'); });                       // water channels ADH puts in place
        } }
    }
    function kidney(c, x, y, r){ // a kidney cut open, the slice marked in it
      c.save(); c.translate(x, y); c.scale(r / 60, r / 60); c.beginPath(); c.moveTo(-34, -14); c.bezierCurveTo(-44, -44, -22, -62, 4, -60); c.bezierCurveTo(48, -56, 56, 52, 6, 60); c.bezierCurveTo(-20, 62, -46, 46, -34, 14); c.bezierCurveTo(-26, 6, -26, -6, -34, -14); c.closePath();
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 10; c.fillStyle = B.rad(c, 0, -10, 6, 72, ['#D8705E', '#B0443F', '#7E262C']); c.fill(); c.restore(); c.lineWidth = 2.4; c.strokeStyle = '#4E161C'; c.stroke();
      [-92, -56, -19, 19, 56, 92].forEach(function(a, i){ c.save(); c.translate(-8, 0); c.rotate(a * PI / 180); c.beginPath(); c.moveTo(15, 0); c.lineTo(40, -10.5); c.quadraticCurveTo(45, 0, 40, 10.5); c.closePath(); c.fillStyle = i === 3 ? '#FFE9B8' : '#EDB39A'; c.fill(); for(var j = -2; j <= 2; j++) line(c, [[18, j * 0.9], [39, j * 3.6]], 0.9, 'rgba(150,60,60,.5)'); if(i === 3){ c.beginPath(); c.moveTo(13, 0); c.lineTo(41, -12.5); c.quadraticCurveTo(48, 0, 41, 12.5); c.closePath(); c.lineWidth = 3.4; c.strokeStyle = '#FFD23F'; c.stroke(); } c.restore(); });
      c.beginPath(); c.moveTo(-42, -4); c.quadraticCurveTo(-24, -10, -14, -22); c.lineTo(-7, -19); c.quadraticCurveTo(-13, -8, 4, -7); c.lineTo(5, 6); c.quadraticCurveTo(-12, 7, -6, 19); c.lineTo(-14, 22); c.quadraticCurveTo(-24, 11, -42, 8); c.closePath(); c.fillStyle = '#F5DD98'; c.fill(); line(c, B.smooth([[-34, 2], [-44, 14], [-46, 34], [-46, 66]]), 7, '#E8C872'); c.restore();
      var q = 19 * PI / 180; return [x + (-8 + Math.cos(q) * 42) * r / 60, y + Math.sin(q) * 42 * r / 60];
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H, i, k; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      // the kidney around the slice, cut face: cortex with its glomeruli above, the next pyramids at the sides, the urine's space below
      c.fillStyle = B.lin(c, 0, 0, 0, H, ['#A4564C', '#8C4244', '#6E3140', '#58283A']); c.fillRect(0, 0, W, H);
      var x, y; for(i = 0; i < 170; i++){ x = rnd(i, 1) * W; y = 50 + rnd(i, 2) * H; var tr = 4 + rnd(i, 3) * 4; dot(c, x, y, tr + 1.6, tr * 0.85 + 1.6, 'rgba(255,206,184,.13)', rnd(i, 4) * 3); dot(c, x, y, tr * 0.55, tr * 0.45, 'rgba(58,12,26,.2)', rnd(i, 4) * 3); }      // other tubules, cut across
      for(i = 0; i < (g.ph ? 5 : 11); i++){ x = g.lev + 24 + (W - g.lev - 40) * (i + 0.5) / (g.ph ? 5 : 11); y = 20 + rnd(i, 7) * (g.ph ? 12 : 22); var q = g.ph ? 8 : 12; dot(c, x, y, q + 3, null, 'rgba(255,226,206,.35)'); dot(c, x, y, q, null, 'rgba(150,34,40,.55)'); for(k = 0; k < 6; k++) dot(c, x + Math.cos(k) * q * 0.5, y + Math.sin(k) * q * 0.5, q * 0.34, null, 'rgba(226,92,80,.5)'); }
      // the space the urine drips into, lined and pale
      var y1 = g.tip; c.beginPath(); c.moveTo(g.kid.x + g.kid.w * 0.03, H + 2); c.quadraticCurveTo(g.kid.x + g.kid.w * 0.08, y1 - 10, g.kid.x + g.kid.w * 0.2, y1 - 26); c.lineTo(g.kid.x + g.kid.w * 0.84, y1 - 26); c.quadraticCurveTo(g.kid.x + g.kid.w * 0.95, y1 - 10, g.kid.x + g.kid.w * 0.98, H + 2); c.closePath(); c.fillStyle = B.lin(c, 0, y1 - 20, 0, H, ['#5A3440', '#7C5458']); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,226,200,.5)'; c.stroke();
      // the lever's plate
      if(!S.q){ B.rr(c, 6, g.ph ? 130 : 12, g.lev - 12, H - (g.ph ? 142 : 24), 12); c.fillStyle = B.lin(c, 0, 0, g.lev, 0, ['#3B4C5A', '#263541']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.22)'; c.stroke(); }
      if(!S.q) { txt(c, 'Pump', g.lev / 2, g.lt - 34, g.ph ? 11.5 : 13, '#FFF6E6', 'center'); txt(c, 'Flow', g.lev / 2, g.lv + (g.ph ? 38 : 42), g.ph ? 11.5 : 13, '#FFF6E6', 'center'); }
      // where the slice comes from, and the scale its color is read on
      if(g.ph){ if(!S.q) kidney(c, 27, 100, 21); }
      else if(g.side > 100){ var sx = W - g.side + 14; B.rr(c, sx, 14, g.side - 26, H - 28, 14); c.fillStyle = 'rgba(38,20,30,.62)'; c.fill(); var mk = [0, 0]; mk = kidney(c, W - g.side / 2 + 2, 88, 58); txt(c, 'This slice', W - g.side / 2 + 2, 164, 13, '#FFE9B8', 'center');
        c.beginPath(); c.moveTo(mk[0] - 14, mk[1] - 8); c.lineTo(g.kid.x + g.kid.w - 8, g.top); c.lineTo(g.kid.x + g.kid.w - 60, g.bot - 60); c.lineTo(mk[0] - 14, mk[1] + 8); c.closePath(); c.fillStyle = 'rgba(255,233,184,.10)'; c.fill(); }
      return v;
    }
    // texture on the tissue, and the walls: painted once for each layout and machine
    var WALLS = null; function walls(){
      var key = [G.W, G.H, G.n, G.dx, S.st.adh, dpr].join(); if(WALLS && WALLS.key === key) return WALLS; var g = G, v = document.createElement('canvas'), c = v.getContext('2d'), i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); v.key = key;
      c.save(); slice(c); c.clip(); for(i = 0; i < 420; i++){ var x = g.kid.x + rnd(i, 1) * g.kid.w, y = g.top + rnd(i, 2) * (g.bot - g.top + 14); line(c, [[x, y], [x + (g.cx - x) * 0.018, y + 14 + rnd(i, 3) * 26]], 1.4, i % 2 ? 'rgba(255,250,242,.22)' : 'rgba(110,36,56,.13)'); }
      for(i = 0; i < 60; i++) dot(c, g.kid.x + rnd(i, 5) * g.kid.w, g.top + rnd(i, 6) * (g.bot - g.top), 3.4, 1.8, 'rgba(125,63,114,.22)', rnd(i, 7) * 3);
      // neighbours: other loops, faint, so this one is one of many
      if(g.kid.w >= 620) [-0.42, -0.375, 0.375, 0.42].forEach(function(f, j){ var x2 = g.cx + g.kid.w * f, deep = j === 1 || j === 2 ? 0.7 : 0.45, yb = mix(g.top, g.bot, deep); line(c, B.smooth([[x2 - 11, g.top - 20], [x2 - 11 + (g.cx - x2) * 0.03, yb - 10], [x2 + (g.cx - x2) * 0.03, yb], [x2 + 11 + (g.cx - x2) * 0.03, yb - 10], [x2 + 11, g.top - 20]]), 7, 'rgba(126,54,64,.28)'); line(c, B.smooth([[x2 - 11, g.top - 20], [x2 - 11 + (g.cx - x2) * 0.03, yb - 10], [x2 + (g.cx - x2) * 0.03, yb], [x2 + 11 + (g.cx - x2) * 0.03, yb - 10], [x2 + 11, g.top - 20]]), 4, 'rgba(255,240,226,.35)'); });
      c.restore();
      for(i = 1; i < g.n; i++){ c.setLineDash([3, 6]); var ly = g.top + i * g.h; line(c, [[g.kid.x + g.kid.w * (g.ph ? 0.05 : 0.13), ly], [g.kid.x + g.kid.w * (g.ph ? 0.95 : 0.87), ly]], 1, 'rgba(90,30,50,.28)'); c.setLineDash([]); }
      // the bend, then the straight walls of cells
      var hw = g.lw / 2, y0 = g.top - 12, y1 = g.ys[g.n - 1] + g.dep - g.rr, U = g.path.slice(1, g.path.length - 1);
      line(c, U, g.lw + g.thin * 2 + 2, '#9A4F4C', 'butt'); line(c, U, g.lw + g.thin * 2 - 0.5, '#F4C6B2', 'butt');
      wall(c, 'thin', g.dx - hw, -1, y0, y1, g.thin); wall(c, 'thin', g.dx + hw, 1, y0, y1, g.thin); wall(c, 'thick', g.ax - hw, -1, y0, y1, g.thick); wall(c, 'thick', g.ax + hw, 1, y0, y1, g.thick);
      wall(c, 'duct', g.cd - hw, -1, y0, g.tip, g.dw); wall(c, 'duct', g.cd + hw, 1, y0, g.tip, g.dw);
      // the straight vessels alongside
      line(c, g.vasa, g.vr * 2 + 3.5, '#7E1F2A'); line(c, g.vasa, g.vr * 2, '#F2A79A');
      return (WALLS = v);
    }
    function scale(c){
      var g = G, q = g.sc, i, lo = 100, hi = 1300, yOf = function(v){ return q.y + q.h - (v - lo) / (hi - lo) * q.h; }, grad = c.createLinearGradient(0, q.y + q.h, 0, q.y); for(i = 0; i <= 12; i++) grad.addColorStop(i / 12, tint(lo + i * 100));
      B.rr(c, q.x, q.y, q.w, q.h, 6); c.fillStyle = grad; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#FFF6E6'; c.stroke();
      [100, 300, 600, 900, 1200].forEach(function(v){ var y = yOf(v); line(c, [[q.x + q.w, y], [q.x + q.w + 4, y]], 1.6, '#FFF6E6'); txt(c, String(v), q.x + q.w + (g.ph ? 5 : 8), y, g.ph ? 10.5 : 13, '#FFF6E6', 'left', 800); });
      if(g.ph) txt(c, 'mOsm/L', g.W - 4, q.y - 14, 10.5, '#FFF6E6', 'right', 800); else { txt(c, g.side > 100 ? 'How salty, mOsm/L' : 'mOsm/L', g.side > 100 ? g.W - g.side / 2 + 2 : q.x + 22, q.y - (g.side > 100 ? 22 : 18), 13, '#FFF6E6', 'center', 800); }
    }
    /* ---- everything that changes: tissue color, fluid, grains, blood, and what crosses the walls in a move */
    function loop(c, D){
      var g = G, st = S.st, hid = hideNums(), n = g.n, i, j, e = D.e, pumping = S.kind === 'pump' && e < 1, flowing = S.kind === 'flow' && e < 1, was = S.shown, hw = g.lw / 2, still = K.reduced(), px = g.ph ? 11 : 13, gr = g.ph ? 1.9 : 2.7, out = X.out(Object.assign({}, st, { I: D.I, A: D.A, D: D.D }));
      // tissue, one smooth sweep of color through the levels
      var tg = c.createLinearGradient(0, g.top, 0, g.bot); for(i = 0; i < n; i++) tg.addColorStop((i + 0.5) / n, tint(D.I[i])); c.save(); c.shadowColor = 'rgba(30,6,16,.55)'; c.shadowBlur = 16; slice(c); c.fillStyle = tg; c.fill(); c.restore();
      var W1 = walls(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(W1, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      slice(c); c.lineWidth = 3; c.strokeStyle = 'rgba(255,240,226,.75)'; c.stroke();
      // the fluid: where box k stands on its way down, round the bend and up; in a flow every box rides on by one place
      var pos = function(k){ return k < 0 ? 0 : k < n ? g.ys[k] - g.top + 12 : g.path.all - (g.ys[2 * n - 1 - k] - g.top + 12); }, place = function(k){ return B.at(g.path, flowing ? mix(k ? pos(k - 1) : -g.h * 0.2, pos(k), e) : pos(k)); }, val = function(k){ var L = flowing ? st : D; return k < n ? L.D[k] : L.A[2 * n - 1 - k]; };
      var fg = function(L){ var q = c.createLinearGradient(0, g.top, 0, g.bot); L.forEach(function(v, m){ q.addColorStop((m + 0.5) / n, tint(v)); }); return q; };
      c.fillStyle = fg(D.D); c.fillRect(g.dx - hw, g.top - 12, g.lw, g.path[1][1] - g.top + 12.5); c.fillStyle = fg(D.A); c.fillRect(g.ax - hw, g.top - 12, g.lw, g.path[1][1] - g.top + 12.5);
      var bg2 = c.createLinearGradient(g.dx, 0, g.ax, 0); bg2.addColorStop(0, tint(D.D[n - 1])); bg2.addColorStop(1, tint(D.A[n - 1])); line(c, g.path.slice(1, g.path.length - 1), g.lw, bg2, 'butt');
      var ductAt = function(m){ return st.adh ? D.I[m] : Math.max(X.B.minUrine, out - 50); }, dl = D.I.map(function(v, m){ return ductAt(m); }); c.fillStyle = fg(dl); c.fillRect(g.cd - hw, g.top - 12, g.lw, g.tip - g.top + 12);
      // light along each tube, so it reads as round
      [g.dx, g.ax, g.cd].forEach(function(x, m){ var yb = m === 2 ? g.tip : g.path[1][1]; c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - hw + 3, g.top - 12, 3.5, yb - g.top + 12); c.fillStyle = 'rgba(70,14,40,.10)'; c.fillRect(x + hw - 6, g.top - 12, 6, yb - g.top + 12); });
      // salt grains: one for each 100 mOsm/L, in the fluid and in the tissue
      if(!hid){
        for(var k = 0; k < 2 * n; k++){ var p = place(k), v = val(k), N = Math.round(v / 100), along = p[1] > g.path[1][1] + 1 && flowing ? 1 : 0; for(j = 0; j < N; j++){ var ox = (rnd(k * 17 + j, 1) - 0.5) * (g.lw - 9), oy = (j % 2 ? 1 : -1) * (px * 0.8 + rnd(k * 17 + j, 2) * Math.max(2, g.h * 0.46 - px)) + (still ? 0 : Math.sin(clock * 1.3 + j * 2 + k) * 1.2); if(along) oy *= 0.3; if(p[1] + oy < g.top - 10 || Math.abs(oy) > g.h * 0.5) continue; if(p[1] + oy > g.ys[n - 1] + g.dep + hw - 5) oy = -Math.abs(oy); grain(c, p[0] + ox, p[1] + oy, gr); } }
        for(i = 0; i < n; i++){ var x0 = g.ax + hw + g.thick + (g.ph ? 9 : 16), x1 = g.cd - hw - g.dw - 6, M2 = Math.round(D.I[i] / 100); for(j = 0; j < M2; j++) grain(c, mix(x0, x1, rnd(i * 31 + j, 3)), g.ys[i] + (j % 2 ? 1 : -1) * (px + rnd(i * 31 + j, 4) * Math.max(2, g.h * 0.46 - px)) + (still ? 0 : Math.sin(clock + j + i) * 1.2), gr);
          for(j = 0; j < N3(dl[i]); j++) grain(c, g.cd + (rnd(i * 23 + j, 1) - 0.5) * (g.lw - 9), g.ys[i] + (j % 2 ? 1 : -1) * (px * 0.8 + rnd(i * 23 + j, 2) * Math.max(2, g.h * 0.46 - px)), gr); }
      }
      // blood in the straight vessels, always moving; fast when the case says so
      var V = g.vasa, bn = g.ph ? 16 : 22; for(j = 0; j < bn; j++){ var bp = B.at(V, (((still ? 0 : clock * (st.fast ? 95 : 26)) + j * V.all / bn) % V.all)); B.cell(c, bp[0], bp[1], g.vr * 0.72, 0.62); }
      // the pumps, one to a level, in the wall of the rising limb
      for(i = 0; i < n; i++){ var wx = g.ax + hw + g.thick, r = g.ph ? 6.5 : 9.5, on = st.pumps; c.save(); c.translate(wx, g.ys[i]); dot(c, 0, 0, r + 2, null, '#FFFFFF'); dot(c, 0, 0, r, null, on ? SALT : '#7C8792'); c.rotate(still || !pumping || !on ? 0 : clock * 6); for(j = 0; j < 3; j++){ c.rotate(PI * 2 / 3); line(c, [[0, 0], [r * 0.72, 0]], g.ph ? 1.8 : 2.4, 'rgba(255,255,255,.9)'); } c.restore(); if(!on) line(c, [[wx - r, g.ys[i] - r], [wx + r, g.ys[i] + r]], 3, '#B3124A'); }
      // what crosses in a move
      var pr = g.ph ? 3 : 4.4;
      for(i = 0; i < n; i++) for(j = 0; j < 3; j++){ var t = clamp(e * 1.35 - j * 0.14, 0, 1), y = g.ys[i] + (j - 1) * (g.ph ? 11 : 15), al = Math.min(1, 4 * (1 - t)); if(e >= 1) break; c.globalAlpha = al;
        if(pumping && st.pumps) grain(c, mix(g.ax + hw - 4, g.ax + hw + g.thick + (g.ph ? 24 : 58), t), mix(y, g.ys[i] + (j - 1) * 4, Math.sin(t * PI)), pr * 0.85);
        if(pumping && st.pumps && st.leaky) water(c, mix(g.ax - hw + 4, g.ax - hw - g.thick - (g.ph ? 14 : 44), t), y, pr);
        if(pumping && was && st.D[i] > was.D[i] + 2){ water(c, mix(g.dx - hw + 4, g.dx - hw - (g.ph ? 18 : 60), t), y, pr); water(c, mix(g.dx + hw - 4, g.dx + hw + (g.ph ? 16 : 50), t), y + 6, pr); }
        if(st.adh && was && st.I[i] > out + 20 && st.I[i] > was.I[i] + 2) water(c, mix(g.cd + hw - 4, g.cd + hw + g.dw + (g.ph ? 14 : 44), t), y, pr);
        c.globalAlpha = 1; }
      // the urine: a drop at the mouth of the duct, in the color of what it carries
      var du = hid ? 300 : dl[n - 1], uq = clamp((du - 60) / 1100, 0, 1), dy = g.tip + (g.ph ? 9 : 13), fall = still ? 0 : (clock * 0.45) % 1, dd = function(y, q, a){ c.globalAlpha = a; c.beginPath(); c.moveTo(g.cd, y - q * 1.7); c.bezierCurveTo(g.cd + q * 1.2, y - q * 0.2, g.cd + q, y + q, g.cd, y + q); c.bezierCurveTo(g.cd - q, y + q, g.cd - q * 1.2, y - q * 0.2, g.cd, y - q * 1.7); c.closePath(); c.fillStyle = 'rgb(' + [mix(253, 226, uq), mix(248, 160, uq), mix(222, 40, uq)].map(Math.round) + ')'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#8A6427'; c.stroke(); dot(c, g.cd - q * 0.3, y, q * 0.22, null, 'rgba(255,255,255,.8)'); c.globalAlpha = 1; };
      dd(dy + 2, (g.ph ? 5 : 7) * (0.55 + 0.45 * fall), 1);
      // numbers ride with the fluid; the tissue's stand between the rising limb and the duct
      if(!hid){ for(k = 0; k < 2 * n; k++){ p = place(k); if(p[1] > g.top - 4) num(c, val(k), p[0], p[1], px); } for(i = 0; i < n; i++){ num(c, dl[i], g.cd, g.ys[i], px); num(c, D.I[i], g.tx, g.ys[i], px + (g.ph ? 1 : 2)); } }
      // names
      var ly = g.top - (g.ph ? 22 : 30), lp = g.ph ? 10.5 : 13, P2 = function(t0, x, a, b0){ B.pill(c, t0, x, ly, lp, a, b0, 'center', font); };
      P2(g.ph ? 'Down' : 'Falling limb', g.dx, '#0E2334', '#D6E9F8'); P2(g.ph ? 'Up' : 'Rising limb', g.ax, '#07261F', '#BFEEDD'); P2(g.kid.w < 860 ? 'Duct' : 'Collecting duct', g.cd, '#2B2113', '#FBE3A8'); P2('Tissue', g.tx, '#3A0F26', '#F7D3DD'); P2(g.kid.w < 860 ? 'Blood' : 'Blood vessels', (g.v0 + g.v1) / 2 + (g.ph ? 2 : 0), '#3A0E12', '#FFCFC6');
      arrow(c, g.dx, g.top - 4, 1); arrow(c, g.ax, g.top - 5, -1); arrow(c, g.cd, g.top - 4, 1);
      if(!hid) B.pill(c, 'ends at ' + X.num(out), g.ax, ly - (g.ph ? 21 : 27), lp, '#07261F', '#9FE8C8', 'center', font);
      if(!hid) B.pill(c, 'urine ' + X.num(du), g.cd + (g.ph ? 12 : 16), dy + (g.ph ? 0 : 2), g.ph ? 11.5 : 14, '#2B2113', URINE, 'left', font);
      if(!st.pumps) B.pill(c, 'pumps blocked', g.ph ? g.ax + 4 : g.ax, g.top + g.h, lp, '#5A0B22', '#FFD6DF', 'center', font);
      if(!g.ph) { txt(c, 'cortex', g.kid.x + 20, g.top + 10, 13, 'rgba(70,20,34,.85)', 'left'); if(g.kid.w > 760) txt(c, 'tip of the medulla', (g.ax + g.cd) / 2 + 2, g.tip - 14, 13, D.I[n - 1] > 760 ? '#FFEFE4' : '#4A1524', 'center'); }
    }
    function N3(v){ return Math.round(v / 100); }
    function arrow(c, x, y, dir){ line(c, [[x - 6, y - 3 * dir], [x, y + 4 * dir], [x + 6, y - 3 * dir]], 3, '#5A1D33'); }
    function paint(){
      if(!G) return; var c = cx, g = G, D = drawn();
      if(G.n !== S.st.n){ layout(true); return; }
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      loop(c, D); scale(c);
      var cnt = X.fresh(S.st) ? 'Nothing has moved yet' : S.st.rounds === 0 ? 'First pump' : S.st.rounds > 200 ? 'Left to run' : S.q ? (S.st.phase === 'pump' ? 'Just pumped' : 'Just flowed') : X.num(S.st.rounds) + ' round' + (S.st.rounds === 1 ? '' : 's') + ', ' + (S.st.phase === 'pump' ? 'just pumped' : 'just flowed');
      B.pill(c, cnt, g.kid.x + (g.ph ? 2 : g.kid.w * 0.16), g.H - (g.ph ? 17 : 19), g.ph ? 10.5 : 13, '#102030', '#E2ECF5', 'left', font);
      if(S.q) B.pill(c, S.q.done ? (S.q.own || 'A fresh loop') : 'A fresh loop' + (hideNums() ? ', numbers hidden' : ''), g.ph ? 8 : 14, g.ph ? 14 : 20, g.ph ? 10.5 : 12.5, '#2A1736', '#F0CBE0', 'left', font);
    }

    /* ---- words */
    function words(){
      var st = S.st, D = drawn();
      cv.setAttribute('aria-label', 'A slice of an invented kidney from the cortex to the tip, with one loop of Henle, its blood vessels and a collecting duct in it. ' + (hideNums() ? 'The numbers are hidden while the question is open.'
        : 'After ' + X.num(st.rounds) + ' rounds the tissue runs from ' + X.num(st.I[0]) + ' in the cortex to ' + X.num(X.tip(st)) + ' milliosmoles per liter at the tip, and the urine is ' + X.num(X.urine(st)) + '.'));
      if(S.q) return; cause.say(X.says(st, S.anim < 1 ? D : null)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-lh', text: vis() < 660 ? 'Pull up' : 'Pull the lever to pump', side: 'right', at: function(){ if(!G) return [40, 40]; return [G.lev / 2 - (G.ph ? 4 : -8), G.bot - G.h * (G.ph ? 3 : 2)]; } });    // between two levels, so no number is covered
    var tour = K.tour({ key: 'hph-lh', label: 'Show me how', steps: [
      { id: 'lever', text: 'Pull the lever up to pump, then let it go: the fluid moves on by one box. Hold it to keep going.', target: function(){ return lever.el.querySelector('.tk2-knob'); } },
      { id: 'case', text: 'Then change the machine: a shorter loop, blocked pumps, faster blood.', target: function(){ return pre; } },
      { id: 'what', text: 'And try the what-if: let water out of the rising limb as well.', target: function(){ return leaky; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'lh-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var st = S.st, end = X.steady(st, 400), rows = [];
      for(var i = 0; i < st.n; i++) rows.push(['Level ' + (i + 1) + (i ? (i === st.n - 1 ? ' (tip)' : '') : ' (cortex)'), X.num(st.D[i]), X.num(st.I[i]), X.num(st.A[i])]);
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'Falling limb', 'Tissue', 'Rising limb'], rows, 'This loop now, after ' + X.num(st.rounds) + ' rounds')
        + T.dataTable(['', 'Now', 'Left running'], [['Tissue at the tip, mOsm/L', X.num(X.tip(st)), X.num(X.tip(end))], ['Leaving the loop, mOsm/L', X.num(X.out(st)), X.num(X.out(end))], ['Urine, mOsm/L', X.num(X.urine(st)), X.num(X.urine(end))]], 'Where this setting ends')) + '<h3 class="ls-title-l">The picture</h3><p>Each green grain stands for 100 mOsm/L, in the fluid and in the tissue. The deeper the color, the saltier. The tubes are drawn far wider than life, and the blood vessels alongside are the vasa recta.</p>' + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'lh-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.blind = p.type === 'after' || p.type === 'urine'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p;
      S.st = X.state(); S.shown = null; S.anim = 1;                           // a question stands beside a fresh loop, which gives nothing away
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'lh-form'), msg = el('div', 'lh-msg'), sol = el('ol', 'lh-sol'), act = el('div', 'lh-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'lh-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'lh-op', '<input type="radio" name="lh-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'lh-num', '<span class="lh-l">' + p.lab + '</span><span class="lh-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri lh-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var ans = inp ? X.num(p.key, p.dec || 0) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.dec || 0); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'lh-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // the picture ends at the loop the problem was about
        // after Check: the loop with the numbers of the words, or the change it asked about, left to run
        var RUN = { pump: { pumps: false }, fast: { fast: true }, short: { len: 'short' }, long: { len: 'long' }, leak: { leaky: true } }[p.kind];
        if(p.show){ S.st = X.state(p.show); q.own = p.type === 'leaves' ? 'A usual loop' : 'This problem’s loop'; } else if(p.type !== 'next'){ S.st = X.steady(X.state(RUN || {}), 400); q.own = RUN ? 'This change, left to run' : 'A usual loop, left to run'; }
        S.shown = null; S.anim = 1;
        q.place(); sync(); layout(true); words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; S.shown = null; S.anim = 1; sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'lh-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__lh = { drawn: drawn, walls: function(){ return WALLS && WALLS.key; }, S: S, G: function(){ return G; }, now: function(){ return { I: S.st.I.slice(), A: S.st.A.slice(), rounds: S.st.rounds, phase: S.st.phase, urine: X.urine(S.st), out: X.out(S.st) }; },
      set: function(o){ S.st = X.state(o); EX = S.st; S.shown = null; S.anim = 1; sync(); layout(true); words(); run(); }, round: function(n){ for(var i = 0; i < (n || 1); i++) X.round(S.st); S.shown = null; S.anim = 1; sync(); words(); paint(); }, mode: function(m){ go(m, false); } };
  });
})();
