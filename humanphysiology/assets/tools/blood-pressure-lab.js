/* Blood Pressure Lab (humanphysiology/tools/blood-pressure-lab.html): docs/tools-v2-blood-pressure-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: pressure is output times resistance, and the reflex moves both, winning back most of a change, not all of it.

   An invented person on a tilt table, seen from the side, with a glass chest and neck: the carotid sinus and its nerve to the medulla,
   the nerves back to the heart and to the arterioles, and the veins of the legs that fill when the table tips. Pulses run along each
   nerve at the rate it is firing. A trace of mean pressure runs beside it, with a faint second trace of the same push with the reflex off.
   S.st is the setting; S.s is how far the two answers have come (xf the heart, xs the vessels and veins); every number is from
   HphMath.bloodPressureLab. Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js). */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.bloodPressureLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'blood-pressure-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', INK = '#1B2230', NERVE = '#F2D06B', SYMP = '#F0A33C', ART = '#C8332F', VEN = '#5C7FBF', OFFC = '#9AA7B8', TRACE = '#FF6B57';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = { st: X.state(), s: { xf: X.B.x0, xs: X.B.x0 } }, S = { mode: 'explore', q: null, st: EX.st, s: EX.s, t: 0, hist: [], off: [] }, dpr = 1, font = 'sans-serif', bg = null, G = null;

    /* ---- the stage */
    var stage = el('div', 'bp-stage'), head = K.head({ purpose: 'Push the pressure. How much does the reflex win back?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'bp-row'), pre = el('div', 'bp-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'bp-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); var n = X.state(p.s); S.st.push = n.push; S.st.v = n.v; S.st.reset = n.reset; X.CUTS.forEach(function(q){ S.st.cut[q.id] = n.cut[q.id]; }); restart(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var scene = el('div', 'bp-scene', '<svg class="bp-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="bp-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'bp-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'bp-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }

    /* ---- the controls on the picture: which push, how big, and the three nerves */
    var chips = el('div', 'bp-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'The push'); layer.el.appendChild(chips);
    X.PUSH.forEach(function(P){ var b = el('button', 'bp-chip', P.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); if(S.st.push !== P.id){ S.st.push = P.id; S.st.v = 0; } restart(); use('push-' + P.id); tour.did('push'); }); chips.appendChild(b); P.b = b; });
    // one knob for three pushes: it runs 0 to 100 and each push reads its own value off it, so the rail never changes length
    function fromPct(pct){ var P = X.push(S.st.push); return clamp(Math.round(pct / 100 * P.max / P.step) * P.step, 0, P.max); }
    function toPct(v){ var P = X.push(S.st.push); return clamp(v / P.max * 100, 0, 100); }
    var knob = K.drag(layer, { key: 'hph-bp', label: 'How big the push is', min: 0, max: 100, step: 1, value: 0, track: [0, 0, 10, 0], chip: false,
      valuetext: function(v){ return X.push(S.st.push).word(fromPct(v)); }, tag: function(v){ var P = X.push(S.st.push), x = fromPct(v); return x + (P.unit === 'mL' ? ' mL' : P.unit); },
      onInput: function(v){ first(); S.st.v = fromPct(v); keep(); run(); if(!knob.said){ knob.said = 1; use('knob'); } tour.did('knob'); } });
    knob.el.classList.add('bp-knob');
    var cuts = {}; X.CUTS.forEach(function(q){ var b = el('button', 'bp-cut', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6.5" r="3"/><circle cx="6" cy="17.5" r="3"/><path d="M8.6 8.2 20 17M8.6 15.8 20 7"/></svg><span></span>'); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st.cut[q.id] = !S.st.cut[q.id]; restart(); use('cut-' + q.id); tour.did('cut'); }); layer.el.appendChild(b); cuts[q.id] = b; });
    var dragging = false; window.addEventListener('pointerdown', function(e){ if(e.target.closest && e.target.closest('.bp-knob')) dragging = true; }, true); ['pointerup', 'pointercancel'].forEach(function(t){ window.addEventListener(t, function(){ if(dragging){ dragging = false; layout(); } }); });
    function sync(){
      var P = X.push(S.st.push), w = X.which(S.st), on = !S.q || S.q.p.live;
      knob.hide(!on); chips.hidden = !on; X.CUTS.forEach(function(q){ var b = cuts[q.id], y = S.st.cut[q.id]; b.hidden = !on; b.classList.toggle('is-on', y); b.lastChild.textContent = (y ? 'mend ' : 'cut ') + ((G ? G.ph : vis() < 660) ? q.short.replace(/ nerves?$/, '') : q.short); b.setAttribute('aria-label', (y ? 'Mend: ' : 'Cut: ') + q.name); });
      X.PUSH.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === S.st.push ? 'true' : 'false'); }); X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
      knob.value(toPct(Math.min(S.st.v, P.max)));
    }
    function keep(){ if(!S.q) EX = { st: S.st, s: S.s }; }

    /* ================================================================ time: the reflex answers while the clock runs */
    var raf = 0, last = 0, clock = 0, seen = true, HIST = 32;                 // seconds of trace
    function restart(){ S.s = { xf: X.B.x0, xs: X.B.x0 }; S.t = 0; S.said = 0; S.hist = []; S.off = []; keep(); sync(); if(K.reduced()) fill(); words(); layout(true); run(); }
    function fill(){ var s = { xf: X.B.x0, xs: X.B.x0 }, so = s, i; S.hist = []; S.off = []; for(i = 0; i <= HIST * 4; i++){ var t = i / 4 - 2; S.hist.push(t < 0 ? X.REST.MAP : X.steady(S.st, s).MAP); S.off.push(t < 0 ? X.REST.MAP : X.steady(S.st, { xf: X.B.x0, xs: X.B.x0 }).MAP); if(t >= 0) s = X.advance(S.st, s, 0.25); } S.s = s; S.t = HIST; }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ if(!S.hist.length) fill(); paint(); return; }
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt; S.t += dt;
      S.s = X.advance(S.st, S.s, dt);
      var o = X.steady(S.st, S.s), f = X.steady(S.st, { xf: X.B.x0, xs: X.B.x0 });
      S.hist.push(o.MAP); S.off.push(f.MAP); var n = Math.ceil(HIST / dt * 0.016) + 400; if(S.hist.length > 2400){ S.hist.splice(0, S.hist.length - 2400); S.off.splice(0, S.off.length - 2400); }
      if(S.t - (S.said || 0) > 0.5){ S.said = S.t; words(); } paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function moving(){ return !K.reduced() && S.t < 25 && Math.abs(X.want(X.steady(S.st, S.s), S.st) - S.s.xs) > 0.012; }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 560 : 540) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(dragging && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000 || !ph && H < 540, g = { W: W, H: H, ph: ph, wide: wide };
      g.bar = ph ? 44 : 50;                                     // the push chips
      if(wide){ var px = Math.round(W * 0.42); g.pw = px; g.gr = { x: W - px + 14, y: 16, w: px - 30, h: Math.min(250, H * 0.46) }; g.room = { x: 0, y: g.bar, w: W - px, h: H - g.bar - 52 }; }
      else { g.pw = 0; g.gr = { x: 8, y: H - (ph ? 150 : 162), w: W - 16, h: ph ? 142 : 154 }; g.room = { x: 0, y: g.bar, w: W, h: g.gr.y - g.bar - 48 }; }
      g.k = Math.min(g.room.w / 620, (g.room.h - 30) / 520);     // 560 units from the feet to the crown, so the figure fits lying and standing
      var ry = Math.min(g.room.y + g.room.h + (ph ? 24 : 26), H - 26); g.rail = [g.room.x + 26, ry, g.room.x + g.room.w - 26, ry];
      g.dial = [g.room.x + g.room.w - (wide ? 86 : ph ? 52 : 74), g.room.y + (ph ? 54 : 60), Math.min(wide ? 62 : ph ? 36 : 54, g.room.h * 0.19)];
      G = g; bg = null; knob.place([g.rail[0], g.rail[1], g.rail[2], g.rail[3]], 'up'); body(); place(); paint(); if(cue.active()) cue.place();
    }
    /* where every part of the person is, at this tilt */
    function body(){
      var g = G, k = g.k, a = -(S.st.push === 'tilt' ? S.st.v : 0) * PI / 180, co = Math.cos(a), si = Math.sin(a);
      g.foot = { x: g.room.x + g.room.w * (g.wide ? 0.46 : 0.5) - 250 * k * co, y: g.room.y + g.room.h - 14 - 34 * k * (1 - co) };            // the feet stay on the floor, the figure stays centred
      g.tilt = a; g.at = function(x, y){ return [g.foot.x + (x * co - y * si) * k, g.foot.y + (x * si + y * co) * k]; };   // x from the feet toward the head, y up from the table
      g.parts = { neck: g.at(386, -54), head: g.at(448, -62), heart: g.at(300, -58), gut: g.at(210, -40), legs: g.at(96, -40), brain: g.at(470, -74) };
    }
    function place(){
      var g = G, w = g.ph ? 94 : 130, h = 38, x = g.room.x + (g.ph ? 6 : 12), y0 = g.room.y + (g.ph ? 60 : 72), bot = g.room.y + g.room.h - 4;
      g.cutAt = [];
      [cuts.sensor, cuts.heart, cuts.vessel].forEach(function(b, i){ var y = Math.min(y0 + i * (h + 9), bot - (3 - i) * (h + 9)); b.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; g.cutAt.push([x + w, y + h / 2]); });
      chips.style.left = (g.room.x + (g.ph ? 6 : 10)) + 'px'; chips.style.top = (g.ph ? 5 : 7) + 'px';
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      // a clinic room by day: wall, window, curtain, cabinet with a sink, chart of the eye test, floor
      var r = g.room, fy = r.y + r.h, x0 = r.x, w = r.w, u = Math.min(w / 780, (r.h + r.y) / 490), i, x, y, sk = fy - 58 * u;
      c.fillStyle = '#5F717B'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(x0, 0, w, g.wide ? H : g.gr.y - 4); c.clip();
      c.fillStyle = B.lin(c, 0, 0, 0, fy, ['#DCE8E8', '#CFDFE0', '#BFD2D5']); c.fillRect(x0, 0, w, fy); c.fillStyle = '#A9C2C5'; c.fillRect(x0, sk, w, fy - sk); c.fillStyle = '#EEF4F2'; c.fillRect(x0, sk - 5 * u, w, 5 * u);
      c.fillStyle = B.lin(c, 0, fy - 2, 0, H, ['#7C8D94', '#5A6B74', '#4A5A63']); c.fillRect(x0, fy - 2, w, H - fy + 4); c.fillStyle = '#F4F7F5'; c.fillRect(x0, fy - 9 * u, w, 7 * u); c.fillStyle = 'rgba(30,50,60,.25)'; c.fillRect(x0, fy - 2, w, 2);
      for(i = 0; i < 9; i++) line(c, [[x0 + w * (i / 8), fy], [x0 + w * (0.5 + (i / 8 - 0.5) * 1.5), fy + 60]], 1, 'rgba(255,255,255,.12)');
      // the window, with trees and hills outside and light falling on the wall
      var wx = x0 + w * (g.ph ? 0.36 : 0.30), wy = r.y + (g.ph ? 40 : 26 * u), ww = g.ph ? w * 0.32 : 250 * u, wh = g.ph ? r.h * 0.36 : 176 * u;
      c.save(); c.shadowColor = 'rgba(40,60,70,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#FBFCFA'; c.fillRect(wx - 9 * u, wy - 9 * u, ww + 18 * u, wh + 18 * u); c.restore();
      c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.fillStyle = B.lin(c, 0, wy, 0, wy + wh, ['#8EC5EA', '#CBE7F5', '#EAF5EE']); c.fillRect(wx, wy, ww, wh);
      [[0.22, 0.2, 1], [0.7, 0.32, 0.8]].forEach(function(q){ [[-16, 2, 11], [0, -3, 15], [16, 2, 11]].forEach(function(e){ dot(c, wx + ww * q[0] + e[0] * u * q[2], wy + wh * q[1] + e[1] * u * q[2], e[2] * u * q[2], e[2] * 0.7 * u * q[2], 'rgba(255,255,255,.9)'); }); });
      dot(c, wx + ww * 0.25, wy + wh * 1.12, ww * 0.55, wh * 0.45, '#A9CDA0'); dot(c, wx + ww * 0.85, wy + wh * 1.14, ww * 0.5, wh * 0.42, '#8FBD8B');
      for(i = 0; i < 9; i++){ x = wx + ww * (i + 0.5) / 9; y = wy + wh * (0.9 - 0.06 * rnd(i, 2)); line(c, [[x, y], [x, wy + wh]], 3 * u, '#7A5A3C'); dot(c, x, y - 8 * u, (11 + 5 * rnd(i, 1)) * u, (13 + 6 * rnd(i, 3)) * u, i % 2 ? '#5E9A62' : '#6FAB6C'); } c.restore();
      c.fillStyle = '#FBFCFA'; c.fillRect(wx + ww / 2 - 3 * u, wy, 6 * u, wh); c.fillRect(wx, wy + wh * 0.45, ww, 5 * u); c.fillRect(wx - 14 * u, wy + wh + 7 * u, ww + 28 * u, 8 * u); c.fillStyle = 'rgba(60,80,90,.22)'; c.fillRect(wx - 14 * u, wy + wh + 15 * u, ww + 28 * u, 3 * u);
      // a curtain on its rail at the left, behind the scissors
      var cw = w * (g.ph ? 0.3 : 0.215); line(c, [[x0, r.y + 6], [x0 + cw + 24 * u, r.y + 6]], 4 * u, '#8FA0A6'); for(i = 0; i < 9; i++){ x = x0 + cw * i / 9; c.fillStyle = B.lin(c, x, 0, x + cw / 9, 0, ['#8CBFC0', '#B4DBD8', '#7FB3B6']); c.beginPath(); c.moveTo(x, r.y + 9); c.lineTo(x + cw / 9 + 1, r.y + 9); c.lineTo(x + cw / 9 + 1, fy - 40 * u); c.quadraticCurveTo(x + cw / 18, fy - 32 * u, x, fy - 40 * u); c.closePath(); c.fill(); dot(c, x + cw / 18, r.y + 8, 3 * u, null, '#6F8188'); }
      // a cabinet with a sink, gloves and a soap bottle at the right
      var bx = x0 + w * (g.ph ? 0.80 : 0.785), bw = x0 + w - bx + 4, bt = fy - 118 * u; c.fillStyle = '#F3F1EA'; c.fillRect(bx, bt, bw, fy - bt - 3); c.fillStyle = '#8A9AA0'; c.fillRect(bx, fy - 10 * u, bw, 8 * u); c.fillStyle = '#6F8A93'; c.fillRect(bx - 7 * u, bt - 9 * u, bw + 7 * u, 10 * u);
      [0, 1].forEach(function(j){ c.lineWidth = 1.5; c.strokeStyle = '#C9C6BA'; c.strokeRect(bx + 8 * u + j * bw / 2, bt + 10 * u, bw / 2 - 14 * u, 88 * u); line(c, [[bx + bw / 2 + (j ? 9 : -9) * u, bt + 42 * u], [bx + bw / 2 + (j ? 9 : -9) * u, bt + 60 * u]], 3.4 * u, '#8A9AA0'); });
      if(g.wide || g.ph){                                                           // on a tablet the readings hang here instead
      line(c, B.smooth([[bx + bw * 0.66, bt - 8 * u], [bx + bw * 0.66, bt - 44 * u], [bx + bw * 0.56, bt - 50 * u], [bx + bw * 0.49, bt - 36 * u]]), 5 * u, '#8FA0A8'); c.fillStyle = '#DDE7EA'; c.fillRect(bx + bw * 0.36, bt - 13 * u, bw * 0.42, 5 * u);
      B.rr(c, bx + 8 * u, bt - 39 * u, 34 * u, 30 * u, 3 * u); c.fillStyle = '#5B9BC8'; c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(bx + 14 * u, bt - 32 * u, 22 * u, 7 * u); dot(c, bx + 25 * u, bt - 39 * u, 9 * u, 4 * u, '#CFE6F5');
      B.rr(c, bx + bw * 0.83, bt - 34 * u, 14 * u, 25 * u, 4 * u); c.fillStyle = '#F2B96B'; c.fill(); c.fillStyle = '#7A6A58'; c.fillRect(bx + bw * 0.83 + 5 * u, bt - 43 * u, 4 * u, 9 * u);
      }
      c.restore();
      if(g.wide){ c.fillStyle = B.lin(c, g.gr.x - 10, 0, W, 0, ['#EFE4D0', '#F8F0E1']); c.fillRect(g.gr.x - 10, 0, W - g.gr.x + 10, H); c.fillStyle = '#8C6F52'; c.fillRect(g.gr.x - 10, 0, 5, H); }
      return v;
    }
    /* ---- the person on the tilt table */
    function person(c, o){
      var g = G, k = g.k, at = g.at, pool = clamp(o.pooled / 0.7, 0, 1), i;
      function P(L){ return L.map(function(q){ return at(q[0], q[1]); }); }
      function limb(pts, w, col, cap){ line(c, B.smooth(P(pts)), w * k, col, cap); }
      var fy = g.room.y + g.room.h - 6;
      // what has been lost, in a bag on a stand behind the table
      if(o.bled > 0.001){ var bg2 = at(150, -150), bw = 40 * k, bh = 62 * k, px0 = bg2[0] + bw * 0.95; line(c, [[bg2[0], bg2[1] - bh / 2 - 9 * k], [bg2[0], bg2[1] - bh / 2]], 2.4 * k, '#5C6E79'); line(c, [[bg2[0], bg2[1] - bh / 2 - 9 * k], [px0, bg2[1] - bh / 2 - 9 * k], [px0, fy]], 4 * k, '#71838D'); line(c, [[px0 - 20 * k, fy], [px0 + 20 * k, fy]], 5 * k, '#5C6E79'); c.save(); c.translate(bg2[0], bg2[1]);
        B.rr(c, -bw / 2, -bh / 2, bw, bh, 8 * k); c.fillStyle = 'rgba(255,255,255,.72)'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#6C7F8B'; c.stroke();
        var f = clamp(o.bled / 1.2, 0, 1); c.save(); B.rr(c, -bw / 2 + 2, -bh / 2 + 2, bw - 4, bh - 4, 6 * k); c.clip(); c.fillStyle = '#8E1D23'; c.fillRect(-bw / 2, bh / 2 - f * (bh - 4), bw, f * bh + 4); c.restore(); c.restore();
        if(!S.q || S.q.done) B.pill(c, Math.round(o.bled * 1000) + ' mL lost', clamp(bg2[0], g.room.x + 60, g.room.x + g.room.w - 60), clamp(bg2[1] + bh * 0.8, g.room.y + 14, g.room.y + g.room.h - 8), g.ph ? 10 : 11.5, '#2A0F12', '#F3C9C2', 'center', font);
      }
      // the tilt table, with its post and foot
      var t0 = at(-26, -6), t1 = at(548, -6), t2 = at(548, -30), t3 = at(-26, -30);
      c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(t1[0], t1[1]); c.lineTo(t2[0], t2[1]); c.lineTo(t3[0], t3[1]); c.closePath(); c.fillStyle = '#48596B'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2B3845'; c.stroke();
      var h0 = at(0, -18);
      line(c, [[h0[0], h0[1]], [h0[0], fy]], 9 * k, '#3B4A58'); line(c, [[h0[0] - 42 * k, fy], [h0[0] + 42 * k, fy]], 7 * k, '#3B4A58');
      dot(c, h0[0], h0[1], 7 * k, 7 * k, '#8C9AA8');                                    // the hinge at the feet
      dot(c, (at(20, 0)[0] + at(540, 0)[0]) / 2, fy + 3, Math.max(60, Math.abs(at(540, 0)[0] - at(20, 0)[0]) * 0.55), 6 * k, 'rgba(20,35,45,.22)');
      // legs: the far one first, then the near one, each with its vein
      [[-62, '#33587A', '#1C2E4C'], [-30, '#3E6B8E', '#24395F']].forEach(function(q, n){
        var y = q[1];
        limb([[22, q[0]], [120, q[0] + 4], [216, q[0] - 2]], 40, q[1]);
        B.rr(c, 0, 0, 0, 0, 0);
        var sh = at(8, q[0] + 2); c.save(); c.translate(sh[0], sh[1]); c.rotate(g.tilt); B.rr(c, -18 * k, -13 * k, 36 * k, 26 * k, 9 * k); c.fillStyle = '#4A3A2C'; c.fill(); c.restore();
        var vein = P([[30, q[0] - 10], [110, q[0] - 8], [190, q[0] - 12], [240, q[0] - 16]]);
        line(c, B.smooth(vein), (5 + 9 * pool) * k, q[2]); line(c, B.smooth(vein), (2.5 + 8 * pool) * k, VEN);
      });
      // trunk and hips in a shirt, then the arm
      limb([[198, -44], [268, -48], [330, -52], [376, -50]], 74, '#E6E0D2');
      limb([[368, -22], [300, -12], [246, -16]], 22, '#D9D2C2'); var hand = at(232, -18); dot(c, hand[0], hand[1], 11 * k, 9 * k, '#E3AD88');
      // the glass window over the chest, with the heart beating inside
      var ch = at(332, -58); c.save(); c.translate(ch[0], ch[1]); c.rotate(g.tilt);
      c.beginPath(); c.ellipse(0, 0, 58 * k, 40 * k, 0, 0, 2 * PI); c.fillStyle = 'rgba(206,235,255,.22)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(120,160,190,.8)'; c.stroke();
      var beat = K.reduced() ? 0 : Math.pow(Math.max(0, Math.sin(clock * o.HR / 60 * 2 * PI)), 1.6);
      B.heart(c, 0, 2 * k, 0.3 * k * (1 + 0.05 * (o.SV / 80 - 1)), beat); c.restore();
      // neck and head, lying face up: the nose points away from the table
      limb([[378, -48], [404, -54]], 44, '#E3AD88');
      var hd = at(452, -60); c.save(); c.translate(hd[0], hd[1]); c.rotate(g.tilt);
      c.beginPath(); c.ellipse(0, 0, 46 * k, 38 * k, 0, 0, 2 * PI); c.fillStyle = '#E3AD88'; c.fill();
      c.beginPath(); c.moveTo(-10 * k, -36 * k); c.quadraticCurveTo(6 * k, -48 * k, 18 * k, -34 * k); c.quadraticCurveTo(24 * k, -24 * k, 10 * k, -26 * k); c.closePath(); c.fillStyle = '#E3AD88'; c.fill();   // the nose
      c.save(); c.beginPath(); c.ellipse(0, 0, 46 * k, 38 * k, 0, 0, 2 * PI); c.clip();
      c.fillStyle = '#4A3527'; c.beginPath(); c.ellipse(14 * k, 6 * k, 40 * k, 38 * k, 0, 0, 2 * PI); c.fill();                       // hair over the back of the head
      c.fillStyle = '#C98B6A'; c.beginPath(); c.ellipse(-26 * k, 14 * k, 12 * k, 10 * k, 0, 0, 2 * PI); c.fill(); c.restore();        // the ear side in shadow
      dot(c, -4 * k, -18 * k, 3.4 * k, 3.4 * k, '#3A2A20'); line(c, [[-20 * k, 20 * k], [-4 * k, 22 * k]], 2.4 * k, '#B9775B');        // eye and mouth
      c.restore();
      if(pool > 0.03 && (!S.q || S.q.done)){ var lb = at(110, -34); B.pill(c, Math.round(o.pooled * 1000) + ' mL in the legs', clamp(lb[0], g.room.x + 70, g.room.x + g.room.w - 70), clamp(lb[1] + 34 * k, g.room.y + 14, g.room.y + g.room.h - 8), g.ph ? 10 : 11.5, '#10243A', '#BBD3F2', 'center', font); }
    }
    /* ---- the nerves, with their pulses */
    function nerves(c, o){
      var g = G, at = g.at, k = g.k, fire = X.firing(o.Pc, S.st), symp = clamp((S.s.xs - 0.1) / 0.9, 0, 1), sympF = clamp((S.s.xf - 0.1) / 0.9, 0, 1);
      var up = B.long(B.smooth([at(404, -74), at(424, -84), at(446, -82)])), toH = B.long(B.smooth([at(450, -74), at(420, -62), at(386, -58), at(344, -58)])), toV = B.long(B.smooth([at(450, -70), at(400, -44), at(320, -36), at(230, -34), at(150, -36)]));
      var W = [[up, NERVE, fire, S.st.cut.sensor, 'sensor'], [toH, SYMP, sympF, S.st.cut.heart, 'heart'], [toV, SYMP, symp, S.st.cut.vessel, 'vessel']];
      if(g.cutAt && (!S.q || S.q.p.live)) W.forEach(function(q, i){ var a = g.cutAt[i], b = B.at(q[0], q[0].all * 0.52); c.setLineDash([4, 4]); line(c, [[a[0] + 2, a[1]], [b[0], b[1]]], 1.5, q[3] ? 'rgba(170,30,60,.85)' : 'rgba(30,52,70,.6)'); c.setLineDash([]); if(q[3]){ var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } });
      W.forEach(function(q){ line(c, q[0], 7 * k, 'rgba(10,20,32,.55)'); line(c, q[0], 4.6 * k, q[3] ? OFFC : q[1]); });
      // the carotid sinus: a bulge in the artery of the neck, drawn stretched by the pressure it feels
      var nk = at(392, -62), sn = at(400, -74); c.save(); c.translate(sn[0], sn[1]); c.rotate(g.tilt);
      var r = (7 + 7 * clamp((o.Pc - 40) / 110, 0, 1)) * k; line(c, [[-18 * k, 16 * k], [0, 0], [16 * k, -12 * k]], 9 * k, '#8E1D23'); line(c, [[-18 * k, 16 * k], [0, 0], [16 * k, -12 * k]], 6 * k, ART);
      dot(c, 0, 0, r, r * 0.8, '#E2554C'); c.lineWidth = 2; c.strokeStyle = '#7E1F2A'; c.stroke(); for(var i = 0; i < 5; i++){ var a = -0.5 + i * 0.5; line(c, [[Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9], [Math.cos(a) * (r + 7 * k), Math.sin(a) * (r + 7 * k)]], 1.8 * k, S.st.cut.sensor ? OFFC : NERVE); } c.restore();
      // pulses along each nerve, as many as it is firing
      if(!K.reduced()) W.forEach(function(q, n){ if(q[3]) return; var N = Math.round(1 + q[2] * 7), P = q[0]; for(var i = 0; i < N; i++){ var u = ((clock * (0.3 + q[2] * 0.5) + i / N + n * 0.11) % 1) * P.all, p = B.at(P, u); dot(c, p[0], p[1], 3.1 * k, null, '#FFF6E6'); } });
      else W.forEach(function(q){ if(q[3]) return; var N = Math.round(1 + q[2] * 7), P = q[0]; for(var i = 0; i < N; i++){ var p = B.at(P, (i + 0.5) / N * P.all); dot(c, p[0], p[1], 3.1 * k, null, '#FFF6E6'); } });
      // the medulla
      var br = at(470, -82); c.save(); c.translate(br[0], br[1]); c.rotate(g.tilt); dot(c, 0, 0, 17 * k, 13 * k, '#C98274'); c.lineWidth = 1.6; c.strokeStyle = '#8A3B47'; c.stroke(); for(i = 0; i < 4; i++) line(c, [[-11 * k, (-5 + i * 3.4) * k], [11 * k, (-6 + i * 3.4) * k]], 1.2 * k, 'rgba(110,40,46,.6)'); c.restore();
      if(!S.q || S.q.done){
        var sens = S.st.cut.sensor ? 'Sensors: not reporting' : 'Sensors firing ' + (fire < 0.3 ? 'slowly' : fire > 0.66 ? 'fast' : 'at a middling rate');
        var px = g.ph ? 11 : 12.5, tilt = Math.abs(Math.sin(g.tilt)), sbg = S.st.cut.sensor ? '#E6EDF5' : '#FFECB8';
        if(g.ph) B.pill(c, sens, g.room.x + g.room.w - 6, g.dial[1] + g.dial[2] + 54, px, '#102030', sbg, 'right', font);        // under the readings, where the head never comes
        else {
          // each name stands clear of the body, on the side the table tips away from, with a line to what it names; the second keeps off the first and off the buttons
          var h = px * 1.7, boxes = g.cutAt && (!S.q || S.q.p.live) ? g.cutAt.map(function(q){ return [q[0] - 65, q[1], 65, 19]; }) : []; boxes.push([g.dial[0], g.dial[1], g.dial[2] + 4, g.dial[2] + 24]);
          [['Medulla', at(474, -132), at(470, -84), '#E6EDF5'], [sens, at(386, -166), sn, sbg]].forEach(function(q){
            var w2 = B.wid(c, q[0], px, font) / 2 + px * 0.6, x = clamp(q[1][0] - w2 * tilt, g.room.x + w2 + 4, g.room.x + g.room.w - w2 - 4), y = clamp(q[1][1], g.room.y + 14, g.room.y + g.room.h - 12), hit = function(yy){ return boxes.some(function(b){ return Math.abs(x - b[0]) < w2 + b[2] + 5 && Math.abs(yy - b[1]) < h / 2 + b[3] + 4; }); };
            for(var j = 0; j < 40 && hit(y); j++) y += (j % 2 ? 1 : -1) * 6 * (j + 1);
            y = clamp(y, g.room.y + 14, g.room.y + g.room.h - 12); boxes.push([x, y, w2, h / 2]); line(c, [[x + w2 * 0.8 * tilt, y], q[2]], 1.6, '#24394B'); dot(c, q[2][0], q[2][1], 2.6, null, '#24394B'); B.pill(c, q[0], x, y, px, '#102030', q[3], 'center', font); });
        }
      }
    }
    /* ---- the trace of mean pressure */
    function chart(c, o){
      var g = G, R = g.gr, hid = hideNums(), pad = { l: g.ph ? 34 : 40, r: 10, t: g.ph ? 24 : 26, b: g.ph ? 20 : 22 }, i;
      c.fillStyle = g.wide ? '#FFFDF6' : 'rgba(255,253,246,.96)'; B.rr(c, R.x, R.y, R.w, R.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      var x0 = R.x + pad.l, x1 = R.x + R.w - pad.r, y0 = R.y + pad.t, y1 = R.y + R.h - pad.b, yOf = function(p){ return mix(y1, y0, clamp((p - 30) / 110, 0, 1)); };
      [40, 60, 80, 100, 120].forEach(function(p){ var y = yOf(p); line(c, [[x0, y], [x1, y]], 1, 'rgba(120,100,60,.17)'); txt(c, String(p), x0 - 5, y, g.ph ? 10.5 : 12, '#5B4A28', 'right', 800); });
      line(c, [[x0, yOf(X.REST.MAP)], [x1, yOf(X.REST.MAP)]], 1.6, 'rgba(10,107,74,.5)'); txt(c, 'lying still', x1 - 3, yOf(X.REST.MAP) - 8, g.ph ? 10.5 : 12, '#0A6B4A', 'right', 800);
      txt(c, 'Mean arterial pressure, mmHg', (x0 + x1) / 2, R.y + (g.ph ? 12 : 13), g.ph ? 11.5 : 13.5, '#4A3A1C', 'center');
      var n = S.hist.length; if(!n || hid){ if(hid) txt(c, 'The trace is hidden while the question is open', (x0 + x1) / 2, yOf(50), g.ph ? 11 : 12.5, '#8A7A58', 'center', 800); return; }
      var span = HIST, tOf = function(t){ return mix(x0, x1, clamp((t + 2) / (span + 2), 0, 1)); }, st = Math.max(1, Math.floor(n / 300)), shown = Math.min(S.t, span);
      line(c, [[tOf(-2), yOf(X.REST.MAP)], [tOf(0), yOf(X.REST.MAP)]], g.ph ? 2.6 : 3.2, TRACE);
      [[S.off, OFFC, 2, true], [S.hist, TRACE, g.ph ? 2.6 : 3.2, false]].forEach(function(q){ var P = [], L = q[0], m = L.length - 1 || 1; for(i = 0; i <= m; i += st) P.push([tOf(i / m * shown), yOf(L[i])]); if(P.length < 2) P.push([tOf(shown), yOf(L[m])]);
        if(q[3]) c.setLineDash([5, 4]); line(c, P, q[2], q[1]); c.setLineDash([]); if(P.length) dot(c, P[P.length - 1][0], P[P.length - 1][1], q[3] ? 3 : 4.4, null, q[1]); });
      var lx = x0 + 6; txt(c, 'with the reflex', lx, y0 + 4, g.ph ? 10.5 : 12, '#C93A28', 'left', 800); if(!S.st.cut.sensor) txt(c, 'with it off', lx, y0 + (g.ph ? 16 : 19), g.ph ? 10.5 : 12, '#56616E', 'left', 800);
      for(i = 0; i <= 30; i += 10){ var x = tOf(i); if(x < x1 - 8) txt(c, i + ' s', x, y1 + (g.ph ? 10 : 11), g.ph ? 10.5 : 12, '#5B4A28', 'center', 800); }
    }
    /* the push split in two: what the reflex took out, and what is left */
    function split(c){
      var g = G, d = X.split(S.st), push = d.push, left = d.left, x = g.gr.x + 6, w = g.gr.w - 12, y = g.gr.y + g.gr.h + 40 + 4 * 25 + 14, h = 26;
      if(hideNums()) return;
      txt(c, 'This push, taken out and left' + (d.neck ? ', where the sensors sit' : ''), x, y - 14, 12.5, '#5B4A28', 'left');
      if(Math.abs(push) < 1.2){ txt(c, 'Push the pressure with the knob to see this.', x, y + h / 2, 12.5, '#8A7A58', 'left', 700); return; }
      var f = d.took; B.rr(c, x, y, w, h, 8); c.fillStyle = '#E9DCC2'; c.fill();
      c.save(); B.rr(c, x, y, w, h, 8); c.clip(); c.fillStyle = '#1D6B4F'; c.fillRect(x, y, w * f, h); c.fillStyle = '#B3124A'; c.fillRect(x + w * f, y, w * (1 - f), h); c.restore();
      var tookW = w * f; if(tookW > 76) txt(c, Math.round(f * 100) + '% taken out', x + 8, y + h / 2, 12, '#FFFFFF', 'left'); if(w - tookW > 54) txt(c, Math.round((1 - f) * 100) + '% left', x + w - 8, y + h / 2, 12, '#FFFFFF', 'right');
      if(w > 400) txt(c, 'The whole push is ' + X.num(Math.abs(push)) + ' mmHg' + (S.st.cut.sensor ? ', and with the sensors cut off nothing is taken out.' : d.full ? ', and at the heart it is all taken back.' : ', so the gain is ' + X.num(d.gain, 1) + '.'), x, y + h + 15, 12, '#6B5B3A', 'left', 700);
    }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function paint(){
      if(!G) return; var c = cx, g = G, o = X.steady(S.st, S.s), hid = hideNums();
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(g.room.x, g.room.y, g.room.w, g.room.h + 44); c.clip(); body(); person(c, o); nerves(c, o); c.restore();
      B.dial(c, g.dial[0], g.dial[1], g.dial[2], o.MAP, { max: 160, step: 40, rest: X.REST.MAP, unit: 'mmHg', font: font, hide: hid });
      txt(c, 'Mean pressure', g.dial[0], g.dial[1] - g.dial[2] - (g.ph ? 10 : 14), g.ph ? 11.5 : 13.5, INK, 'center');
      var rows = [['Rate', hid ? '?' : Math.round(o.HR) + ' a minute'], ['Stroke volume', hid ? '?' : Math.round(o.SV) + ' mL'], ['Output', hid ? '?' : X.num(o.CO, 1) + ' L/min'], ['Resistance', hid ? '?' : X.num(o.TPR, 1)]];
      if(g.ph) rows = [['Rate', hid ? '?' : Math.round(o.HR) + '/min'], ['Resistance', hid ? '?' : X.num(o.TPR, 1)]];
      var wr = g.wide, ry = wr ? g.gr.y + g.gr.h + 40 : g.dial[1] + g.dial[2] + (g.ph ? 14 : 22), rx = wr ? g.gr.x + 6 : g.room.x + g.room.w - (g.ph ? 6 : 10), px = g.ph ? 11 : wr ? 14 : 12.5;
      if(wr) txt(c, 'Where it stands now', rx, g.gr.y + g.gr.h + 17, 13, '#5B4A28', 'left');
      if(!wr && !g.ph){ B.rr(c, rx - 158, ry - 13, 164, rows.length * 18 + 8, 10); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
      rows.forEach(function(q, i){ var y = ry + i * (g.ph ? 16 : wr ? 25 : 18);                           // on a narrow screen they hang from the right edge, so nothing is cut off
        if(wr){ txt(c, q[0], rx, y, px, '#5B4A28', 'left', 800); txt(c, q[1], rx + 132, y, px, INK, 'left'); }
        else { txt(c, q[1], rx, y, px, INK, 'right'); txt(c, q[0], rx - B.wid(c, q[1], px, font) - 8, y, px, '#30455A', 'right', 800); } });
      chart(c, o); if(g.wide) split(c);
    }

    /* ---- words */
    function words(){
      var o = X.steady(S.st, S.s), hid = hideNums();
      cv.setAttribute('aria-label', 'An invented person on a tilt table, with the sensors of the neck, the medulla and the nerves to the heart and the arterioles. ' + (hid ? 'The numbers are hidden while the question is open.' : 'Mean pressure ' + Math.round(o.MAP) + ' millimeters of mercury, rate ' + Math.round(o.HR) + ' a minute, stroke volume ' + Math.round(o.SV) + ' milliliters, resistance ' + X.num(o.TPR, 1) + '.'));
      if(S.q) return; cause.say(X.says(S.st, S.s, moving())); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    // beside the knob, not over it: above the rail it lay on the cut buttons where the picture is short (1024 by 768)
    var cue = K.cue(layer, { key: 'hph-bp', text: 'Drag to tilt the table up', side: 'right', at: function(){ if(!G) return [40, 40]; return [clamp(mix(G.rail[0], G.rail[2], toPct(S.st.v) / 100), G.rail[0], G.room.x + G.room.w - 230), G.rail[1]]; } });
    var tour = K.tour({ key: 'hph-bp', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag the knob: the table tips up and blood pools in the legs.', target: function(){ return knob.el.querySelector('.tk2-knob'); } },
      { id: 'cut', text: 'Cut a nerve and push again. That half of the answer is gone.', target: function(){ return cuts.heart; } },
      { id: 'push', text: 'Try another push: lose blood, or open the arterioles with a drug.', target: function(){ return chips; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'bp-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var on = X.settle(S.st).o, off = X.settle(S.st, 1).o, g = X.gain(S.st);
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'Lying still', 'With the reflex', 'With it off'], [['Mean pressure, mmHg', X.num(X.REST.MAP), X.num(on.MAP), X.num(off.MAP)], ['Rate a minute', X.num(X.REST.HR), X.num(on.HR), X.num(off.HR)], ['Stroke volume, mL', X.num(X.REST.SV), X.num(on.SV), X.num(off.SV)], ['Output, L/min', X.num(X.REST.CO, 2), X.num(on.CO, 2), X.num(off.CO, 2)], ['Resistance', X.num(X.REST.TPR, 1), X.num(on.TPR, 1), X.num(off.TPR, 1)]], 'Where this push settles' + (isFinite(g) && g > 0 ? ', gain at the sensors ' + X.num(g, 1) : ''))) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'bp-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.live = false; p.blind = p.type === 'cut'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; S.st = p.st ? X.state(q.done ? p.st : { push: p.st.push, v: p.st.v }) : X.state();   // which nerve is cut is the answer: it is not on the picture until Check
      S.s = { xf: X.B.x0, xs: X.B.x0 }; S.t = 0; S.hist = []; S.off = []; if(K.reduced()) fill();
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'bp-form'), msg = el('div', 'bp-msg'), sol = el('ol', 'bp-sol'), act = el('div', 'bp-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'bp-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'bp-op', '<input type="radio" name="bp-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'bp-num', '<span class="bp-l">' + p.lab + '</span><span class="bp-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri bp-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var ans = inp ? X.num(p.key, p.unit === 'mmHg' ? 1 : p.unit === 'L/min' ? 2 : 1) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === 'mmHg' ? 1 : p.unit === 'L/min' ? 2 : 1); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'bp-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(p.st) S.st = X.state(p.st); S.s = { xf: X.B.x0, xs: X.B.x0 }; S.t = 0; S.said = 0; S.hist = []; S.off = []; if(K.reduced()) fill();
        q.place(); sync(); layout(true); words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX.st; S.s = EX.s; S.t = 99; S.hist = []; S.off = []; if(K.reduced()) fill(); sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'bp-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__bp = { S: S, G: function(){ return G; }, now: function(){ return X.steady(S.st, S.s); }, set: function(o){ Object.assign(S.st, X.state(o)); restart(); }, wait: function(){ for(var i = 0; i < 400; i++) S.s = X.advance(S.st, S.s, 0.25); S.t = 99; words(); paint(); }, mode: function(m){ go(m, false); } };
  });
})();
