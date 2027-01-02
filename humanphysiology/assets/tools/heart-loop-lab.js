/* Heart Loop Lab (humanphysiology/tools/heart-loop-lab.html): docs/tools-v2-heart-loop-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: filling, the load and the strength of the muscle each move a different side of the pressure-volume loop.

   A left ventricle cut open beside its loop, on one volume scale: the inner edge of the wall and the point on the loop move
   together through the beat, the valves open and shut at the corners, and the blood that leaves fills a glass beside it.
   The student grabs the side of the loop that the chosen influence moves. Every number is from HphMath.heartLoopLab.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js) for the lettering and the red cells. */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.heartLoopLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'heart-loop-lab', clamp = B.clamp, mix = B.mix, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', BLOOD = '#C8332F', DARKB = '#6E1B22', LOOP = '#C2242B', OLD = '#9A8769', ESL = '#1D6B4F', EDL = '#5D7F9E', INK = '#1B2230';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, old: null, t: 0 }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

    /* ---- the stage */
    var stage = el('div', 'hl-stage'), head = K.head({ purpose: 'Each influence moves one side of the loop. Which one?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'hl-row'), pre = el('div', 'hl-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'hl-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); keepOld(); arrive(X.state(p.s)); EX = S.st; restart(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var scene = el('div', 'hl-scene', '<svg class="hl-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="hl-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'hl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'hl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }

    /* ---- which side of the loop the student is holding: three quiet chips on the picture */
    var chips = el('div', 'hl-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Which side of the loop to move'); layer.el.appendChild(chips);
    X.HANDS.forEach(function(h){ var b = el('button', 'hl-chip', h.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st.hand = h.id; sync(); layout(true); use('hand-' + h.id); tour.did('hand'); }); chips.appendChild(b); h.b = b; });
    /* ---- with motion off the beat stands still, so it is stepped by hand, one phase at a time */
    var step = el('button', 'hl-chip hl-step', 'Next phase'); step.type = 'button'; layer.el.appendChild(step);
    step.addEventListener('click', function(){ S.t = ((Math.floor(S.t * 4) + 1) % 4 + 0.5) / 4; paint(); use('step'); say(phase(X.beat(view()), Math.floor(S.t * 4)) + '.'); });
    /* ---- the one main control: a knob ON the loop, at the side the chosen influence moves */
    var o0 = function(){ return X.beat(view()); };
    var hand = function(){ return X.hand(S.st.hand); };
    // one knob for three influences: its range follows the one being held (the kit reads these every time it clamps)
    var hOpt = { key: 'hph-hl', label: 'The side of the loop you are holding', min: X.B.fillLo, max: X.B.fillHi, step: 0.5, value: X.B.fill0, chip: false,
      at: function(){ return G ? spot() : [0, 0]; }, dir: function(){ return S.st.hand === 'fill' ? 0 : S.st.hand === 'load' ? 90 : -62; },
      pick: function(x, y){ return G ? fromXY(x, y) : null; },
      keys: function(v, key, big){ var h = hand(), d = h.step * (big ? 10 : 1), q = /Right|Up|PageUp/.test(key) ? d : /Left|Down|PageDown/.test(key) ? -d : 0;
        if(key === 'Home') return h.lo; if(key === 'End') return h.hi; return q ? clamp(h.get(S.st) + q, h.lo, h.hi) : null; },
      valuetext: function(){ var h = hand(), o = o0(); return h.what + ' ' + X.num(h.get(S.st), 1) + ' ' + h.unit + '. The ventricle ejects ' + X.num(o.SV) + ' milliliters, ending at ' + X.num(o.Pes) + ' millimeters of mercury.'; },
      tag: function(){ var h = hand(), o = o0(); return S.st.hand === 'fill' ? X.num(o.EDV) + ' mL' : S.st.hand === 'load' ? X.num(o.Pes) + ' mmHg' : 'E ' + X.num(h.get(S.st), 1); },
      tagSide: function(){ return S.st.hand === 'fill' ? 'right' : 'up'; }, bounds: function(){ return G ? [G.pl.x + 4, G.pl.y + 4, G.pl.x + G.pl.w - 4, G.pl.y + G.pl.h - 4] : [0, 0, 300, 300]; },
      onStart: function(){ if(!S.q) keepOld(); },
      onInput: function(v){ first(); S.from = null; hand().set(S.st, v); if(!S.q) EX = S.st; if(!knob.said){ knob.said = 1; use('knob'); } tour.did('knob'); sync(); words(); run(); } };
    var knob = K.handle(layer, hOpt);
    knob.el.classList.add('hl-knob');
    function limits(){ var h = hand(); hOpt.min = h.lo; hOpt.max = h.hi; hOpt.step = h.step; }
    /* where the knob sits, and what a finger on the plot means, for each of the three influences */
    function spot(){
      var o = o0(), g = G; if(!g) return [0, 0];
      if(S.st.hand === 'fill') return [g.vx(o.EDV), g.py(o.EDP)];
      if(S.st.hand === 'load') return [g.vx(o.ESV), g.py(o.Pes)];
      return [g.vx(X.B.V0 + g.Eref / view().E), g.py(g.Eref)];                                   // a point far up the end-systolic line, where it is easy to grab
    }
    function fromXY(x, y){
      var g = G, h = hand(); if(!g) return null;
      if(S.st.hand === 'fill') return clamp(X.edpOf(clamp(g.iv(x), 60, 260), S.st.stiff), h.lo, h.hi);
      if(S.st.hand === 'load'){ var P = clamp(g.ip(y), 20, 190), o = X.beat(S.st), SV = o.EDV - X.B.V0 - P / S.st.E; return SV > 4 ? clamp(P / SV / (1 - S.st.leak), h.lo, h.hi) : h.hi; }
      var V = clamp(g.iv(x), X.B.V0 + 8, 240); return clamp(g.Eref / (V - X.B.V0), h.lo, h.hi);
    }
    function keepOld(){ S.oldSt = X.state(S.st); S.old = X.beat(S.oldSt); }
    function sync(){
      var on = !S.q, w = X.which(S.st); limits();
      knob.hide(!on); chips.hidden = !on; step.hidden = !K.reduced();
      X.HANDS.forEach(function(h){ h.b.setAttribute('aria-pressed', h.id === S.st.hand ? 'true' : 'false'); });
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
      if(G && on) knob.value(hand().get(S.st), false), knob.place();
    }
    /* a case, or a problem's own beat, arrives over 0.7 s: `view` is the state that is drawn at this moment, and every number on the
       picture and in the sentence is worked out from it. A drag acts at once. */
    function arrive(st){ S.from = K.reduced() ? null : X.state(Object.assign({ free: true }, view())); S.tw = 0; S.st = st; }
    function view(){ return S.from ? X.between(S.from, S.st, S.tw * S.tw * (3 - 2 * S.tw)) : S.st; }
    function restart(){ sync(); layout(true); words(); run(); }

    /* ================================================================ the beat, running */
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt;
      if(S.from){ S.tw += dt / 0.7; if(S.tw >= 1 || K.reduced()) S.from = null; if(!S.q){ knob.place(); words(); } }
      if(!K.reduced()) S.t = (S.t + dt * (view().HR / 60) * 0.55) % 1;                       // a little slower than the real rate, so the corners can be seen
      paint(); if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick);
    }
    // where the beat is now: volume, pressure, which phase, and how far through it
    function now(o, st){
      if(K.reduced() && !S.t) S.t = 0.625;                                                 // a still beat stands in the middle of ejection
      var P = X.path(st, o), x = S.t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), f = x - i, ph = Math.min(3, Math.floor(S.t * 4));
      return { V: P[i][0] + (P[i + 1][0] - P[i][0]) * f, P: P[i][1] + (P[i + 1][1] - P[i][1]) * f, ph: ph, u: S.t * 4 - ph, path: P };
    }
    function phase(o, ph){ return ['Filling', o.leak ? 'Pressure climbing, mitral valve leaking' : 'Pressure climbing, both valves shut', 'Ejecting', o.leak ? 'Pressure falling, mitral valve leaking' : o.ar ? 'Pressure falling, aortic valve leaking' : 'Pressure falling, both valves shut'][ph]; }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 640 : 640) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(knob.dragging && knob.dragging() && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 900, g = { W: W, H: H, ph: ph, wide: wide, Eref: 150 };
      g.bar = ph ? 46 : 50;
      if(wide){ var hw = Math.round(W * (W < 1100 ? 0.46 : 0.42)); g.room = { x: 0, y: g.bar, w: hw, h: H - g.bar - 10 }; g.plot = { x: hw + 10, y: 18, w: W - hw - 24, h: H - 46 }; }
      else { var hh = Math.round(Math.min(H * 0.52, 336)); g.room = { x: 0, y: g.bar, w: W, h: hh }; g.plot = { x: 4, y: g.bar + hh + 2, w: W - 12, h: H - g.bar - hh - 12 }; }
      var pad = { l: ph ? 36 : 44, r: ph ? 12 : 16, t: ph ? 22 : 26, b: ph ? 30 : 34 };
      g.pl = { x: g.plot.x + pad.l, y: g.plot.y + pad.t, w: g.plot.w - pad.l - pad.r, h: g.plot.h - pad.t - pad.b };
      g.VMAX = 260; g.PMAX = 200;
      g.vx = function(v){ return g.pl.x + clamp(v / g.VMAX, 0, 1) * g.pl.w; }; g.py = function(p){ return g.pl.y + g.pl.h - clamp(p / g.PMAX, 0, 1) * g.pl.h; };
      g.iv = function(x){ return (x - g.pl.x) / g.pl.w * g.VMAX; }; g.ip = function(y){ return (g.pl.y + g.pl.h - y) / g.pl.h * g.PMAX; };
      // the drawing is sized so that the whole of it fits: the arch of the aorta above, the apex of a full ventricle below, the glass at the side
      g.k = Math.min(g.room.w / 312, (g.room.h - (ph ? 54 : 72)) / 292);
      g.heart = [g.room.x + g.room.w / 2 - 24 * g.k, Math.round(g.room.y + (ph ? 26 : 38) + 180 * g.k + Math.max(0, (g.room.h - (ph ? 54 : 72) - 292 * g.k) * 0.4))];
      g.glass = [g.heart[0] + 150 * g.k, g.heart[1] + 26 * g.k];
      G = g; bg = null;
      chips.style.left = (g.room.x + (ph ? 6 : 10)) + 'px'; chips.style.top = (ph ? 5 : 7) + 'px';
      step.style.left = chips.style.left; step.style.top = (g.room.y + g.room.h - (ph ? 42 : 50)) + 'px';
      sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2A3B4A', '#192936', '#12202C']); c.fillRect(0, 0, W, H);
      // the chest: both lungs behind the heart, held back so that the heart is the thing you see
      var r = g.room, x = g.heart[0], y = g.heart[1], k = g.k;
      c.save(); c.beginPath(); c.rect(r.x, r.y - 50, r.w + 30, r.h + 60); c.clip();
      var ls = k * 1.28, lx = clamp(r.w * 0.33, 118 * k, 160 * k); c.globalAlpha = 0.42; B.lung(c, x + 20 * k - lx, y - 34 * k, ls, -1, 0); B.lung(c, x + 20 * k + lx, y - 34 * k, ls, 1, 0); c.globalAlpha = 1;
      c.fillStyle = B.rad(c, x + 20 * k, y - 30 * k, 40 * k, 190 * k, ['rgba(18,32,44,.72)', 'rgba(18,32,44,.42)', 'rgba(18,32,44,0)']); c.fillRect(r.x, r.y - 50, r.w + 30, r.h + 60);
      c.restore();
      var p = g.plot; c.fillStyle = B.lin(c, p.x, p.y, p.x + p.w, p.y + p.h, ['#FFFDF6', '#F6EEDD']); B.rr(c, p.x, p.y, p.w, p.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      return v;
    }
    /* ---- the left ventricle, cut open from the front: a thick muscular wall, a chamber the size of the volume it holds
       now, the mitral valve with its cords and papillary muscles on the left, the aortic valve and the aorta on the right */
    function vshape(c, x, y, w, h){                                                  // a ventricle: wide at the valves, rounded at the apex
      c.beginPath(); c.moveTo(x - w, y - h * 0.70);
      c.bezierCurveTo(x - w * 1.04, y + h * 0.30, x - w * 0.64, y + h, x, y + h);
      c.bezierCurveTo(x + w * 0.64, y + h, x + w * 1.04, y + h * 0.30, x + w, y - h * 0.70);
      c.quadraticCurveTo(x + w * 0.56, y - h * 0.98, x, y - h * 0.94);
      c.quadraticCurveTo(x - w * 0.56, y - h * 0.98, x - w, y - h * 0.70); c.closePath();
    }
    function heart(c, o, N){
      var g = G, k = g.k, x = g.heart[0], y = g.heart[1], V = N.V, hid = hideNums(), mum = !!(S.q && !S.q.done && S.q.p.mum), i, still = K.reduced(), fs = g.ph ? 10 : 11.5, sm = g.ph ? 9.5 : 10.5;
      var open = { mitral: N.ph === 0, aortic: N.ph === 2 }, regM = o.leak && !open.mitral, regA = o.ar && (N.ph === 3 || N.ph === 0);
      var rr = Math.pow(clamp(V, 10, 280) / 120, 1 / 2.5);                            // the chamber grows with its volume, flattened so a change is easy to see
      var w = 52 * k * rr, h = 70 * k * rr, wall = clamp(21 * k * (1.3 - 0.4 * rr) * (0.92 + 0.42 * Math.min(1, N.P / 150)), 8 * k, 28 * k);
      var top = y - h * 0.94 - wall * 0.5, mx = x + 27 * k, axp = x - 25 * k;          // the two valve rings: seen from the front, the aorta leaves on the inner side
      var full = clamp((o.EDV - V) / Math.max(1, o.SV), 0, 1), la = 1 + 0.13 * full * (o.leak ? 1.5 : 1), ay = top - 27 * k * la;   // the atrium fills while the ventricle empties
      function shade(c0){ c.save(); c.shadowColor = 'rgba(0,0,0,.42)'; c.shadowBlur = 12 * k; c.shadowOffsetY = 4 * k; c.fillStyle = c0; c.fill(); c.restore(); }

      // the right side of the heart, uncut and behind: it follows the wall of the left ventricle
      var lw = x - w - wall;
      line(c, [[lw - 4 * k, top + 6 * k], [lw - 8 * k, top - 62 * k]], 24 * k, '#27406F'); line(c, [[lw - 4 * k, top + 6 * k], [lw - 8 * k, top - 62 * k]], 18 * k, '#6E90C8');
      c.beginPath(); c.moveTo(x - 30 * k, top - 4 * k); c.bezierCurveTo(lw - 10 * k, top - 46 * k, lw - 52 * k, top - 16 * k, lw - 40 * k, top + 26 * k);
      c.bezierCurveTo(lw - 42 * k, y + 28 * k, x - w * 0.9, y + h * 0.86, x - w * 0.1, y + h + wall * 0.7); c.lineTo(x, y); c.closePath(); shade(B.lin(c, lw - 40 * k, top, x, y + h, ['#B9848F', '#8E5566', '#5E3347'])); c.lineWidth = 2.4; c.strokeStyle = '#4A2436'; c.stroke();
      c.lineWidth = 2 * k; c.strokeStyle = 'rgba(255,205,120,.6)'; c.beginPath(); c.moveTo(lw - 38 * k, top + 22 * k); c.quadraticCurveTo(lw - 18 * k, top + 32 * k, lw + 6 * k, top + 22 * k); c.stroke();

      // the left atrium over the mitral ring, and its two veins coming in from the lung with bright blood
      [[-12, 74, -20], [6, 78, 6]].forEach(function(q){ B.tube(c, [[mx + 18 * k, ay + q[0] * k], [mx + q[1] * k, ay + q[2] * k]], 6.5 * k, DARKB, '#D9564E'); });
      c.beginPath(); c.moveTo(mx - 17 * k, top + 2 * k); c.bezierCurveTo(mx - 46 * k * la, top - 16 * k, mx - 34 * k * la, ay - 27 * k * la, mx, ay - 25 * k * la); c.bezierCurveTo(mx + 38 * k * la, ay - 25 * k * la, mx + 44 * k * la, top - 12 * k, mx + 17 * k, top + 2 * k); c.closePath();
      shade(B.rad(c, mx - 8 * k, ay - 8 * k, 2, 52 * k, ['#F08A7C', '#C9433E', '#96262B'])); c.lineWidth = 4.5 * k; c.strokeStyle = '#D77A70'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = DARKB; c.stroke();

      // the aorta: up from its ring, over the atrium, and down to the glass
      var gx = g.glass[0], gy = g.glass[1], gw = 38 * k, gh = 104 * k, rim = gy - gh / 2;
      var AO = B.smooth([[axp, top - 3 * k], [axp - 5 * k, y - 118 * k], [axp + 22 * k, y - 158 * k], [axp + 78 * k, y - 168 * k], [gx - 22 * k, y - 148 * k], [gx, y - 104 * k], [gx, rim - 14 * k]]);
      B.tube(c, AO, 11.5 * k, DARKB, B.lin(c, axp, y - 170 * k, gx, rim, ['#EE8177', '#D9544C', '#C9433E'])); line(c, AO.slice(3, -2).map(function(q){ return [q[0] - 4 * k, q[1] - 4 * k]; }), 2.6 * k, 'rgba(255,235,225,.3)');
      dot(c, gx, rim - 14 * k, 13.5 * k, 4 * k, DARKB); dot(c, gx, rim - 14 * k, 10.5 * k, 2.6 * k, '#7E1D22');

      // the muscle of the left ventricle, cut open
      vshape(c, x, y, w + wall, h + wall * 0.85); shade(B.lin(c, x - w - wall, y - h, x + w + wall, y + h, ['#EB8F83', '#C94F49', '#8A2730'])); c.lineWidth = 2.6; c.strokeStyle = DARKB; c.stroke();
      c.save(); vshape(c, x, y, w + wall, h + wall * 0.85); c.clip();                  // the grain of the muscle, wrapped round the chamber
      for(i = 1; i <= 3; i++){ vshape(c, x, y, w + wall * i / 4, h + wall * 0.85 * i / 4); c.lineWidth = 1.3; c.strokeStyle = 'rgba(120,24,28,.38)'; c.stroke(); }
      c.fillStyle = B.rad(c, x - w * 0.5, y - h * 0.5, 4, (w + wall) * 2.2, ['rgba(255,235,225,.2)', 'rgba(140,40,45,0)', 'rgba(70,10,20,.45)']); c.fillRect(x - w - wall, y - h - wall, (w + wall) * 2, (h + wall) * 2.2); c.restore();
      // the chamber, full of blood
      var DOOR = [[mx, 15.5], [axp, 11.5]], cham = B.rad(c, x - w * 0.3, y - h * 0.35, 2, w * 2.3, ['#A92A30', '#7A1A22', '#4F0E18']);
      function doors(){ c.beginPath(); DOOR.forEach(function(q){ c.rect(q[0] - q[1] * k, top - 2 * k, q[1] * 2 * k, wall * 0.5 + h * 0.2); }); }
      c.save(); c.lineWidth = 4.4; c.strokeStyle = '#FFCFC2'; c.save(); c.beginPath(); c.rect(x - 2 * w, top - 2 * k, 4 * w, 4 * h); c.clip(); vshape(c, x, y, w, h); c.stroke(); doors(); c.stroke(); c.restore();   // one lining round the chamber and its two doors
      c.fillStyle = cham; vshape(c, x, y, w, h); c.fill(); doors(); c.fill(); vshape(c, x, y, w, h); c.clip();
      for(i = 0; i < 9; i++){ var tt = i / 8, sx = i % 2 ? 1 : -1; line(c, [[x + sx * w * (1.02 - tt * 0.3), y - h * 0.3 + tt * h], [x + sx * w * (0.72 - tt * 0.3), y - h * 0.16 + tt * h]], 4 * k, 'rgba(214,92,84,.4)'); }   // the ridges of the inner wall
      var n = Math.max(4, Math.round(V / 11));
      for(i = 0; i < n; i++){ var a = (i * 2.399 + (still ? 0 : clock * (open.aortic ? 0.5 : 0.25) * (i % 2 ? 1 : -1))) % (2 * PI), rad2 = Math.sqrt((i + 0.5) / n) * 0.84; B.cell(c, x + Math.cos(a) * w * rad2, y + Math.sin(a) * h * rad2 * 0.9 + h * 0.03, 4.6 * k, 1); }
      // two papillary muscles stand on the wall and hold the leaflets by their cords
      var tipY = top + (open.mitral ? 25 : 17) * k;
      [[-0.3, -1], [0.62, 1]].forEach(function(q){ var bx = x + w * q[0], by = y + h * 0.66, px2 = mix(bx, mx + q[1] * 8 * k, 0.35), py2 = y + h * 0.2;
        for(var j = 0; j < 3; j++) line(c, [[px2, py2], [mx + q[1] * (open.mitral ? 11 : 2) * k + (j - 1) * 3 * k, tipY]], 1.1 * k, 'rgba(255,236,224,.75)');
        c.beginPath(); c.moveTo(bx - 13 * k, by + h * 0.5); c.quadraticCurveTo(px2 - 7 * k, py2 + 4 * k, px2, py2 - 2 * k); c.quadraticCurveTo(px2 + 8 * k, py2 + 4 * k, bx + 13 * k, by + h * 0.5); c.closePath(); c.fillStyle = B.lin(c, px2 - 8 * k, py2, px2 + 8 * k, by, ['#E58277', '#B8423E']); c.fill(); c.lineWidth = 1.2; c.strokeStyle = DARKB; c.stroke(); });
      c.restore();

      // the valves in the two doors: two mitral leaflets, two of the three aortic cusps
      function flap(x0, y0, x1, y1, bow, wd){ c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + bow, (y0 + y1) / 2, x1, y1); c.lineCap = 'round'; c.lineWidth = wd + 2; c.strokeStyle = '#7B5A3C'; c.stroke(); c.lineWidth = wd; c.strokeStyle = '#FFF1DC'; c.stroke(); }
      var gap = open.mitral ? 11 : regM ? 4.5 : 0.8;
      flap(mx - 15 * k, top, mx - gap * k, tipY, (open.mitral ? -3 : 3) * k, 3.4 * k); flap(mx + 15 * k, top, mx + gap * k, tipY, (open.mitral ? 3 : -3) * k, 3.4 * k);
      var ag = open.aortic ? 8.5 : regA ? 3.4 : 0.8, aty = open.aortic ? top - 17 * k : top - 1 * k;
      flap(axp - 11 * k, top - 1 * k, axp - ag * k, aty, (open.aortic ? -1 : 0) * k, 3 * k); flap(axp + 11 * k, top - 1 * k, axp + ag * k, aty, (open.aortic ? 1 : 0) * k, 3 * k);
      if(!open.aortic) [[-1, 0], [1, 0]].forEach(function(q){ c.beginPath(); c.arc(axp + q[0] * 5.6 * k, top - 3 * k, 5.2 * k, 0.1 * PI, 0.9 * PI); c.lineWidth = 2.2 * k; c.strokeStyle = '#FFF1DC'; c.stroke(); });

      // blood on the move, only through a valve that lets it through
      function stream(P, m, sp, r){ P = B.long(P); for(var j = 0; j < m; j++){ var u = still ? (j + 0.5) / m : (clock * sp + j / m) % 1, q3 = B.at(P, u * P.all, { off: ((j * 5) % 3 - 1) * 3.4 * k }); B.cell(c, q3[0], q3[1], r * k, 1); } }
      if(open.mitral){ stream(B.smooth([[mx + 2 * k, ay], [mx, top + 6 * k], [mx - 8 * k, y - h * 0.3]]), 7, 1.1, 4.4); stream([[mx + 72 * k, ay + 5 * k], [mx + 14 * k, ay + 4 * k]], 4, 0.8, 3.6); }
      if(open.aortic) stream(AO, 17, 0.62, 4.4);
      if(regM) stream(B.smooth([[x + 4 * k, y - h * 0.35], [mx, top + 10 * k], [mx - 4 * k, ay]]), 6, 1.2, 4.2);
      if(regA) stream(B.smooth([[axp - 4 * k, top - 40 * k], [axp, top + 4 * k], [x - 10 * k, y - h * 0.3]]), 6, 1.2, 4.2);

      // the measuring glass under the cut end of the aorta: it fills while the ventricle ejects and is emptied as the next beat fills
      var f = N.ph === 0 ? Math.max(0, 1 - N.u * 3) : N.ph === 1 ? 0 : N.ph === 2 ? N.u : 1, share = clamp(o.fwd / 130, 0, 1), lev = gy + gh / 2 - 3 * k - share * f * (gh - 12 * k);
      if(open.aortic){ c.fillStyle = BLOOD; c.beginPath(); c.moveTo(gx - 7 * k, rim - 13 * k); c.quadraticCurveTo(gx - 3 * k, rim, gx - 3.4 * k, lev); c.lineTo(gx + 3.4 * k, lev); c.quadraticCurveTo(gx + 3 * k, rim, gx + 7 * k, rim - 13 * k); c.fill(); }
      B.rr(c, gx - gw / 2, rim, gw, gh, 7 * k); c.fillStyle = 'rgba(206,232,255,.16)'; c.fill();
      c.save(); B.rr(c, gx - gw / 2 + 2, rim, gw - 4, gh - 2, 6 * k); c.clip(); c.fillStyle = B.lin(c, gx - gw / 2, 0, gx + gw / 2, 0, ['#A9242A', '#DB4A42', '#A9242A']); c.fillRect(gx - gw / 2, lev, gw, gy + gh / 2 - lev); if(f > 0.02) dot(c, gx, lev, gw / 2, 2.6 * k, '#F0756B'); c.restore();
      B.rr(c, gx - gw / 2, rim, gw, gh, 7 * k); c.lineWidth = 2.2; c.strokeStyle = 'rgba(224,242,255,.75)'; c.stroke(); line(c, [[gx + gw / 2 - 6 * k, rim + 8 * k], [gx + gw / 2 - 6 * k, gy + gh / 2 - 12 * k]], 2.4 * k, 'rgba(255,255,255,.35)');
      [0, 50, 100].forEach(function(q){ var ty2 = gy + gh / 2 - 3 * k - q / 130 * (gh - 12 * k); line(c, [[gx - gw / 2 + 1, ty2], [gx - gw / 2 + 9 * k, ty2]], 1.8, 'rgba(255,246,230,.85)'); txt(c, String(q), gx - gw / 2 - 5, ty2, g.ph ? 9.5 : 10.5, 'rgba(255,246,230,.9)', 'right', 800); });

      // ---- names, on what they name
      function pin(t, px2, py2, ink, bgc, sz){ var hw = B.wid(c, t, sz, font) / 2 + sz * 0.7; B.pill(c, t, clamp(px2, g.room.x + hw + 4, g.room.x + g.room.w - hw - 4), py2, sz, ink, bgc, 'center', font); }
      txt(c, 'Left', mx, ay - 6 * k, sm, '#FFF3EC', 'center', 900); txt(c, 'atrium', mx, ay - 6 * k + sm * 1.1, sm, '#FFF3EC', 'center', 900);
      pin('Aorta', axp + 66 * k, y - 168 * k, '#2A0F12', '#F7C8BF', sm);
      if(!g.ph){ txt(c, 'Right side', lw - 22 * k, top + 44 * k, 10, 'rgba(255,240,240,.85)', 'center', 800); txt(c, '(uncut)', lw - 20 * k, top + 56 * k, 10, 'rgba(255,240,240,.85)', 'center', 800); }
      if(!mum){
        pin(open.mitral ? 'Mitral open' : regM ? 'Mitral leaks' : 'Mitral shut', mx + 58 * k, top + 9 * k, open.mitral ? '#07261F' : regM ? '#3A0A12' : '#102030', open.mitral ? '#B9EAD9' : regM ? '#FFB9A8' : '#D8E3EE', sm);
        pin(open.aortic ? 'Aortic open' : regA ? 'Aortic leaks' : 'Aortic shut', axp - 62 * k, top - 16 * k, open.aortic ? '#07261F' : regA ? '#3A0A12' : '#102030', open.aortic ? '#B9EAD9' : regA ? '#FFB9A8' : '#D8E3EE', sm);
        pin(phase(o, N.ph), g.room.x + g.room.w / 2, Math.max(g.room.y + (g.ph ? 7 : 14), y - 181 * k - (g.ph ? 12 : 16)), '#1B2230', '#FFE9A8', fs);
      }
      if(regM && !hid) pin(X.num(o.SV - o.fwd) + ' mL back', mx + 66 * k, ay - 20 * k, '#2A1736', '#F0CBE0', sm);
      if(!hid) pin(X.num(V) + ' mL', x, y + h * 0.5, '#2A0F12', '#FFE3DB', g.ph ? 11 : 13);
      pin(hid ? 'out' : o.leak || o.ar ? X.num(o.fwd) + (o.leak ? ' mL to aorta' : ' mL stays out') : X.num(o.SV) + ' mL a beat', gx, gy + gh / 2 + (g.ph ? 13 : 16), '#2A0F12', '#F3C9C2', fs);
    }
    /* ---- the loop, on the same volume scale as the ventricle */
    function plot(c, o, N, st){
      var g = G, p = g.pl, hid = hideNums(), i, ptop = Math.min(190, (246 - st.V0) * st.E);   // the line stops where it reaches the top or the side
      txt(c, g.ph ? 'Pressure (mmHg) against volume (mL)' : 'Pressure (mmHg) against volume (mL), one beat', p.x + p.w / 2, g.plot.y + (g.ph ? 12 : 14), g.ph ? 11.5 : 13.5, '#4A3A1C', 'center');     // the units stand here, clear of the axis numbers
      [0, 50, 100, 150, 200].forEach(function(q){ var y = g.py(q); line(c, [[p.x, y], [p.x + p.w, y]], 1, 'rgba(120,100,60,.14)'); txt(c, String(q), p.x - 5, y, g.ph ? 10.5 : 12, '#5B4A28', 'right', 800); });
      [0, 60, 120, 180, 240].forEach(function(q){ var x = g.vx(q); line(c, [[x, p.y], [x, p.y + p.h]], 1, 'rgba(120,100,60,.1)'); txt(c, String(q), x, p.y + p.h + (g.ph ? 10 : 12), g.ph ? 10.5 : 12, '#5B4A28', 'center', 800); });
      if(hid){ txt(c, 'The loop is drawn once you check', p.x + p.w / 2, p.y + p.h / 2, g.ph ? 11 : 12.5, '#8A7A58', 'center', 800); return; }
      // the two lines that fence the loop in
      var eL = [[g.vx(st.V0), g.py(0)], [g.vx(st.V0 + ptop / st.E), g.py(ptop)]];
      c.setLineDash([6, 4]); line(c, eL, 1.8, ESL); c.setLineDash([]);
      var far = eL[1][0] > p.x + p.w * 0.66; txt(c, 'End-systolic line', eL[1][0] + (far ? -8 : 6), eL[1][1] + (far ? -4 : 12), g.ph ? 10.5 : 12.5, ESL, far ? 'right' : 'left', 800);
      var ed = []; for(i = 20; i <= 260 && X.edpOf(i, st.stiff) < 150; i += 2) ed.push([g.vx(i), g.py(X.edpOf(i, st.stiff))]);
      c.setLineDash([5, 4]); line(c, ed, 1.6, EDL); c.setLineDash([]);
      var fpx = g.ph ? 10.5 : 12.5, fw = B.wid(c, 'Filling curve', fpx, font) + 8, fe = ed[ed.length - 1], fl = fe[0] + 6 + fw > p.x + p.w; B.rr(c, fl ? fe[0] - 8 - fw : fe[0] + 5, fe[1] + 8 - fpx * 0.7, fw, fpx * 1.4, 4); c.fillStyle = 'rgba(255,253,246,.9)'; c.fill(); txt(c, 'Filling curve', fl ? fe[0] - 4 - fw : fe[0] + 9, fe[1] + 8, fpx, '#2F5A82', 'left', 800);
      // the loop the beat was on before this change, kept faint
      if(S.old && !X.same(S.oldSt, st)){ var P0 = X.path(S.oldSt || S.st, S.old).map(function(q){ return [g.vx(q[0]), g.py(q[1])]; }); c.setLineDash([4, 5]); line(c, P0.concat([P0[0]]), 1.8, OLD); c.setLineDash([]);
        if(Math.abs(S.old.peak - o.peak) > 9) txt(c, S.oldName || 'before', g.vx((S.old.ESV + S.old.EDV) / 2), g.py(S.old.peak) - 9, g.ph ? 10.5 : 12, '#7A6647', 'center', 800); else txt(c, S.oldName || 'before', g.vx(S.old.EDV) + (S.old.EDV > o.EDV ? 5 : -5), g.py(S.old.open * 0.55), g.ph ? 10.5 : 12, '#7A6647', S.old.EDV > o.EDV ? 'left' : 'right', 800); }
      var P = N.path.map(function(q){ return [g.vx(q[0]), g.py(q[1])]; });
      line(c, P.concat([P[0]]), g.ph ? 2.6 : 3.2, LOOP);
      // the point that is also the edge of the ventricle's chamber
      var q2 = [g.vx(N.V), g.py(N.P)]; dot(c, q2[0], q2[1], 6.4, 6.4, '#2A0F12'); dot(c, q2[0], q2[1], 4.6, 4.6, '#FFE9A8');
      // the width of the loop is the stroke volume
      var yb = Math.min(g.py(Math.max(2, o.EDP)) + (g.ph ? 12 : 14), p.y + p.h - (g.ph ? 11 : 13));
      line(c, [[g.vx(o.ESV), yb], [g.vx(o.EDV), yb]], 2, '#8A7558'); [o.ESV, o.EDV].forEach(function(v){ line(c, [[g.vx(v), yb - 4], [g.vx(v), yb + 4]], 2, '#8A7558'); });
      txt(c, X.num(o.SV) + ' mL out', (g.vx(o.ESV) + g.vx(o.EDV)) / 2, yb - (g.ph ? 9 : 10), g.ph ? 10.5 : 12, '#5B4A28', 'center', 800);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, st = view(), o = X.beat(st), N = now(o, st);
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(g.room.x, g.room.y - 12, g.room.w + 10, g.room.h + 20); c.clip(); heart(c, o, N); c.restore();
      c.save(); c.beginPath(); c.rect(g.plot.x, g.plot.y, g.plot.w, g.plot.h); c.clip(); plot(c, o, N, st); c.restore();
if(S.q) B.pill(c, S.q.done && S.q.own ? 'This problem’s beat' : hideNums() ? 'A beat at rest, numbers hidden' : 'A beat at rest', g.room.x + g.room.w / 2, g.bar / 2, g.ph ? 10 : 11.5, '#2A1736', '#F0CBE0', 'center', font);
    }

    /* ---- words */
    function words(){
      var o = X.beat(view());
      cv.setAttribute('aria-label', 'An invented person’s left ventricle beside its pressure-volume loop. ' + (hideNums() ? 'The numbers are hidden while the question is open.' : 'It fills to ' + X.num(o.EDV) + ' milliliters, ejects ' + X.num(o.SV) + ' milliliters and ends the beat at ' + X.num(o.Pes) + ' millimeters of mercury.'));
      if(S.q) return; cause.say(X.says(S.st, o)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-hl', text: 'Drag this side of the loop', side: 'above', at: function(){ if(!G) return [40, 40]; var p = spot(); return [clamp(p[0], G.pl.x + 104, G.pl.x + G.pl.w - 104), clamp(p[1] - 10, G.pl.y + 44, G.pl.y + G.pl.h - 10)]; } });
    var tour = K.tour({ key: 'hph-hl', label: 'Show me how', steps: [
      { id: 'knob', text: 'Drag the knob on the loop. The ventricle beside it obeys at once.', target: function(){ return knob.knob || knob.el; } },
      { id: 'hand', text: 'Pick another influence: each one takes hold of a different side.', target: function(){ return chips; } },
      { id: 'case', text: 'Or try a case: adrenaline, a weak heart, a leaking valve.', target: function(){ return pre; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'hl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var o = X.beat(S.st), R = X.REST;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'At rest', 'This beat'],
        [['Volume before the beat, mL', X.num(R.EDV), X.num(o.EDV)], ['Volume left behind, mL', X.num(R.ESV), X.num(o.ESV)], ['Stroke volume, mL', X.num(R.SV), X.num(o.SV) + (o.leak ? ' (' + X.num(o.fwd) + ' forward)' : '')],
         ['Ejection fraction, %', X.num(R.EF * 100), X.num(o.EF * 100)], ['End-systolic pressure, mmHg', X.num(R.Pes), X.num(o.Pes)], ['Filling pressure, mmHg', X.num(R.EDP, 1), X.num(o.EDP, 1)],
         ['Stroke work, mmHg·mL', X.num(R.work), X.num(o.work)]], 'This beat beside the rest beat')) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'hl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.blind = p.type === 'which' || p.type === 'valve' || p.type === 'read'; p.mum = p.type === 'corner' || p.type === 'phase'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p;
      S.from = null; S.st = X.state(); S.old = null; S.oldSt = null; S.oldName = '';         // a question stands beside the beat at rest, never the last problem's
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text.replace(/(E|V₀) = /g, '$1\u00a0=\u00a0'), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'hl-form'), msg = el('div', 'hl-msg'), sol = el('ol', 'hl-sol'), act = el('div', 'hl-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'hl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'hl-op', '<input type="radio" name="hl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'hl-num', '<span class="hl-l">' + p.lab + '</span><span class="hl-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri hl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var ans = inp ? X.num(p.key, p.unit === 'mL' || p.unit === 'mmHg·mL' ? 0 : 2) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === 'mL' || p.unit === 'mmHg·mL' ? 0 : 2); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'hl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        showProblem(p);
        q.place(); sync(); layout(true); words(); if(K.reduced()) paint(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    // once a problem is answered, the picture shows the beat that problem was about, with exactly its numbers
    function showProblem(p){
      var st = null; S.old = null; S.oldSt = null;
      if(p.type === 'read') st = X.fit(p.EDV, p.ESV, 100);                                   // the words give the two volumes and no pressure
      else if(p.type === 'which'){ S.oldSt = X.fit(p.EDV0, p.ESV0, p.P0); S.old = X.beat(S.oldSt); S.st = S.oldSt; st = X.fit(p.EDV1, p.ESV1, p.P1); }
      else if(p.type === 'sv') st = X.fit(p.EDV, p.V0 + p.P / p.E, p.P, p.V0);
      else if(p.type === 'work') st = X.fit(p.SV + 55, 55, p.P / 1.036);                      // drawn ejection averages 1.036 times its last pressure
      else if(p.type === 'valve') st = X.state({ mr: { leak: 0.45, fill: 13 }, as: { ea: 3.2, E: 2.6 }, ar: { ar: 0.45, fill: 17 }, ms: { fill: 2 } }[p.kind]);
      S.q.own = !!st; if(p.type === 'valve'){ S.oldSt = X.state(); S.old = X.REST; S.oldName = 'healthy'; } if(st) arrive(st);
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.from = null; S.st = EX; S.oldName = ''; S.old = null; S.oldSt = null; sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'hl-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__hl = { S: S, G: function(){ return G; }, now: function(){ return X.beat(view()); }, view: view, beatAt: function(){ var v = view(); return now(X.beat(v), v); }, set: function(o){ S.from = null; S.st = X.state(o); EX = S.st; S.old = null; S.oldSt = null; restart(); }, spot: spot, mode: function(m){ go(m, false); }, wait: function(){ paint(); } };
  });
})();
