/* Filtration Lab (humanphysiology/tools/filtration-lab.html): docs/tools-v2-filtration-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a squeeze before the filter and a squeeze after it both lower the blood flow, but they move the pressure inside the
   filter opposite ways, so one lowers the filtrate and the other raises it.

   One renal corpuscle in section, in the cortex it sits in: the afferent arteriole comes in along the top left and the efferent
   leaves at the top right, each cut open inside its rings of muscle; between them the loops of the glomerulus, wrapped in the feet of
   the podocytes, with red cells moving at the flow the model gives and proteins crowding toward the way out; drops of filtrate leave
   the loops, run round Bowman's space and out through the start of the proximal tubule. The still parts are painted once. Beside it the
   three forces as a stack: what pushes out, and the two that push back. Every number is from HphMath.filtrationLab.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js) for the arteriole, the red cells and the lettering. */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.filtrationLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'filtration-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', BLOOD = '#C8332F', DARKB = '#6E1B22', FILT = '#9FD8EE', GOOD = '#1D6B4F', BACK = '#B3124A';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, show: null }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

    /* ---- the stage */
    var stage = el('div', 'fl-stage'), head = K.head({ purpose: 'Two taps, one filter. Which way does each move it?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'fl-row'), pre = el('div', 'fl-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'fl-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st = X.state(p.s); EX = S.st; sync(); words(); run(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var auto = el('button', 'fl-what', 'Autoregulation: the kidney holds its own filtrate steady'); auto.type = 'button';
    auto.addEventListener('click', function(){ first(); S.st.autoreg = !S.st.autoreg; EX = S.st; sync(); words(); run(); use('autoreg'); }); row.appendChild(auto);
    var scene = el('div', 'fl-scene', '<svg class="fl-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fl-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'fl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'fl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }

    /* ---- which tap the student is holding, and the one main knob */
    var chips = el('div', 'fl-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Which arteriole to squeeze'); layer.el.appendChild(chips);
    X.TAPS.forEach(function(t){ var b = el('button', 'fl-chip', t.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st.tap = t.id; sync(); layout(true); use('tap-' + t.id); tour.did('tap'); }); chips.appendChild(b); t.b = b; });
    function tp(){ return X.tap(S.st.tap); }
    var knob = K.drag(layer, { key: 'hph-fl', label: 'How wide that arteriole is', min: X.B.rLo, max: X.B.rHi, step: 0.01, value: 1, track: [0, 0, 10, 0], chip: false,
      valuetext: function(v){ return tp().name + ' at ' + X.num(v, 2) + ' of its usual radius'; }, tag: function(v){ return X.num(v, 2) + '×'; },
      onInput: function(v){ first(); tp().set(S.st, v); EX = S.st; if(!knob.said){ knob.said = 1; use('knob'); } tour.did('knob'); sync(); words(); run(); } });
    knob.el.classList.add('fl-knob');
    // a quiet second knob: the pressure of the blood arriving
    var pknob = K.drag(layer, { key: 'hph-fl-p', quiet: true, label: 'The pressure of the blood arriving', min: X.B.PaLo, max: X.B.PaHi, step: 5, value: X.B.Pa0, track: [0, 0, 0, 10], chip: false,
      valuetext: function(v){ return 'Arterial pressure ' + X.num(v) + ' millimeters of mercury'; }, tag: function(v){ return X.num(v); }, tagSide: 'up',
      onInput: function(v){ first(); S.st.Pa = v; EX = S.st; sync(); words(); run(); use('pressure'); } });
    pknob.el.classList.add('fl-pknob');
    var dragging = false; window.addEventListener('pointerdown', function(e){ if(e.target.closest && e.target.closest('.fl-knob, .fl-pknob')) dragging = true; }, true);
    ['pointerup', 'pointercancel'].forEach(function(t){ window.addEventListener(t, function(){ if(dragging){ dragging = false; layout(); } }); });
    function sync(){
      var on = !S.q, w = X.which(S.st);
      knob.hide(!on); pknob.hide(!on); chips.hidden = !on; auto.hidden = !on;
      auto.setAttribute('aria-pressed', S.st.autoreg ? 'true' : 'false'); auto.classList.toggle('is-on', !!S.st.autoreg);
      X.TAPS.forEach(function(t){ t.b.setAttribute('aria-pressed', t.id === S.st.tap ? 'true' : 'false'); });
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
      knob.value(tp().get(S.st), false); pknob.value(S.st.Pa, false);
    }
    function restart(){ S.show = null; sync(); layout(true); words(); run(); }

    /* ================================================================ what the picture is showing now */
    function target(){ var o = X.solve(S.st); o.Pbs = S.st.Pbs; o.C = S.st.C; return o; }
    // every number on the picture eases from the last setting to this one, and the words are written from what is drawn (rule 14)
    var KEYS = ['Pg', 'GFR', 'RPF', 'FF', 'pi', 'piA', 'piE', 'net', 'out', 'load', 'ra', 'Pbs', 'C'];
    function ease(dt){
      var t = target(), k = 1 - Math.exp(-(dt || 0.016) * 7), i;
      if(!S.show || K.reduced()){ S.show = {}; for(i = 0; i < KEYS.length; i++) S.show[KEYS[i]] = t[KEYS[i]]; S.show.re = S.st.re; return S.show; }
      for(i = 0; i < KEYS.length; i++){ var q = KEYS[i]; S.show[q] += (t[q] - S.show[q]) * k; if(Math.abs(t[q] - S.show[q]) < Math.abs(t[q]) * 1e-4) S.show[q] = t[q]; }
      S.show.re += (S.st.re - S.show.re) * k; S.show.FF = S.show.RPF > 0 ? S.show.GFR / S.show.RPF : 0;
      return S.show;
    }
    function shown(){ return S.show || ease(); }
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt;
      var was = S.show ? S.show.GFR : null; ease(dt); if(!K.reduced()){ beat[0] += dt * clamp(S.show.RPF / X.REST.RPF, 0.04, 2.4); beat[1] += dt; } paint();
      if(was != null && S.show && Math.abs(was - S.show.GFR) > 0.005) words();
      if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 650 : 560) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(dragging && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000, g = { W: W, H: H, ph: ph, wide: wide };
      g.bar = ph ? 46 : 50; g.pw = ph ? 46 : 58;                                      // the chips at the top, the pressure knob's lane at the left
      // on a phone the forces go under the picture; beside it on anything wider
      var right = wide ? Math.round(W * 0.30) : 160, ry;
      if(ph){
        g.room = { x: g.pw, y: g.bar, w: W - g.pw - 6, h: Math.round((H - g.bar) * 0.485) };
        g.side = { x: 6, y: g.room.y + g.room.h + 6, w: W - 12, h: H - g.room.y - g.room.h - 62 };
        ry = H - 26; g.rail = [26, ry, W - 26, ry];
      } else {
        g.room = { x: g.pw, y: g.bar, w: W - g.pw - right, h: H - g.bar - 58 };
        g.side = { x: W - right + 10, y: g.bar + 4, w: right - 20, h: H - g.bar - 58 };
        ry = Math.min(g.room.y + g.room.h + 30, H - 24); g.rail = [g.room.x + 26, ry, g.room.x + g.room.w - 26, ry];
      }
      g.a = plan(g);
      G = g; bg = null;
      knob.place([g.rail[0], g.rail[1], g.rail[2], g.rail[3]], 'up');
      pknob.place([g.pw / 2, g.room.y + g.room.h - 30, g.pw / 2, g.room.y + 98], 'up');
      chips.style.left = (g.room.x + (ph ? 4 : 10)) + 'px'; chips.style.top = (ph ? 5 : 7) + 'px';
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function at(P, d, off){ var o = []; o.off = off || 0; return B.at(P, d, o); }
    /* ---- the renal corpuscle: where everything stands. Both arterioles come in at the top, the tubule leaves at the lower right */
    var DEG = PI / 180, MOUTH = 27 * DEG, GAP = 25 * DEG, INK = '#5E2A2E';
    function plan(g){
      var r = g.room, ph = g.ph, a = {}, ra = ph ? 10.5 : clamp(r.h * 0.05, 14, 23), i;
      a.ra0 = ra; a.re0 = ra * 0.84; a.wall = ra * 0.86;
      a.ay = r.y + (ph ? 44 : clamp(r.h * 0.185, 66, 84));
      a.R = Math.min((r.y + r.h - (ph ? 6 : 4) - a.ay - ra - 6) / 2.02, r.w * (ph ? 0.275 : 0.24));
      a.x = r.x + r.w * (ph ? 0.5 : 0.455); a.y = r.y + r.h - (ph ? 6 : 4) - a.R - (ph ? 4 : 6);
      a.T = a.R * 0.71; a.tr = a.R * 0.082; a.top = a.y - a.R;
      var R = a.R, T = a.T, x = a.x, y = a.y, off = R * 0.17, pole = a.top + R * 0.16;
      function p(th, k){ return [x + Math.cos(th) * T * k, y + R * 0.035 + Math.sin(th) * T * k]; }
      function petal(th, k, w, i2){ var j = (rnd(i2, 5) - 0.5) * 0.16; return B.long(B.smooth([[x - off * 0.75, pole], p(th + w * 1.5, k * 0.36), p(th + w * 1.15 + j, k * 0.72), p(th + w * 0.62, k * 0.98), p(th - w * 0.1, k * 1.01), p(th - w * 0.8, k * 0.93), p(th - w * 1.2 - j, k * 0.62), p(th - w * 1.3, k * 0.32), [x + off * 0.75, pole]])); }
      a.back = [185, 148, 112, 78, 42, 5].map(function(d, n){ return petal(d * DEG, 0.9, 0.23, n + 20); });
      a.front = [203, 166, 129, 92, 56, 20, -18].map(function(d, n){ return petal(d * DEG, 1, 0.215, n); });
      a.inner = [152, 92, 32].map(function(d, n){ return petal(d * DEG, 0.6, 0.36, n + 40); });
      // the arterioles: along the top of the picture, then down into the tuft
      var bend = R * (ph ? 0.5 : 0.42);
      a.aff = B.long(B.smooth([[-12, a.ay], [mix(r.x, x, 0.45), a.ay], [x - off - bend * 1.25, a.ay], [x - off - bend * 0.32, a.ay + R * 0.05], [x - off * 0.9, a.top + R * 0.05], [x - off * 0.75, pole + a.tr]]));
      a.eff = B.long(B.smooth([[x + off * 0.75, pole + a.tr], [x + off * 0.9, a.top + R * 0.05], [x + off + bend * 0.32, a.ay + R * 0.05], [x + off + bend * 1.25, a.ay], [mix(r.x + r.w, x, 0.45), a.ay], [r.x + r.w + 16, a.ay]]));
      // the stretch of each with the muscle that tightens
      a.ma = [x - off - bend * 1.3 - (ph ? 62 : 150), x - off - bend * 1.3]; a.me = [x + off + bend * 1.3, x + off + bend * 1.3 + (ph ? 62 : 150)];
      a.ma[0] = Math.max(a.ma[0], r.x + 4); a.me[1] = Math.min(a.me[1], r.x + r.w - 4);
      // the start of the proximal tubule
      var mx = x + Math.cos(MOUTH) * R, my = y + Math.sin(MOUTH) * R, ex = r.x + r.w + 16, ty = Math.min(my + R * 0.1, r.y + r.h - R * 0.34);
      a.tl = R * (ph ? 0.1 : 0.088); a.tw = R * (ph ? 0.13 : 0.125);
      a.tub = B.long(B.smooth([[x + Math.cos(MOUTH) * R * 0.93, y + Math.sin(MOUTH) * R * 0.93], [mx + R * 0.12, my + R * 0.045], [mix(mx, ex, 0.36), ty + R * 0.02], [mix(mx, ex, 0.68), ty - R * 0.08], [ex, ty - R * 0.02]]));
      // the ways of the filtrate: off a loop, round Bowman's space, out through the tubule
      a.ways = []; for(i = 0; i < 11; i++){
        var th = (210 - i * 22) * DEG, P = [p(th, 1.1)], n = Math.max(1, Math.round(Math.abs(th - MOUTH) / 0.2)), k; for(k = 1; k <= n; k++){ var t2 = mix(th, MOUTH, k / n), q = R * (0.885 + 0.045 * rnd(i * 9 + k, 2)); if(k === n) q = R * 0.92; P.push([x + Math.cos(t2) * q, y + Math.sin(t2) * q]); }
        for(k = 1; k <= 8; k++) P.push(at(a.tub, a.tub.all * k / 8, (rnd(i, 3) - 0.5) * a.tl * 0.8).slice(0, 2)); a.ways.push(B.long(B.smooth(P)));
      }
      a.far = Math.max.apply(null, a.ways.map(function(P2){ return P2.all; }));
      return a;
    }
    function nuc(c, x, y, rx, ry, a){ dot(c, x, y, rx, ry, '#6C4588', a); dot(c, x - rx * 0.25, y - ry * 0.25, rx * 0.35, ry * 0.35, 'rgba(255,240,255,.5)', a); }
    /* a tubule cut across: a ring of block-shaped cells round a clear hole */
    function ringT(c, x, y, r, sq, seed, al){
      c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(1, sq); var n = Math.max(7, Math.round(r / 3.4)), i;
      dot(c, 0, 0, r + 1.6, null, '#A9685C'); dot(c, 0, 0, r, null, B.rad(c, 0, 0, r * 0.3, r, ['#F6CBB2', '#E39C86']));
      for(i = 0; i < n; i++){ var a = (i + seed) / n * 2 * PI; line(c, [[Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45], [Math.cos(a) * r, Math.sin(a) * r]], 1, 'rgba(140,70,62,.55)'); nuc(c, Math.cos(a + PI / n) * r * 0.74, Math.sin(a + PI / n) * r * 0.74, r * 0.12, r * 0.12); }
      dot(c, 0, 0, r * 0.46, null, '#B97464'); dot(c, 0, 0, r * 0.42, null, '#F3F8FA'); c.restore();
    }
    function band(c, P, half, col){ // a band of its own width along a line; half may be a function of the place on it
      var i, n = P.length, L = [], Q = []; for(i = 0; i < n; i++){ var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, h = typeof half === 'function' ? half(P[i][0]) : half; L.push([P[i][0] - dy / m * h, P[i][1] + dx / m * h]); Q.push([P[i][0] + dy / m * h, P[i][1] - dx / m * h]); }
      c.beginPath(); L.concat(Q.reverse()).forEach(function(q, k){ if(k) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = col; c.fill();
    }
    function kidney(c, x, y, r){ // the same kidney as in the Loop of Henle Lab, with the place of the corpuscle marked in its cortex
      c.save(); c.translate(x, y); c.scale(r / 60, r / 60); c.beginPath(); c.moveTo(-34, -14); c.bezierCurveTo(-44, -44, -22, -62, 4, -60); c.bezierCurveTo(48, -56, 56, 52, 6, 60); c.bezierCurveTo(-20, 62, -46, 46, -34, 14); c.bezierCurveTo(-26, 6, -26, -6, -34, -14); c.closePath();
      c.save(); c.shadowColor = 'rgba(70,20,20,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = B.rad(c, 0, -10, 6, 72, ['#D8705E', '#B0443F', '#7E262C']); c.fill(); c.restore(); c.lineWidth = 2.4; c.strokeStyle = '#4E161C'; c.stroke();
      [-92, -56, -19, 19, 56, 92].forEach(function(a){ c.save(); c.translate(-8, 0); c.rotate(a * DEG); c.beginPath(); c.moveTo(15, 0); c.lineTo(40, -10.5); c.quadraticCurveTo(45, 0, 40, 10.5); c.closePath(); c.fillStyle = '#EDB39A'; c.fill(); for(var j = -2; j <= 2; j++) line(c, [[18, j * 0.9], [39, j * 3.6]], 0.9, 'rgba(150,60,60,.5)'); c.restore(); });
      c.beginPath(); c.moveTo(-42, -4); c.quadraticCurveTo(-24, -10, -14, -22); c.lineTo(-7, -19); c.quadraticCurveTo(-13, -8, 4, -7); c.lineTo(5, 6); c.quadraticCurveTo(-12, 7, -6, 19); c.lineTo(-14, 22); c.quadraticCurveTo(-24, 11, -42, 8); c.closePath(); c.fillStyle = '#F5DD98'; c.fill(); line(c, B.smooth([[-34, 2], [-44, 14], [-46, 34], [-46, 66]]), 7, '#E8C872');
      dot(c, 27, -31, 7, null, '#FFD23F'); dot(c, 27, -31, 3.4, null, '#8E1F24'); c.restore();
      return [x + 27 * r / 60, y - 31 * r / 60];
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, a = g.a, r = g.room, W = g.W, H = g.H, i, x, y, t; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      // the cortex around it: tissue, and other tubules cut across
      c.fillStyle = B.lin(c, 0, 0, W * 0.3, H, ['#E9B7A0', '#D99B86', '#BF7768']); c.fillRect(0, 0, W, H);
      for(i = 0; i < 260; i++){ x = rnd(i, 1) * W; y = rnd(i, 2) * H; t = rnd(i, 3) * 3; dot(c, x, y, 3 + t * 2, 1.2 + t * 0.5, i % 3 ? 'rgba(255,238,224,.26)' : 'rgba(120,52,52,.13)', rnd(i, 4) * 3); }
      var step = g.ph ? 46 : 84, far = a.R + step * 0.42; for(y = r.y - step * 0.6; y < H + step; y += step * 0.86) for(x = -step * 0.3, i = Math.round(y); x < W + step; x += step){ i += 7;
        var qx = x + (rnd(i, 1) - 0.5) * step * 0.3 + (Math.round(y / step) % 2) * step * 0.45, qy = y + (rnd(i, 2) - 0.5) * step * 0.24, qr = step * (0.27 + rnd(i, 3) * 0.1);
        if(Math.hypot(qx - a.x, qy - a.y) < far + qr * 0.5 || (!g.ph && qx < a.x && qx > r.x + 40 && qy > a.y - a.R * 0.45 && qy < r.y + r.h)) continue; ringT(c, qx, qy, qr, 0.8 + rnd(i, 4) * 0.2, rnd(i, 5), 0.6);
        dot(c, qx + step * 0.5, qy + step * 0.1, step * 0.07, null, 'rgba(150,40,44,.5)'); dot(c, qx + step * 0.5, qy + step * 0.1, step * 0.045, null, 'rgba(226,92,80,.7)'); }
      // where it is: the kidney, and a beam from the marked spot
      var kr = Math.min(62, a.R * 0.42), kx = r.x + 122; if(!g.ph && a.x - a.R - kx > kr){ var ky = r.y + r.h - kr - 26, m = kidney(document.createElement('canvas').getContext('2d'), kx, ky, kr);
        c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(a.x + Math.cos(212 * DEG) * a.R, a.y + Math.sin(212 * DEG) * a.R); c.lineTo(a.x + Math.cos(128 * DEG) * a.R, a.y + Math.sin(128 * DEG) * a.R); c.closePath(); c.fillStyle = 'rgba(255,247,220,.5)'; c.fill(); kidney(c, kx, ky, kr); B.pill(c, 'one of a million here', kx + 6, ky + kr + 14, 12, '#3A2320', '#FFF3DC', 'center', font); }
      else kidney(c, W - 26, 24, 19);
      // the capsule: the space that takes the filtrate, and its thin outer wall
      c.save(); c.shadowColor = 'rgba(80,24,24,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 5; dot(c, a.x, a.y, a.R + 7, null, '#F4D9C6'); c.restore();
      dot(c, a.x, a.y, a.R, null, B.rad(c, a.x - a.R * 0.2, a.y - a.R * 0.3, a.R * 0.3, a.R, ['#EAF7FC', '#CDEAF5', '#A9D6E8']));
      // the tubule: tall cells with a brush border, round the way out
      var P = a.tub, out = a.tl + a.tw, n = Math.round(P.all / (a.tw * 1.15)), s1;
      c.save(); c.shadowColor = 'rgba(80,24,24,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 4; band(c, P, out + 2.5, '#8E4A44'); c.restore(); band(c, P, out, '#EDA88C');
      for(s1 = -1; s1 <= 1; s1 += 2) for(i = 0; i < n; i++){ var d = P.all * (i + 0.5) / n, q0 = at(P, P.all * i / n, s1 * a.tl), q1 = at(P, P.all * i / n, s1 * out), m0 = at(P, d, s1 * (a.tl + a.tw * 0.56)), h0 = at(P, d, s1 * (a.tl + a.tw * 0.8)); dot(c, h0[0], h0[1], a.tw * 0.42, a.tw * 0.2, 'rgba(255,226,206,.5)'); line(c, [q0, q1], 1.2, 'rgba(142,74,68,.75)'); nuc(c, m0[0], m0[1], a.tw * 0.2, a.tw * 0.2); }
      band(c, P, a.tl + 0.5, '#B9685A'); for(s1 = -1; s1 <= 1; s1 += 2) for(i = 0; i < P.all / 2.6; i++) line(c, [at(P, i * 2.6, s1 * a.tl), at(P, i * 2.6, s1 * a.tl * 0.66)], 1.2, '#D98A74'); band(c, P, a.tl * 0.68, '#C4E6F3');
      // the outer wall, open at the top for the arterioles and at the tubule
      var o0 = Math.asin(Math.min(0.9, (a.tl + 1) / a.R)); [[-PI / 2 + GAP, MOUTH - o0], [MOUTH + o0, PI * 1.5 - GAP]].forEach(function(z){
        [[8, '#8E4A44'], [5.4, '#F7D8C4']].forEach(function(q){ c.beginPath(); c.arc(a.x, a.y, a.R + 2, z[0], z[1]); c.lineWidth = q[0] * (g.ph ? 0.75 : 1.15); c.lineCap = 'round'; c.strokeStyle = q[1]; c.stroke(); });
        var k = Math.max(2, Math.round((z[1] - z[0]) / 0.33)); for(var j = 0; j < k; j++){ var an = mix(z[0], z[1], (j + 0.5) / k); nuc(c, a.x + Math.cos(an) * (a.R + 1), a.y + Math.sin(an) * (a.R + 1), g.ph ? 2.4 : 3.6, g.ph ? 5 : 8.5, an); } });
      // the plates the knobs run on
      var plate = function(x0, y0, w, h){ B.rr(c, x0, y0, w, h, 12); c.fillStyle = B.lin(c, x0, y0, x0, y0 + h, ['#4A2A33', '#33202B']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); };
      if(!S.q){ plate(6, r.y + 4, g.pw - 12, r.h - 8); plate(g.ph ? 6 : r.x + 4, g.rail[1] - 21, g.ph ? W - 12 : r.w - 8, 42); }
      var p = g.side; c.save(); c.shadowColor = 'rgba(60,16,20,.4)'; c.shadowBlur = 12; c.shadowOffsetY = 3; c.fillStyle = B.lin(c, p.x, p.y, p.x + p.w, p.y + p.h, ['#FFFDF6', '#F6EEDD']); B.rr(c, p.x, p.y, p.w, p.h, 12); c.fill(); c.restore(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      g.tuft = drawTuft();
      return v;
    }
    /* the tuft: loops of capillary, each wrapped in the feet of the podocytes. Painted once; it fills and slackens with the pressure inside */
    function drawTuft(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, a = g.a, w = a.tr, foot = g.ph ? 2.2 : 4.2, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      function loop(P, dark, feet){
        line(c, P, w * 2 + (feet ? foot * 1.5 : 2) + 2, 'rgba(66,14,24,.35)');
        if(feet){ var n = Math.round(P.all / (g.ph ? 3.4 : 5.4)); for(var s1 = -1; s1 <= 1; s1 += 2) for(var k = 2; k < n - 1; k++) line(c, [at(P, P.all * k / n, s1 * w * 0.9), at(P, P.all * k / n, s1 * (w + foot * (k % 2 ? 1 : 0.8)))], g.ph ? 1.8 : 3, k % 2 ? '#7D5BAA' : '#A98BD0'); }
        line(c, P, w * 2 + 1.5, dark ? '#5A141B' : '#74171E'); line(c, P, w * 2 - 2, dark ? '#8F2428' : '#C5342F'); line(c, P, w * 1.15, dark ? '#A02B2D' : '#DB4B40');
        c.save(); c.translate(-w * 0.3, -w * 0.34); line(c, P, w * 0.28, dark ? 'rgba(255,190,176,.16)' : 'rgba(255,214,200,.42)'); c.restore();
      }
      a.back.forEach(function(P){ loop(P, true, false); });
      [0, 6, 1, 5, 2, 4, 3].forEach(function(k){ loop(a.front[k], false, true); }); a.inner.forEach(function(P){ loop(P, false, true); });
      // podocytes: a body with its nucleus, and long arms laid across the loops
      function podo(x, y, an, s0){ c.save(); c.translate(x, y); c.rotate(an); c.lineCap = 'round';
        [[-1, 0.9], [-0.5, 1.35], [0.45, 1.4], [1, 0.95]].forEach(function(q){ [['#4B2F70', 3.4], ['#A98BD0', 2]].forEach(function(z){ c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-s0 * 0.5, q[0] * s0 * 1.3, -s0 * 1.5 * q[1], q[0] * s0 * 1.7); c.lineWidth = z[1] * (g.ph ? 0.6 : 1); c.strokeStyle = z[0]; c.stroke(); }); });
        c.beginPath(); c.ellipse(0, 0, s0 * 0.72, s0 * 1.02, 0, 0, 2 * PI); c.fillStyle = B.rad(c, -s0 * 0.2, -s0 * 0.3, 1, s0 * 1.1, ['#E8DCF6', '#B99CDD', '#8E6DBC']); c.fill(); c.lineWidth = g.ph ? 1 : 1.6; c.strokeStyle = '#4B2F70'; c.stroke(); dot(c, 0, 0, s0 * 0.36, s0 * 0.5, '#5B3785'); dot(c, -s0 * 0.1, -s0 * 0.14, s0 * 0.12, null, 'rgba(255,240,255,.55)'); c.restore(); }
      for(i = 0; i < 6; i++){ var th = (185 - i * 37) * DEG, q = a.T * 1.0 + w * 0.55; podo(a.x + Math.cos(th) * q, a.y + a.R * 0.035 + Math.sin(th) * q, th, w * 1.02); }
      podo(a.x - a.R * 0.2, a.y - a.R * 0.06, 200 * DEG, w * 0.92); podo(a.x + a.R * 0.27, a.y + a.R * 0.2, 30 * DEG, w * 0.92);
      return v;
    }
    /* an arteriole cut lengthwise: rings of muscle round the blood. The same amount of muscle makes a thick ring when it is tight */
    function vessel(c, P, r0, k, zone, held){
      var g = G, a = g.a, wall = a.wall, r = r0 * k, area = Math.pow(r0 + wall, 2) - r0 * r0, thick = Math.sqrt(r * r + area) - r, e = g.ph ? 12 : 26, x, i, s1;
      function in1(px){ var t = clamp(Math.min(px - zone[0], zone[1] - px) / e + 0.5, 0, 1); return t * t * (3 - 2 * t); }
      function lum(px){ return mix(r0, r, in1(px)); } function thin(px){ return mix(wall * 0.34, thick, in1(px)); }
      if(held) band(c, P.filter(function(q){ return q[0] > zone[0] - 4 && q[0] < zone[1] + 4; }), function(px){ return lum(px) + thin(px) + (g.ph ? 5 : 8); }, 'rgba(159,232,200,.85)');
      band(c, P, function(px){ return lum(px) + thin(px) + 2; }, '#6E1B22'); band(c, P, function(px){ return lum(px) + thin(px); }, '#E9A08E');
      // the muscle cells, cut across, above and below
      var tight = clamp((1 - k) / 0.3, -0.8, 1), B0 = 'rgb(' + [mix(207, tight > 0 ? 158 : 226, Math.abs(tight)), mix(91, tight > 0 ? 28 : 132, Math.abs(tight)), mix(80, tight > 0 ? 40 : 116, Math.abs(tight))].map(Math.round) + ')'; // a tight ring is darker, a slack one paler
      var w = g.ph ? 8 : 14, n = Math.round((zone[1] - zone[0]) / w); w = (zone[1] - zone[0]) / n;
      for(s1 = -1; s1 <= 1; s1 += 2) for(i = 0; i < n; i++){ x = zone[0] + (i + 0.5) * w; var h = thin(x) / 2, y = a.ay + s1 * (lum(x) + h); c.beginPath(); c.ellipse(x, y, w * 0.56, h * 1.02, 0, 0, 2 * PI); c.fillStyle = B.rad(c, x - w * 0.15, y - h * 0.4, 0.5, Math.max(w * 0.6, h), k < 1 ? ['#F08A7C', B0, '#7E1A24'] : ['#F9C4B6', B0, '#B85A50']); c.fill(); c.lineWidth = g.ph ? 0.9 : 1.4; c.strokeStyle = '#6E1B22'; c.stroke(); dot(c, x, y, w * 0.16, Math.max(1, h * 0.36), '#5B1B3A'); }
      band(c, P, function(px){ return lum(px) + 1.8; }, '#FFE1D6'); band(c, P, lum, '#C8332F'); band(c, P, function(px){ return lum(px) * 0.58; }, '#DB4B40');
      // the rings run on behind the blood
      for(i = 1; i < n; i++){ x = zone[0] + i * w; c.beginPath(); c.ellipse(x, a.ay, w * 0.22, lum(x) * 0.96, 0, -PI / 2, PI / 2); c.lineWidth = g.ph ? 0.9 : 1.5; c.strokeStyle = 'rgba(110,20,28,.3)'; c.stroke(); }
      return lum;
    }
    function stamp(name, w, h, paint){ var G0 = G.st = G.st || {}, k = name; if(!G0[k]){ var v = document.createElement('canvas'), c = v.getContext('2d'), d = Math.max(2, dpr); v.width = Math.ceil(w * d); v.height = Math.ceil(h * d); c.scale(d, d); c.translate(w / 2, h / 2); paint(c); G0[k] = { v: v, w: w, h: h }; } return G0[k]; }
    function put(c, s1, x, y){ c.drawImage(s1.v, x - s1.w / 2, y - s1.h / 2, s1.w, s1.h); }
    /* ---- the corpuscle at work */
    var beat = [0, 0]; // how far the blood and the filtrate have run: they add up, so a new speed never makes them jump
    function glom(c, o){
      var g = G, a = g.a, r = g.room, ph = g.ph, hid = hideNums(), re = S.show ? S.show.re : S.st.re, sp = clamp(o.RPF / X.REST.RPF, 0.06, 2.4), i, k;
      // a blocked ureter: the space fills, and the capsule pushes back
      if(o.Pbs > X.B.Pbs0 + 1 && !hid) dot(c, a.x, a.y, a.R - 1, null, 'rgba(46,132,176,' + 0.34 * clamp((o.Pbs - X.B.Pbs0) / (X.B.Pbs0Block - X.B.Pbs0), 0, 1) + ')');
      // the two arterioles first, so that the loops grow out of their ends, and the red cells in them
      var L1 = vessel(c, a.aff, a.ra0, hid ? 1 : o.ra, a.ma, !S.q && S.st.tap === 'afferent'), L2 = vessel(c, a.eff, a.re0, hid ? 1 : re, a.me, !S.q && S.st.tap === 'efferent');
      var big = stamp('big', a.re0 * 1.5, a.re0 * 1.4, function(q){ B.cell(q, 0, 0, a.re0 * 0.62, 1); });
      [[a.aff, L1, 0], [a.eff, L2, 5]].forEach(function(z){ var n = Math.round(z[0].all / (ph ? 15 : 25)); for(i = 0; i < n; i++){ var d = ((beat[0] * 0.42 * 300 / z[0].all + (i + rnd(i, 6 + z[2]) * 0.4) / n) % 1) * z[0].all, m = at(z[0], d, 0), q = at(z[0], d, (rnd(i, 4 + z[2]) - 0.5) * Math.max(0, z[1](m[0]) - a.re0 * 0.55) * 1.3); put(c, big, q[0], q[1]); } });
      var sc = clamp(1 + (o.Pg - 55) * 0.0022, 0.93, 1.06), py = a.top + a.R * 0.16; if(hid) sc = 1;
      c.save(); c.translate(a.x, py); c.scale(sc, sc); c.translate(-a.x, -py); c.drawImage(g.tuft, 0, 0, g.W, g.H);
      var red = stamp('red', a.tr * 1.7, a.tr * 1.6, function(q){ B.cell(q, 0, 0, a.tr * 0.72, 1); }), gold = stamp('gold', a.tr * 1.3, a.tr * 1.2, function(q){ dot(q, 0, 0, a.tr * 0.36, a.tr * 0.31, '#8A5A0C', 0.4); dot(q, 0, 0, a.tr * 0.28, a.tr * 0.23, '#FFCF4D', 0.4); dot(q, -a.tr * 0.08, -a.tr * 0.08, a.tr * 0.09, null, '#FFF6D0'); });
      // red cells and proteins stay in the loops; the proteins crowd toward the way out as water leaves
      a.front.concat(a.inner).forEach(function(P, n){
        for(i = 0; i < 4; i++){ var u = 0.1 + 0.82 * ((beat[0] * 0.34 + i / 4 + rnd(n, 7)) % 1), q = at(P, u * P.all, (rnd(n * 5 + i, 8) - 0.5) * a.tr * 0.5); put(c, red, q[0], q[1]); }
        var np = Math.round(clamp(o.C / X.B.C0, 0.3, 1.6) * 5), pow = 1 / (1 + 3.2 * clamp(o.FF, 0, 0.6)); if(hid) np = 5;
        for(i = 0; i < np; i++){ var u2 = 0.1 + 0.82 * Math.pow((beat[0] * 0.34 + (i + 0.4) / np + rnd(n, 9)) % 1, hid ? 1 : pow), q2 = at(P, u2 * P.all, (i % 2 ? 1 : -1) * a.tr * 0.46); put(c, gold, q2[0], q2[1]); }
      });
      c.restore();
      // the drops: one for every 8 mL a minute, off the loops, round the space and away down the tubule
      var drop = stamp('drop', ph ? 9 : 15, ph ? 10 : 17, function(q){ var z = ph ? 3.1 : 5.2; q.beginPath(); q.moveTo(0, -z * 1.45); q.bezierCurveTo(z * 0.5, -z * 0.7, z, -z * 0.2, z, z * 0.35); q.arc(0, z * 0.35, z, 0, PI); q.bezierCurveTo(-z, -z * 0.2, -z * 0.5, -z * 0.7, 0, -z * 1.45); q.closePath(); q.fillStyle = B.lin(q, 0, -z, 0, z * 1.3, ['#8FD6F2', '#1F8FC4']); q.fill(); q.lineWidth = ph ? 0.8 : 1.3; q.strokeStyle = '#0E5C86'; q.stroke(); dot(q, -z * 0.32, z * 0.2, z * 0.22, z * 0.34, 'rgba(255,255,255,.85)'); });
      var nd = hid ? 12 : Math.min(40, Math.round(o.GFR / 8)); for(k = 0; k < nd; k++){ var P2 = a.ways[(k * 7) % a.ways.length], d3 = ((beat[1] * 0.11 + k * 0.618034) % 1) * a.far - a.far + P2.all, q3 = at(P2, d3, 0); if(d3 < 0) continue; c.globalAlpha = clamp(d3 / (a.R * 0.12), 0, 1); put(c, drop, q3[0], q3[1]); } c.globalAlpha = 1;
      names(c, o, hid);
    }
    function tag(c, t, x, y, px, col, bg, to){ // a name, with a line to what it names; never outside the room
      var r = G.room, w = B.wid(c, t, px, font) / 2 + px * 0.6 + 3; x = clamp(x, r.x + w, r.x + r.w - w); if(to){ line(c, [[x, y], to], 3.4, 'rgba(255,250,240,.9)'); line(c, [[x, y], to], 1.5, INK); dot(c, to[0], to[1], 3, null, INK); }
      B.pill(c, t, x, y, px, col, bg, 'center', font);
    }
    function names(c, o, hid){
      var g = G, a = g.a, r = g.room, ph = g.ph, px = ph ? 10.5 : 13, on = ['#07261F', '#9FE8C8'], no = ['#3A2320', '#FFF3DC'], A = !S.q && S.st.tap === 'afferent' ? on : no, E = !S.q && S.st.tap === 'efferent' ? on : no;
      var xa = mix(a.ma[0], a.ma[1], ph ? 0.42 : 0.5), xe = mix(a.me[0], a.me[1], ph ? 0.6 : 0.5), up = a.ay - a.ra0 - a.wall - (ph ? 14 : 23), dn = a.ay + a.ra0 + a.wall + (ph ? 15 : 22);
      if(!hid){ tag(c, 'In ' + X.num(o.RPF) + ' mL/min', xa, up, px, '#4A0F14', '#FFD0C8'); tag(c, 'On ' + X.num(o.out) + ' mL/min', xe, up, px, '#4A0F14', '#FFD0C8'); }
      tag(c, ph ? (S.st.autoreg ? 'Afferent, auto' : 'Afferent') : 'Afferent arteriole', xa - (ph ? 0 : 14), dn, px, A[0], A[1]); tag(c, ph ? 'Efferent' : 'Efferent arteriole', xe + (ph ? 0 : 14), dn, px, E[0], E[1]);
      if(S.st.autoreg && !ph) tag(c, 'autoregulation on', xa - 14, dn + 27, 12, '#07261F', '#B9EAD9');
      var ex = a.x + a.R; if(!hid) tag(c, X.num(o.Pg) + ' mmHg' + (ph ? '' : ' inside'), ex + (ph ? 40 : 92), a.y - a.R * (ph ? 0.12 : 0.3), ph ? 11 : 14, '#3B2A00', '#FFE08A', [a.x + a.T * 0.93, a.y - a.R * 0.08]);
      if(ph){ tag(c, 'Capsule', r.x + 30, r.y + r.h - 9, px, no[0], no[1], [a.x + Math.cos(140 * DEG) * a.R, a.y + Math.sin(140 * DEG) * a.R]); return; }
      if(a.x - a.R - r.x > 200) tag(c, 'Bowman’s capsule', a.x - a.R - 92, a.y - a.R * 0.14, px, no[0], no[1], [a.x - a.R - 2, a.y - a.R * 0.02]);
      else tag(c, 'Bowman’s capsule', r.x + 60, r.y + r.h - 14, px, no[0], no[1], [a.x + Math.cos(145 * DEG) * a.R, a.y + Math.sin(145 * DEG) * a.R]);
      var m = at(a.tub, a.tub.all * 0.62, a.tl + a.tw), low = m[1] + 24 < r.y + r.h ? 1 : -1; tag(c, 'start of the tubule', m[0], a.tub[a.tub.length - 1][1] + low * (a.tl + a.tw + 19), px, no[0], no[1]);
if(r.w > 700) [['protein, held back', G.st.gold], ['filtrate', G.st.drop]].forEach(function(q, k){ var w = B.wid(c, q[0], 12.5, font), lx = ex + 38, ly = a.y + a.R * 0.03 + k * 27; B.rr(c, lx, ly - 11, w + 34, 22, 11); c.fillStyle = '#FFF3DC'; c.fill(); put(c, q[1], lx + 14, ly); txt(c, q[0], lx + 26, ly + 0.5, 12.5, '#3A2320', 'left'); });
    }
    /* ---- the three forces and what comes of them, on the right */
    function side(c, o){
      var g = G, p = g.side, hid = hideNums(), two = p.w > p.h * 1.1, slim = p.w < 170, low = !two && !g.ph && p.h < 330, i;
      var bw = two ? p.w * 0.58 : p.w, x = p.x + (g.ph ? 8 : 14), w = bw - (g.ph ? 16 : 28);
      txt(c, slim ? 'The pushes' : 'What pushes the water', x + w / 2, p.y + (g.ph ? 14 : 18), g.ph ? 11.5 : 14, '#5B4A28', 'center');
      if(hid){ txt(c, 'The forces are filled in', p.x + p.w / 2, p.y + p.h * 0.42, g.ph ? 10.5 : 11.5, '#8A7A58', 'center', 800); txt(c, 'when you check', p.x + p.w / 2, p.y + p.h * 0.42 + 16, g.ph ? 10.5 : 11.5, '#8A7A58', 'center', 800); return; }
      var MAX = 80, rows = [['Blood pushes out', o.Pg, GOOD], ['Capsule pushes back', -o.Pbs, BACK], ['Proteins pull back', -o.pi, BACK]];
      var y0 = p.y + (g.ph ? 42 : 50), h = g.ph || low ? 15 : 19, gap = two ? Math.min(g.ph ? 41 : 36, (p.h - 56) / 4) : low ? 33 : g.ph ? 30 : 38;
      rows.forEach(function(q, i2){
        var y = y0 + i2 * gap, v = Math.abs(q[1]) / MAX * w;
        txt(c, q[0], x, y - (g.ph ? 8 : 9), slim ? 11 : g.ph ? 10.5 : 12, '#6B5B3A', 'left', 800);
        B.rr(c, x, y, w, h, 5); c.fillStyle = '#EDE2C9'; c.fill();
        c.save(); B.rr(c, x, y, w, h, 5); c.clip(); c.fillStyle = q[2]; if(q[1] > 0) c.fillRect(x, y, v, h); else c.fillRect(x + w - v, y, v, h); c.restore();
        var lab = X.num(Math.abs(q[1])) + ' mmHg', fits = v > B.wid(c, lab, g.ph ? 10.5 : 12, font) + 10;
        if(q[1] > 0) txt(c, lab, fits ? x + v - 5 : x + v + 5, y + h / 2, g.ph ? 10.5 : 12, fits ? '#FFFFFF' : '#2B2113', fits ? 'right' : 'left');
        else txt(c, lab, fits ? x + w - 5 : x + w - v - 5, y + h / 2, g.ph ? 10.5 : 12, fits ? '#FFFFFF' : '#2B2113', 'right');
      });
      var ny = y0 + 3 * gap;
      txt(c, 'What is left over', x, ny - (g.ph ? 8 : 9), g.ph ? 10.5 : 12, '#6B5B3A', 'left', 800);
      B.rr(c, x, ny, w, h, 5); c.fillStyle = '#EDE2C9'; c.fill();
      c.save(); B.rr(c, x, ny, w, h, 5); c.clip(); c.fillStyle = o.net > 0 ? '#1B6FB8' : BACK; c.fillRect(x, ny, Math.abs(o.net) / MAX * w, h); c.restore();
      var nv = Math.abs(o.net) / MAX * w, nl = X.num(o.net, 1) + ' mmHg', nf = nv > B.wid(c, nl, g.ph ? 10.5 : 12, font) + 10;
      txt(c, nl, nf ? x + nv - 5 : x + nv + 5, ny + h / 2, g.ph ? 10.5 : 12, nf ? '#FFFFFF' : '#2B2113', nf ? 'right' : 'left');
      // the cylinder of filtrate, filled to this minute's GFR
      var cy = two ? p.y + 26 : ny + (g.ph || low ? 32 : 40), ch = Math.max(low ? 34 : 56, (two ? p.y + p.h - 70 : p.y + p.h - (g.ph ? 62 : 74)) - cy);
      var cw = Math.min((two ? p.w * 0.34 : w) * 0.44 + (two ? 10 : 0), 54), cxp = two ? p.x + p.w * 0.79 : p.x + p.w / 2;
      c.beginPath(); c.moveTo(cxp - cw / 2, cy); c.lineTo(cxp - cw / 2, cy + ch - 9); c.quadraticCurveTo(cxp - cw / 2, cy + ch, cxp - cw / 2 + 9, cy + ch);
      c.lineTo(cxp + cw / 2 - 9, cy + ch); c.quadraticCurveTo(cxp + cw / 2, cy + ch, cxp + cw / 2, cy + ch - 9); c.lineTo(cxp + cw / 2, cy);
      c.fillStyle = 'rgba(159,216,238,.16)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#9FB7C4'; c.stroke();
      var f = clamp(o.GFR / 300, 0, 1), lev = cy + ch - f * (ch - 6);
      c.save(); c.beginPath(); c.rect(cxp - cw / 2 + 2, cy + 2, cw - 4, ch - 4); c.clip(); c.fillStyle = FILT; c.fillRect(cxp - cw / 2, lev, cw, cy + ch - lev); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(cxp - cw / 2, lev, cw, 2.4); c.restore();
      [0, 120, 300].forEach(function(q){ var ty = cy + ch - q / 300 * (ch - 6); line(c, [[cxp - cw / 2, ty], [cxp - cw / 2 + (q === 120 ? 12 : 8), ty]], q === 120 ? 2 : 1.4, q === 120 ? '#1D6B4F' : 'rgba(60,40,20,.5)');
        txt(c, q === 120 ? 'usual' : String(q), cxp + cw / 2 + 4, ty, g.ph ? 10 : 11, q === 120 ? '#1D6B4F' : '#6B5B3A', 'left', 800); });
      B.pill(c, X.num(o.GFR) + ' mL/min', cxp, cy + ch + (g.ph ? 14 : 16), g.ph ? 11.5 : 13.5, '#0B2A3A', '#CDE9F6', 'center', font);
      txt(c, (slim ? 'of ' : 'filtered, of ') + X.num(o.RPF) + ' passing', cxp, cy + ch + (g.ph ? 29 : 34), g.ph ? 10.5 : 12, '#6B5B3A', 'center', 800);
      txt(c, 'that is ' + X.num(o.FF * 100) + '%', cxp, cy + ch + (g.ph ? 42 : 50), g.ph ? 10.5 : 12, '#6B5B3A', 'center', 800);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, o = shown();
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); var x0 = S.q ? 0 : g.pw - 6; c.rect(x0, g.room.y, (g.ph ? g.W : g.side.x) - x0, g.room.h + 1); c.clip(); glom(c, o); c.restore();
      side(c, o);
      if(!S.q) { txt(c, 'Blood', g.pw / 2, g.room.y + 19, g.ph ? 10.5 : 12.5, '#FFF6E6', 'center', 800); txt(c, 'in', g.pw / 2, g.room.y + (g.ph ? 31 : 34), g.ph ? 10.5 : 12.5, '#FFF6E6', 'center', 800); txt(c, 'mmHg', g.pw / 2, g.room.y + (g.ph ? 44 : 50), g.ph ? 9.5 : 11.5, '#E9C9BE', 'center', 800); }
      if(S.q) B.pill(c, S.q.done && S.q.own ? 'This problem’s kidney' : hideNums() ? 'A kidney at rest, numbers hidden' : 'A kidney at rest', g.ph ? g.W / 2 : g.room.x + g.room.w / 2, g.ph ? 22 : g.rail[1], g.ph ? 10.5 : 13, '#2A1736', '#F0CBE0', 'center', font);
    }

    /* ---- words */
    function words(){
      var o = shown();
      cv.setAttribute('aria-label', 'An invented glomerulus between its two arterioles, with the three forces beside it. ' + (hideNums() ? 'The numbers are hidden while the question is open.'
        : 'The glomerulus is at ' + X.num(o.Pg) + ' millimeters of mercury, ' + X.num(o.RPF) + ' milliliters of plasma pass each minute and ' + X.num(o.GFR) + ' are filtered.'));
      if(S.q) return; cause.say(X.says(S.st, o)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var small = vis() < 620, cue = K.cue(layer, { key: 'hph-fl', text: vis() < 430 ? 'Squeeze' : small ? 'Drag to squeeze' : 'Drag to squeeze this arteriole', side: small ? 'left' : 'right', at: function(){ if(!G) return [40, 40]; return [mix(G.rail[0], G.rail[2], (tp().get(S.st) - X.B.rLo) / (X.B.rHi - X.B.rLo)) + (small ? -24 : 24), G.rail[1]]; } });
    var tour = K.tour({ key: 'hph-fl', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag the knob: the ring of muscle tightens and the blood slows.', target: function(){ return knob.el.querySelector('.tk2-knob'); } },
      { id: 'tap', text: 'Then squeeze the other arteriole. One is before the filter, one after it.', target: function(){ return chips; } },
      { id: 'case', text: 'Or take a case: a blocked ureter, low blood protein.', target: function(){ return pre; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'fl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = target(), R = X.REST;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'At rest', 'Now'],
        [['Pressure in the glomerulus, mmHg', X.num(R.Pg), X.num(o.Pg)], ['Capsule pressure, mmHg', X.num(X.B.Pbs0), X.num(S.st.Pbs)], ['Average pull of the proteins, mmHg', X.num(R.pi), X.num(o.pi)],
         ['Net pressure, mmHg', X.num(R.net, 1), X.num(o.net, 1)], ['Plasma flow, mL/min', X.num(R.RPF), X.num(o.RPF)], ['GFR, mL/min', X.num(R.GFR), X.num(o.GFR)],
         ['Filtration fraction, %', X.num(R.FF * 100), X.num(o.FF * 100)], ['Sodium filtered, mmol/min', X.num(R.load, 1), X.num(o.load, 1)]], 'This setting beside the rest one')) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.blind = p.type === 'tap' || p.type === 'table'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; S.show = null; S.st = X.state();                           // a question stands beside the kidney at rest, never the last problem's
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'fl-form'), msg = el('div', 'fl-msg'), sol = el('ol', 'fl-sol'), act = el('div', 'fl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'fl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'fl-op', '<input type="radio" name="fl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'fl-num', '<span class="fl-l">' + p.lab + '</span><span class="fl-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri fl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var dec = p.dec != null ? p.dec : p.unit === '%' || p.key < 10 ? 2 : 0, ans = inp ? X.num(p.key, dec) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, dec); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'fl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // the picture ends at the kidney the problem was about
        if(p.type === 'tap') S.st = X.state({ ra: p.st.ra, re: p.st.re, tap: p.kind.indexOf('aff') === 0 ? 'afferent' : 'efferent' });
        else if(p.type === 'table') S.st = X.state(p.kind === 'affDown' ? { ra: 0.92, tap: 'afferent' } : p.kind === 'affUp' ? { ra: 1.08, tap: 'afferent' } : p.kind === 'effDown' ? { re: 0.9 } : { re: 1.1 });
        else S.st = X.state();
        q.own = p.type === 'tap' || p.type === 'table';
        q.place(); sync(); layout(true); words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp2 = s.root.querySelector('.ls-dock'); if(narrow() && tp2 && tp2.scrollIntoView) tp2.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; S.show = null; sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fl-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__fl = { S: S, G: function(){ return G; }, now: function(){ return target(); }, set: function(o){ S.st = X.state(o); EX = S.st; restart(); }, settle: function(){ S.show = null; ease(); words(); paint(); }, mode: function(m){ go(m, false); } };
  });
})();
