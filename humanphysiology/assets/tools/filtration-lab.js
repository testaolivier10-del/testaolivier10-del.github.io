/* Filtration Lab (humanphysiology/tools/filtration-lab.html): docs/tools-v2-filtration-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a squeeze before the filter and a squeeze after it both lower the blood flow, but they move the pressure inside the
   filter opposite ways, so one lowers the filtrate and the other raises it.

   One glomerulus drawn large: the afferent arteriole on the left with a ring of muscle, the ball of leaking capillaries inside
   Bowman's capsule, the efferent arteriole on the right with its own ring, red cells moving at the flow the model gives, proteins
   crowding toward the way out, clear drops falling into the capsule and down the tubule into a measuring cylinder. Beside it the
   three forces as a stack: what pushes out, and the two that push back. Every number is from HphMath.filtrationLab.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js) for the arteriole, the red cells and the lettering. */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.filtrationLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'filtration-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', BLOOD = '#C8332F', DARKB = '#6E1B22', FILT = '#9FD8EE', PROT = '#E7C45A', CAPS = '#D9E6EE', GOOD = '#1D6B4F', BACK = '#B3124A';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, show: null }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

    /* ---- the stage */
    var stage = el('div', 'fl-stage'), head = K.head({ purpose: 'Two taps, one filter. Which way does each move it?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'fl-row'), pre = el('div', 'fl-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'fl-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st = X.state(p.s); if(p.s.tap) S.st.tap = p.s.tap; S.st.autoreg = EX.autoreg; EX = S.st; restart(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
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
      valuetext: function(v){ return 'Arterial pressure ' + X.num(v) + ' millimeters of mercury'; }, tag: function(v){ return X.num(v); }, tagSide: 'right',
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
    function target(){ return X.solve(S.st); }
    // every number on the picture eases from the last setting to this one, and the words are written from what is drawn (rule 14)
    var KEYS = ['Pg', 'GFR', 'RPF', 'FF', 'pi', 'piA', 'piE', 'net', 'out', 'load', 'ra'];
    function ease(){
      var t = target(), k = 0.14, i;
      if(!S.show || K.reduced()){ S.show = {}; for(i = 0; i < KEYS.length; i++) S.show[KEYS[i]] = t[KEYS[i]]; S.show.re = S.st.re; return S.show; }
      for(i = 0; i < KEYS.length; i++){ var q = KEYS[i]; S.show[q] += (t[q] - S.show[q]) * k; if(Math.abs(t[q] - S.show[q]) < Math.abs(t[q]) * 1e-4) S.show[q] = t[q]; }
      S.show.re += (S.st.re - S.show.re) * k;
      return S.show;
    }
    function shown(){ return S.show || ease(); }
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt;
      var was = S.show ? S.show.GFR : null; ease(); paint();
      if(was != null && S.show && Math.abs(was - S.show.GFR) > 0.005) words();
      if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 600 : 560) + 'px'; }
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
        g.room = { x: g.pw, y: g.bar, w: W - g.pw - 6, h: Math.round((H - g.bar) * 0.46) };
        g.side = { x: 6, y: g.room.y + g.room.h + 6, w: W - 12, h: H - g.room.y - g.room.h - 62 };
        ry = H - 26; g.rail = [26, ry, W - 26, ry];
      } else {
        g.room = { x: g.pw, y: g.bar, w: W - g.pw - right, h: H - g.bar - 58 };
        g.side = { x: W - right + 10, y: g.bar + 4, w: right - 20, h: H - g.bar - 58 };
        ry = Math.min(g.room.y + g.room.h + 30, H - 24); g.rail = [g.room.x + 26, ry, g.room.x + g.room.w - 26, ry];
      }
      g.k = Math.min(g.room.w / (ph ? 330 : 420), g.room.h / (ph ? 250 : 330));
      g.glom = [g.room.x + g.room.w * 0.47, g.room.y + g.room.h * 0.44];
      G = g; bg = null;
      knob.place([g.rail[0], g.rail[1], g.rail[2], g.rail[3]], 'up');
      pknob.place([g.pw / 2, g.room.y + g.room.h - 30, g.pw / 2, g.room.y + 34], 'right');
      chips.style.left = (g.room.x + (ph ? 4 : 10)) + 'px'; chips.style.top = (ph ? 5 : 7) + 'px';
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2A3B4A', '#1A2A38', '#12202C']); c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, 0, g.pw, H);
      var p = g.side; c.fillStyle = B.lin(c, p.x, p.y, p.x + p.w, p.y + p.h, ['#FFFDF6', '#F6EEDD']); B.rr(c, p.x, p.y, p.w, p.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      return v;
    }
    /* ---- the glomerulus in its capsule, with a tap on each side */
    function glom(c, o){
      var g = G, k = g.k, x = g.glom[0], y = g.glom[1], hid = hideNums(), i;
      var ra = o.ra, re = S.show ? S.show.re : S.st.re, R = 78 * k;
      // Bowman's capsule: a cup around the tuft, with the filtrate in it
      c.beginPath(); c.arc(x, y, R + 22 * k, PI * 0.72, PI * 0.28, false); c.lineTo(x + 17 * k, y + R + 40 * k); c.lineTo(x - 17 * k, y + R + 40 * k); c.closePath();
      c.fillStyle = 'rgba(159,216,238,.20)'; c.fill(); c.lineWidth = 3 * k; c.strokeStyle = CAPS; c.stroke();
      // the tubule leaving the capsule at the bottom, into a measuring cylinder
      var tubY = y + R + 40 * k;
      line(c, [[x, tubY], [x, tubY + 26 * k]], 20 * k, '#5E4A33'); line(c, [[x, tubY], [x, tubY + 26 * k]], 14 * k, 'rgba(159,216,238,.5)');
      // the two arterioles, each a channel in a ring of muscle
      var ay = y - 4 * k, w0 = 30 * k;
      line(c, [[g.room.x + 6, ay], [x - R - 30 * k, ay]], 15 * k, DARKB); line(c, [[g.room.x + 6, ay], [x - R - 30 * k, ay]], 11 * k, BLOOD);
      line(c, [[x + R + 30 * k, ay], [g.room.x + g.room.w - 6, ay]], 13 * k, DARKB); line(c, [[x + R + 30 * k, ay], [g.room.x + g.room.w - 6, ay]], 9 * k, BLOOD);
      B.arteriole(c, x - R - 94 * k, x - R - 26 * k, ay, 5.5 * k * ra, 5.5 * k);
      B.arteriole(c, x + R + 26 * k, x + R + 94 * k, ay, 4.5 * k * re, 4.5 * k);
      // the ball of capillaries
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 2 * PI); c.fillStyle = 'rgba(120,30,34,.25)'; c.fill(); c.clip();
      for(i = 0; i < 5; i++){ var a0 = -0.5 + i * 0.52, rr = R * (0.32 + i * 0.13);
        c.beginPath(); c.arc(x - R * 0.1, y, rr, a0 - 1.9, a0 + 1.9); c.lineWidth = 13 * k; c.strokeStyle = DARKB; c.stroke(); c.lineWidth = 9 * k; c.strokeStyle = BLOOD; c.stroke(); }
      c.restore();
      c.beginPath(); c.arc(x, y, R, 0, 2 * PI); c.lineWidth = 2; c.strokeStyle = 'rgba(255,214,206,.35)'; c.stroke();
      // red cells moving at the flow this setting gives, and proteins crowding toward the way out
      var sp = clamp(o.RPF / X.REST.RPF, 0.08, 2.4), n = 9;
      for(i = 0; i < n; i++){
        var u = K.reduced() ? (i + 0.5) / n : ((clock * 0.18 * sp + i / n) % 1), ang = -1.9 + u * 3.8, rr2 = R * (0.4 + (i % 4) * 0.14);
        var px = x - R * 0.1 + Math.cos(ang) * rr2, py = y + Math.sin(ang) * rr2;
        B.cell(c, px, py, 5.4 * k, 1);
        if(u > 0.45) dot(c, px + 7 * k, py - 7 * k, 3.4 * k, 3.4 * k, PROT);
      }
      // drops of filtrate falling into the capsule: as many as the model filters
      var drops = Math.round(clamp(o.GFR / 24, 0, 9));
      for(i = 0; i < drops; i++){
        var ud = K.reduced() ? (i + 0.5) / Math.max(1, drops) : ((clock * 0.55 + i / Math.max(1, drops)) % 1), a2 = -2.5 + (i / Math.max(1, drops)) * 2.2;
        var dx2 = x + Math.cos(a2) * R * 0.95, dy2 = y + Math.sin(a2) * R * 0.95;
        var tx = mix(dx2, x, ud), ty2 = mix(dy2, tubY - 6 * k, ud * ud);
        dot(c, tx, ty2, 4.2 * k, 5.2 * k, FILT);
      }
      if(!hid){
        B.pill(c, 'In ' + X.num(o.RPF) + ' mL/min', clamp(g.room.x + 70, g.room.x + 70, g.room.x + g.room.w - 70), ay - (g.ph ? 26 : 30) * k, g.ph ? 10 : 11.5, '#2A0F12', '#F3C9C2', 'center', font);
        B.pill(c, 'On ' + X.num(o.out) + ' mL/min', clamp(g.room.x + g.room.w - 70, g.room.x + 70, g.room.x + g.room.w - 70), ay - (g.ph ? 26 : 30) * k, g.ph ? 10 : 11.5, '#2A0F12', '#F3C9C2', 'center', font);
        B.pill(c, X.num(o.Pg) + ' mmHg inside', x, y - R - (g.ph ? 14 : 16) * k, g.ph ? 10 : 11.5, '#1B2230', '#FFE9A8', 'center', font);
      }
      B.pill(c, g.ph ? 'Afferent' : 'Afferent arteriole', clamp(x - R - 60 * k, g.room.x + 56, g.room.x + g.room.w - 56), ay + (g.ph ? 44 : 34) * k, g.ph ? 9.5 : 11, S.st.tap === 'afferent' ? '#07261F' : '#102030', S.st.tap === 'afferent' ? '#9FE8C8' : '#D8E3EE', 'center', font);
      B.pill(c, g.ph ? 'Efferent' : 'Efferent arteriole', clamp(x + R + 60 * k, g.room.x + 56, g.room.x + g.room.w - 56), ay + (g.ph ? 44 : 34) * k, g.ph ? 9.5 : 11, S.st.tap === 'efferent' ? '#07261F' : '#102030', S.st.tap === 'efferent' ? '#9FE8C8' : '#D8E3EE', 'center', font);
      txt(c, 'Bowman’s capsule', x, y + R + (g.ph ? 30 : 34) * k, g.ph ? 9.5 : 11, 'rgba(214,238,255,.9)', 'center', 800);
      if(S.st.autoreg) B.pill(c, 'autoregulation on', clamp(x - R - 60 * k, g.room.x + 70, g.room.x + g.room.w - 70), ay - (g.ph ? 52 : 60) * k, g.ph ? 9.5 : 11, '#07261F', '#B9EAD9', 'center', font);
    }
    /* ---- the three forces and what comes of them, on the right */
    function side(c, o){
      var g = G, p = g.side, hid = hideNums(), two = p.w > p.h * 1.3, i;
      var bw = two ? p.w * 0.58 : p.w, x = p.x + (g.ph ? 8 : 14), w = bw - (g.ph ? 16 : 28);
      txt(c, 'What pushes the water', x + w / 2, p.y + (g.ph ? 14 : 16), g.ph ? 10.5 : 12, '#5B4A28', 'center');
      if(hid){ txt(c, 'The forces are filled in', p.x + p.w / 2, p.y + p.h * 0.42, g.ph ? 10.5 : 11.5, '#8A7A58', 'center', 800); txt(c, 'when you check', p.x + p.w / 2, p.y + p.h * 0.42 + 16, g.ph ? 10.5 : 11.5, '#8A7A58', 'center', 800); return; }
      var MAX = 80, rows = [['Blood pushes out', o.Pg, GOOD], ['Capsule pushes back', -S.st.Pbs, BACK], ['Proteins pull back', -o.pi, BACK]];
      var y0 = p.y + (g.ph ? 30 : 36), h = g.ph ? 14 : 19, gap = two ? Math.min(34, (p.h - 44) / 4) : g.ph ? 30 : 36;
      rows.forEach(function(q, i2){
        var y = y0 + i2 * gap, v = Math.abs(q[1]) / MAX * w;
        txt(c, q[0], x, y - (g.ph ? 7 : 9), g.ph ? 9.5 : 10.5, '#6B5B3A', 'left', 800);
        B.rr(c, x, y, w, h, 5); c.fillStyle = '#EDE2C9'; c.fill();
        c.save(); B.rr(c, x, y, w, h, 5); c.clip(); c.fillStyle = q[2]; if(q[1] > 0) c.fillRect(x, y, v, h); else c.fillRect(x + w - v, y, v, h); c.restore();
        var lab = X.num(Math.abs(q[1])) + ' mmHg', fits = v > B.wid(c, lab, g.ph ? 9.5 : 10.5, font) + 10;
        if(q[1] > 0) txt(c, lab, fits ? x + v - 5 : x + v + 5, y + h / 2, g.ph ? 9.5 : 10.5, fits ? '#FFFFFF' : '#2B2113', fits ? 'right' : 'left');
        else txt(c, lab, fits ? x + w - 5 : x + w - v - 5, y + h / 2, g.ph ? 9.5 : 10.5, fits ? '#FFFFFF' : '#2B2113', 'right');
      });
      var ny = y0 + 3 * gap;
      txt(c, 'What is left over', x, ny - (g.ph ? 7 : 9), g.ph ? 9.5 : 10.5, '#6B5B3A', 'left', 800);
      B.rr(c, x, ny, w, h, 5); c.fillStyle = '#EDE2C9'; c.fill();
      c.save(); B.rr(c, x, ny, w, h, 5); c.clip(); c.fillStyle = o.net > 0 ? '#1B6FB8' : BACK; c.fillRect(x, ny, Math.abs(o.net) / MAX * w, h); c.restore();
      var nv = Math.abs(o.net) / MAX * w, nl = X.num(o.net, 1) + ' mmHg', nf = nv > B.wid(c, nl, g.ph ? 9.5 : 10.5, font) + 10;
      txt(c, nl, nf ? x + nv - 5 : x + nv + 5, ny + h / 2, g.ph ? 9.5 : 10.5, nf ? '#FFFFFF' : '#2B2113', nf ? 'right' : 'left');
      // the cylinder of filtrate, filled to this minute's GFR
      var cy = two ? p.y + 26 : ny + (g.ph ? 32 : 40), ch = Math.max(56, (two ? p.y + p.h - 70 : p.y + p.h - (g.ph ? 62 : 74)) - cy);
      var cw = Math.min((two ? p.w * 0.34 : w) * 0.44 + (two ? 10 : 0), 54), cxp = two ? p.x + p.w * 0.79 : p.x + p.w / 2;
      c.beginPath(); c.moveTo(cxp - cw / 2, cy); c.lineTo(cxp - cw / 2, cy + ch - 9); c.quadraticCurveTo(cxp - cw / 2, cy + ch, cxp - cw / 2 + 9, cy + ch);
      c.lineTo(cxp + cw / 2 - 9, cy + ch); c.quadraticCurveTo(cxp + cw / 2, cy + ch, cxp + cw / 2, cy + ch - 9); c.lineTo(cxp + cw / 2, cy);
      c.fillStyle = 'rgba(159,216,238,.16)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#9FB7C4'; c.stroke();
      var f = clamp(o.GFR / 300, 0, 1), lev = cy + ch - f * (ch - 6);
      c.save(); c.beginPath(); c.rect(cxp - cw / 2 + 2, cy + 2, cw - 4, ch - 4); c.clip(); c.fillStyle = FILT; c.fillRect(cxp - cw / 2, lev, cw, cy + ch - lev); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(cxp - cw / 2, lev, cw, 2.4); c.restore();
      [0, 120, 300].forEach(function(q){ var ty = cy + ch - q / 300 * (ch - 6); line(c, [[cxp - cw / 2, ty], [cxp - cw / 2 + (q === 120 ? 12 : 8), ty]], q === 120 ? 2 : 1.4, q === 120 ? '#1D6B4F' : 'rgba(60,40,20,.5)');
        txt(c, q === 120 ? 'usual' : String(q), cxp + cw / 2 + 4, ty, g.ph ? 9 : 9.5, q === 120 ? '#1D6B4F' : '#6B5B3A', 'left', 800); });
      B.pill(c, X.num(o.GFR) + ' mL/min', cxp, cy + ch + (g.ph ? 14 : 16), g.ph ? 10 : 11.5, '#0B2A3A', '#CDE9F6', 'center', font);
      txt(c, 'filtered, of ' + X.num(o.RPF) + ' passing', cxp, cy + ch + (g.ph ? 29 : 34), g.ph ? 9.5 : 10.5, '#6B5B3A', 'center', 800);
      txt(c, 'that is ' + X.num(o.FF * 100) + '%', cxp, cy + ch + (g.ph ? 42 : 50), g.ph ? 9.5 : 10.5, '#6B5B3A', 'center', 800);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, o = shown();
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(g.room.x, g.room.y, g.room.w, g.room.h + 10); c.clip(); glom(c, o); c.restore();
      side(c, o);
      txt(c, 'Blood in', g.pw / 2, g.room.y + 18, g.ph ? 9.5 : 10.5, 'rgba(255,246,230,.8)', 'center', 800);
      if(S.q) B.pill(c, S.q.done ? 'The picture: this problem’s kidney' : 'The picture: your own kidney, numbers hidden', clamp(g.room.x + g.room.w / 2, 110, g.W - 110), g.room.y + g.room.h - (g.ph ? 8 : 10), g.ph ? 10 : 11.5, '#2A1736', '#F0CBE0', 'center', font);
    }

    /* ---- words */
    function words(){
      var o = shown();
      cv.setAttribute('aria-label', 'An invented glomerulus between its two arterioles, with the three forces beside it. ' + (hideNums() ? 'The numbers are hidden while the question is open.'
        : 'The glomerulus is at ' + X.num(o.Pg) + ' millimeters of mercury, ' + X.num(o.RPF) + ' milliliters of plasma pass each minute and ' + X.num(o.GFR) + ' are filtered.'));
      if(S.q) return; cause.say(X.says(S.st, o)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-fl', text: 'Drag to squeeze this arteriole', side: 'above', at: function(){ if(!G) return [40, 40]; return [clamp(mix(G.rail[0], G.rail[2], (tp().get(S.st) - X.B.rLo) / (X.B.rHi - X.B.rLo)), G.room.x + 130, G.room.x + G.room.w - 130), G.rail[1] - 22]; } });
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
      var q = S.q, p = q.p; S.show = null;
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
        var dec = p.unit === '%' || p.unit === 'mmol/min' ? 2 : 0, ans = inp ? X.num(p.key, p.key < 10 ? 2 : dec) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.key < 10 ? 2 : dec); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'fl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // the picture ends at the kidney the problem was about
        if(p.type === 'tap') S.st = X.state({ ra: p.st.ra, re: p.st.re, tap: p.kind.indexOf('aff') === 0 ? 'afferent' : 'efferent' });
        else if(p.type === 'table') S.st = X.state(p.kind === 'affDown' ? { ra: 0.92, tap: 'afferent' } : p.kind === 'affUp' ? { ra: 1.08, tap: 'afferent' } : p.kind === 'effDown' ? { re: 0.9 } : { re: 1.1 });
        else S.st = X.state();
        S.show = null;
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
