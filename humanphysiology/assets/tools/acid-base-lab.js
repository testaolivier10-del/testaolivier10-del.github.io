/* Acid-Base Lab (humanphysiology/tools/acid-base-lab.html): docs/tools-v2-acid-base-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: pH follows the ratio of bicarbonate to dissolved CO2, and the organ that did not cause the trouble moves its own
   value the same way, bringing the ratio partly back.

   An open torso: the lungs on the left breathing CO2 away, the kidneys on the right keeping bicarbonate or letting it go, and
   between them a balance whose tilt is the pH, with bicarbonate on one pan and dissolved CO2 on the other. A map of bicarbonate
   against pH keeps the path from where the blood started, through the raw disorder, to where the answer has brought it.
   Every number is from HphMath.acidBaseLab. Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js). */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.acidBaseLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'acid-base-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', BASE = '#2FA98C', GAS = '#8FB6D6', PLUM = '#C9457B', BLOOD = '#C8332F', GOOD = '#1D6B4F';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var EX = X.state(), S = { mode: 'explore', q: null, st: EX, free: null, show: null, t: 0 }, dpr = 1, font = 'sans-serif', bg = null, G = null, clock = 0;

    /* ---- the stage */
    var stage = el('div', 'ab-stage'), head = K.head({ purpose: 'Answer with the other organ. How far does the pH come back?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'ab-row'), pre = el('div', 'ab-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases');
    X.PRESETS.forEach(function(p){ var b = el('button', 'ab-b', p.tab); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st = X.state(p.s); EX = S.st; S.free = null; restart(); use('case-' + p.id); tour.did('case'); }); pre.appendChild(b); p.b = b; });
    row.appendChild(pre);
    var scene = el('div', 'ab-scene', '<svg class="ab-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ab-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'ab-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'ab-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(live.textContent !== t) live.textContent = t; }, 600); }
    function use(w){ T.event('humanphysiology-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }

    /* ---- the one main control: the answering organ's value, and the two time chips beside it */
    function met(){ return X.cause(S.st.cause).organ === 'metabolic'; }
    function span(){ return met() ? [X.B.loP, X.B.hiP, 1] : [X.B.loH, X.B.hiH, 0.5]; }
    function fromPct(pct){ var q = span(); return clamp(Math.round((q[0] + pct / 100 * (q[1] - q[0])) / q[2]) * q[2], q[0], q[1]); }
    function toPct(v){ var q = span(); return clamp((v - q[0]) / (q[1] - q[0]) * 100, 0, 100); }
    var knob = K.drag(layer, { key: 'hph-ab', label: 'The answering organ\u2019s value', min: 0, max: 100, step: 0.5, value: 50, track: [0, 0, 10, 0], chip: false,
      valuetext: function(v){ var x = fromPct(v); return met() ? 'PCO\u2082 ' + X.num(x) + ' millimeters of mercury' : 'bicarbonate ' + X.num(x, 1) + ' millimoles per liter'; },
      tag: function(v){ var x = fromPct(v); return met() ? X.num(x) + ' mmHg' : X.num(x, 1) + ' mmol/L'; },
      onInput: function(v){ first(); S.st = X.state({ cause: S.st.cause, v: S.st.v, time: S.st.time, ans: fromPct(v) }); EX = S.st; S.free = null; if(!knob.said){ knob.said = 1; use('knob'); } tour.did('knob'); sync(); words(); run(); } });
    knob.el.classList.add('ab-knob');
    var times = el('div', 'ab-times'); times.setAttribute('role', 'group'); times.setAttribute('aria-label', 'How long it has lasted'); layer.el.appendChild(times);
    [['hours', 'First hours'], ['days', 'After days']].forEach(function(q){ var b = el('button', 'ab-time', q[1]); b.type = 'button'; b.addEventListener('click', function(){ first(); S.st = X.state({ cause: S.st.cause, v: S.st.v, time: q[0], ans: S.st.ans }); EX = S.st; S.free = null; sync(); words(); run(); use('time-' + q[0]); tour.did('time'); }); times.appendChild(b); q[2] = b; });
    var TIMEB = [times.children[0], times.children[1]];
    var dragging = false; window.addEventListener('pointerdown', function(e){ if(e.target.closest && e.target.closest('.ab-knob')) dragging = true; }, true); ['pointerup', 'pointercancel'].forEach(function(t){ window.addEventListener(t, function(){ if(dragging){ dragging = false; layout(); } }); });
    function sync(){
      var on = !S.q, w = X.which(S.st);           // in Test yourself the picture answers to the question, never to the knob
      knob.hide(!on); times.hidden = !on || met();
      knob.value(toPct(S.st.ans), false);
      TIMEB[0].setAttribute('aria-pressed', S.st.time === 'hours' ? 'true' : 'false'); TIMEB[1].setAttribute('aria-pressed', S.st.time === 'days' ? 'true' : 'false');
      X.PRESETS.forEach(function(p){ p.b.setAttribute('aria-pressed', p.id === w ? 'true' : 'false'); });
    }
    function restart(){ S.show = null; sync(); layout(true); words(); run(); }

    /* ================================================================ what the picture is showing now */
    function target(){
      if(S.free) return { HCO: S.free.HCO, PCO: S.free.PCO, pH: X.ph(S.free.HCO, S.free.PCO), free: true };
      var o = X.blood(S.st); return { HCO: o.HCO, PCO: o.PCO, pH: o.pH, free: false };
    }
    function ease(){
      var t = target(); if(!S.show || K.reduced()){ S.show = { HCO: t.HCO, PCO: t.PCO }; return t; }
      var k = 0.12; S.show.HCO += (t.HCO - S.show.HCO) * k; S.show.PCO += (t.PCO - S.show.PCO) * k;
      if(Math.abs(S.show.HCO - t.HCO) < 0.02) S.show.HCO = t.HCO; if(Math.abs(S.show.PCO - t.PCO) < 0.02) S.show.PCO = t.PCO;
      return t;
    }
    function moving(){ var t = target(); return !K.reduced() && S.show && (Math.abs(S.show.HCO - t.HCO) > 0.03 || Math.abs(S.show.PCO - t.PCO) > 0.03); }
    var raf = 0, last = 0, seen = true;
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; clock += dt;
      var was = S.show ? [S.show.HCO, S.show.PCO] : null; ease(); paint();
      // while the blood is still moving the sentence is rewritten from what is drawn, so it never runs ahead of it
      if(was && S.show && (Math.abs(was[0] - S.show.HCO) > 0.0005 || Math.abs(was[1] - S.show.PCO) > 0.0005)) words();
      if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick);
      else if(seen && !document.hidden && moving()) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function narrow(){ return vis() < 1000; }
    function fitHeight(){ var w = scene.clientWidth || vis(); if(!narrow()){ scene.style.height = ''; return; } scene.style.height = (w < 620 ? 560 : 600) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; if(dragging && !force) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var ph = W < 620, wide = W >= 1000 || !ph && H < 540, g = { W: W, H: H, ph: ph, wide: wide };
      if(wide){ var px = Math.round(W * 0.40); g.pw = px; g.map = { x: W - px + 16, y: 18, w: px - 32, h: Math.min(390, H * 0.66) }; g.room = { x: 0, y: 0, w: W - px, h: H - 54 }; }
      else { g.pw = 0; g.map = { x: 10, y: H - (ph ? 186 : 174), w: W - 20, h: ph ? 150 : 164 }; g.room = { x: 0, y: 0, w: W, h: g.map.y - 46 }; }
      var ry = Math.min(g.room.y + g.room.h + 24, H - 22); g.rail = [g.room.x + 30, ry, g.room.x + g.room.w - 30, ry];
      g.k = Math.min(g.room.w / 620, g.room.h / 430);
      // the room in bands, so nothing can land on anything else: organs, their labels, the blood, the balance, the pans' labels, the pH line
      var R = g.room, at = function(f){ return R.y + R.h * f; };
      g.lung = [R.x + R.w * (ph ? 0.24 : 0.22), at(0.26)];
      g.kid = [R.x + R.w * (ph ? 0.80 : 0.81), at(0.26)];
      g.orgLab = at(0.41);
      g.vein = at(0.465);
      g.top = at(ph ? 0.50 : 0.525); g.bot = at(ph ? 0.80 : wide ? 0.86 : 0.82); g.tubeLab = at(ph ? 0.875 : wide ? 0.89 : 0.885);                 // the two tubes of this blood, on one ruler
      g.tube = [R.x + R.w * (ph ? 0.455 : 0.46), R.x + R.w * (ph ? 0.65 : 0.62)];
      g.tw = Math.min(40, R.w * (ph ? 0.075 : 0.055));
      g.lens = [R.x + R.w * (ph ? 0.85 : 0.80), at(ph ? 0.655 : 0.70), Math.min(ph ? 46 : 62, R.w * (ph ? 0.13 : 0.085), R.h * (wide ? 1 : 0.14))];   // the magnifier over the acid tube
      g.phc = R.x + (ph ? 38 : 56);                                             // the pH scale, standing up at the left
      G = g; bg = null; knob.place([g.rail[0], g.rail[1], g.rail[2], g.rail[3]], 'up');
      times.style.left = 'auto'; times.style.right = (W - g.room.x - g.room.w + (ph ? 6 : 12)) + 'px'; times.style.top = (g.room.y + (ph || !wide ? 5 : 10)) + 'px';     // over the kidneys, whose answer takes the time, and off the windpipe
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2A3B4A', '#1A2A38', '#12202C']); c.fillRect(0, 0, W, H);
      // the chest, drawn as a soft window of skin with the ribs behind it
      var r = g.room, cxp = r.x + r.w / 2, cyp = r.y + r.h * 0.44, rw = r.w * 0.47, rh = r.h * 0.46;
      c.save(); c.beginPath(); c.ellipse(cxp, cyp, rw, rh, 0, 0, 2 * PI); c.fillStyle = 'rgba(227,173,136,.14)'; c.fill(); c.clip();
      for(i = -6; i <= 6; i++){ c.beginPath(); c.moveTo(cxp - rw, cyp + i * rh / 6); c.quadraticCurveTo(cxp, cyp + i * rh / 6 + 14, cxp + rw, cyp + i * rh / 6); c.lineWidth = 5; c.strokeStyle = 'rgba(255,240,224,.07)'; c.stroke(); }
      c.restore();
      if(g.wide){ c.fillStyle = B.lin(c, g.map.x - 16, 0, W, 0, ['#EFE4D0', '#F8F0E1']); c.fillRect(g.map.x - 16, 0, W - g.map.x + 16, H); c.fillStyle = '#8C6F52'; c.fillRect(g.map.x - 16, 0, 5, H); }
      return v;
    }
    /* ---- the lungs: they breathe at the pace that holds this PCO2, and CO2 leaves with every breath */
    function lungs(c, o){
      var g = G, k = g.k * (g.ph ? 0.9 : 1.08), x = g.lung[0], y = g.lung[1], rate = clamp(12 * (40 / Math.max(12, o.PCO)), 6, 40);
      var br = K.reduced() ? 0.5 : (Math.sin(clock * rate / 60 * 2 * PI) + 1) / 2, fill = 0.3 + 0.6 * br;
      var ty = Math.max(g.room.y + 42, y - 92 * k);                        // the windpipe never leaves the room
      line(c, [[x, ty - 22 * k], [x, ty + 14 * k]], 16 * k, '#C9BEAD'); line(c, [[x, ty - 22 * k], [x, ty + 14 * k]], 11 * k, '#EFE6D8');
      line(c, [[x, ty + 10 * k], [x - 40 * k, ty + 48 * k]], 12 * k, '#D9CFC0'); line(c, [[x, ty + 10 * k], [x + 40 * k, ty + 48 * k]], 12 * k, '#D9CFC0');
      B.lung(c, x - 56 * k, y, 0.5 * k, -1, fill); B.lung(c, x + 56 * k, y, 0.5 * k, 1, fill);
      // CO2 leaving the windpipe: faster breathing sends the puffs up more often
      var n = K.reduced() ? 3 : 8;
      for(var i = 0; i < n; i++){
        var u = K.reduced() ? (i + 1) / (n + 1) : ((clock * rate / 60 + i / n) % 1), a = (rnd(i, 3) - 0.5) * 52 * k;
        var px = x + a * u, py = ty - 22 * k - u * Math.max(10, ty - g.room.y - 30 - 22 * k);
        c.globalAlpha = (1 - u) * 0.8; dot(c, px, py, (5 + 8 * u) * k, (4 + 7 * u) * k, GAS); c.globalAlpha = 1;
      }
      if(!K.reduced() && !S.q) txt(c, 'CO\u2082 out', x + 66 * k, ty + (g.ph ? 6 : -10) * k, g.ph ? 11.5 : 13, '#E3F1FB', 'left', 800);
      var lab = hideNums() ? 'Lungs: CO\u2082 out' : 'Lungs: PCO\u2082 ' + X.num(o.PCO) + ' mmHg';
      B.pill(c, lab, clamp(x, g.room.x + 78, g.room.x + g.room.w - 78), g.orgLab, g.ph ? 10.5 : 12, '#0E2334', '#CFE4F5', 'center', font);
    }
    /* ---- the kidneys: bicarbonate goes back to the blood, or down the tubule and out */
    function kidney(c, o){
      var g = G, k = g.k * (g.ph ? 1.0 : 1.25), x = g.kid[0], y = g.kid[1], d = o.HCO - X.B.HCO0, keep = d >= 0;
      c.save(); c.translate(x, y); c.scale(k, k); B.organ(c, 'kidneys', 0, 0, 160, 80); c.restore();
      // the tubule leaving the kidney, and bicarbonate moving along it or back into the blood
      var p0 = [x + 16 * k, y + 30 * k], p1 = [x + 8 * k, Math.min(g.orgLab - 16, y + 84 * k)];
      line(c, [p0, p1], 12 * k, '#5C6B7A'); line(c, [p0, p1], 8 * k, '#E6D9A8');
      var speed = clamp(Math.abs(d) / 12, 0.06, 1), n = 5;
      for(var i = 0; i < n; i++){
        var u = K.reduced() ? (i + 0.5) / n : ((clock * (0.2 + speed * 0.9) + i / n) % 1), uu = keep ? 1 - u : u;
        var px = mix(p0[0], p1[0], uu) - (keep ? 34 * k * (1 - uu) : 0), py = mix(p0[1], p1[1], uu);
        dot(c, px, py, 5.6 * k, 5.6 * k, BASE); txt(c, '\u2212', px, py, 8 * k, '#06281F', 'center', 900);
      }
      var lab = hideNums() ? 'Kidneys: bicarbonate' : 'Kidneys: HCO\u2083\u207b ' + X.num(o.HCO, 1) + ' mmol/L';
      B.pill(c, lab, clamp(x, g.room.x + 86, g.room.x + g.room.w - 86), g.orgLab, g.ph ? 10.5 : 12, '#07261F', '#B9EAD9', 'center', font);
    }
    /* ---- the two parts of this blood, drawn in glass on one ruler: a tall column of bicarbonate and a sliver of dissolved CO2 */
    function tubes(c, o){
      var g = G, hid = hideNums(), w = g.tw, y0 = g.top, y1 = g.bot, h = y1 - y0, TOP = 48, i;
      var lev = function(v){ return y1 - clamp(v / TOP, 0, 1) * h; };
      // the ruler both tubes are read on
      var rx = g.tube[0] - w / 2 - 10;
      line(c, [[rx, y0], [rx, y1]], 2, 'rgba(255,246,230,.45)');
      [0, 12, 24, 36, 48].forEach(function(v){ var y = lev(v); line(c, [[rx - 6, y], [g.tube[1] + w / 2 + 6, y]], v ? 1 : 1.6, v ? 'rgba(255,246,230,.16)' : 'rgba(255,246,230,.4)'); line(c, [[rx - 6, y], [rx, y]], 2, 'rgba(255,246,230,.45)'); txt(c, String(v), rx - 9, y, g.ph ? 11 : 12.5, '#FFF6E6', 'right', 800); });
      if(g.room.w > 640){ txt(c, 'one ruler,', rx - 34, lev(36) - 8, 12.5, '#F1E8D8', 'right', 800); txt(c, 'mmol/L', rx - 34, lev(36) + 8, 12.5, '#F1E8D8', 'right', 800); }
      function glass(x, top){ B.rr(c, x - w / 2, y0, w, h, w * 0.42); c.fillStyle = 'rgba(206,232,255,.12)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(214,238,255,.55)'; c.stroke();
        c.save(); B.rr(c, x - w / 2, y0, w, h, w * 0.42); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - w / 2 + 3, y0, 4, h); c.restore(); }
      function fluid(x, v, col, bub){
        var ly = lev(v); c.save(); B.rr(c, x - w / 2 + 2, y0 + 2, w - 4, h - 4, w * 0.4); c.clip();
        c.fillStyle = col; c.fillRect(x - w / 2, ly, w, y1 - ly + 2);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - w / 2, ly, w, 2.5);
        if(bub) for(i = 0; i < 7; i++){ var u = K.reduced() ? (i + 0.5) / 7 : ((clock * 0.5 + i / 7) % 1); dot(c, x + ((i % 3) - 1) * w * 0.22, y1 - u * (y1 - ly + 10), 2.4, 2.4, 'rgba(255,255,255,.55)'); }
        c.restore(); return ly;
      }
      // a sample of the blood runs down into each tube
      [0, 1].forEach(function(n){ line(c, [[g.tube[n], g.vein + 6], [g.tube[n], y0 - 4]], 4, 'rgba(200,60,55,.5)'); });
      glass(g.tube[0]); glass(g.tube[1]);
      var hy = fluid(g.tube[0], o.HCO, BASE, false), cy = fluid(g.tube[1], o.PCO * 0.03, GAS, true);
      dot(c, g.tube[0], hy - 1, w * 0.1, w * 0.1, 'rgba(255,255,255,0)');
      // the ratio between them, which is what the pH follows
      var mx = (g.tube[0] + g.tube[1]) / 2, my = y0 + h * 0.30;
      B.pill(c, hid ? 'ratio ?' : X.num(o.HCO, 1) + ' \u00f7 ' + X.num(o.PCO * 0.03, 2) + ' = ' + X.num(o.HCO / (o.PCO * 0.03)), mx, my, g.ph ? 10.5 : 12.5, '#1B2230', '#FFF0C2', 'center', font);
      var bpx = g.ph ? 11 : 12.5, bw = B.wid(c, 'base \u00f7 acid', bpx, font) + 10; B.rr(c, mx - bw / 2, my + (g.ph ? 17 : 20) - bpx * 0.72, bw, bpx * 1.44, 5); c.fillStyle = 'rgba(18,34,46,.78)'; c.fill();
      txt(c, 'base \u00f7 acid', mx, my + (g.ph ? 17 : 20), g.ph ? 11 : 12.5, '#FFF0C2', 'center', 800);
      // the magnifier: the bottom of the acid tube, enlarged, because the acid is a twentieth of the base
      var L = g.lens, r = L[2], top3 = 3;
      line(c, [[g.tube[1] + w / 2, y1 - 12], [L[0] - r * 0.72, L[1] + r * 0.5]], 3, 'rgba(226,236,245,.35)');
      c.save(); c.beginPath(); c.arc(L[0], L[1], r, 0, 2 * PI); c.fillStyle = 'rgba(12,28,42,.92)'; c.fill(); c.clip();
      var ih = r * 1.25, iy1 = L[1] + ih / 2, iy0 = L[1] - ih / 2, iw = r * 0.46, ix = L[0] + r * 0.12;
      B.rr(c, ix - iw / 2, iy0, iw, ih, iw * 0.4); c.fillStyle = 'rgba(206,232,255,.12)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(214,238,255,.5)'; c.stroke();
      var ily = iy1 - clamp(o.PCO * 0.03 / top3, 0, 1) * ih;
      c.save(); B.rr(c, ix - iw / 2 + 1.5, iy0 + 1.5, iw - 3, ih - 3, iw * 0.38); c.clip(); c.fillStyle = GAS; c.fillRect(ix - iw / 2, ily, iw, iy1 - ily + 2);
      if(!K.reduced()) for(i = 0; i < 5; i++){ var u2 = ((clock * 0.6 + i / 5) % 1); dot(c, ix + ((i % 3) - 1) * iw * 0.2, iy1 - u2 * (iy1 - ily + 6), 2, 2, 'rgba(255,255,255,.6)'); }
      c.restore();
      [0, 1, 2, 3].forEach(function(v){ var y = iy1 - v / top3 * ih; line(c, [[ix - iw / 2 - 7, y], [ix - iw / 2 - 1, y]], 1.6, 'rgba(255,246,230,.5)'); txt(c, String(v), ix - iw / 2 - 9, y, g.ph ? 10.5 : 12, '#FFF6E6', 'right', 800); });
      c.restore();
      c.beginPath(); c.arc(L[0], L[1], r, 0, 2 * PI); c.lineWidth = 5; c.strokeStyle = '#C3D0DA'; c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
      line(c, [[L[0] + r * 0.72, L[1] + r * 0.72], [L[0] + r * 1.3, L[1] + r * 1.3]], 7, '#8E9BA8');
      txt(c, 'the acid, enlarged', Math.min(L[0], g.room.x + g.room.w - 58), L[1] - r - (g.ph ? 10 : 12), g.ph ? 11 : 12.5, '#EDF4FA', 'center', 800);
      // what each tube is
      B.pill(c, (hid ? 'Bicarbonate' : 'Bicarbonate ' + X.num(o.HCO, 1)), clamp(g.tube[0], g.room.x + 72, g.room.x + g.room.w - 72), g.tubeLab, g.ph ? 10 : 11.5, '#07261F', '#B9EAD9', 'center', font);
      B.pill(c, (hid ? 'Dissolved CO\u2082' : 'Dissolved CO\u2082 ' + X.num(o.PCO * 0.03, 2)), clamp(g.tube[1] + (g.ph ? 56 : 78), g.room.x + 92, g.room.x + g.room.w - 92), g.tubeLab, g.ph ? 10 : 11.5, '#0E2334', '#CFE4F5', 'center', font);
    }
    /* ---- the pH itself, standing at the left of the picture with the healthy range marked */
    function phLine(c, o){
      var g = G, hid = hideNums(), x = g.phc, y0 = g.top - 6, y1 = g.bot + 6, w = 14;
      var at = function(p){ return y1 - clamp((p - 6.95) / (7.85 - 6.95), 0, 1) * (y1 - y0); };
      B.rr(c, x - w / 2, y0, w, y1 - y0, w / 2); c.fillStyle = 'rgba(255,246,230,.22)'; c.fill();
      c.save(); B.rr(c, x - w / 2, y0, w, y1 - y0, w / 2); c.clip(); c.fillStyle = GOOD; c.fillRect(x - w / 2, at(7.45), w, at(7.35) - at(7.45)); c.restore();
      [6.95, 7.2, 7.4, 7.6, 7.85].forEach(function(p){ txt(c, p.toFixed(2).replace(/0$/, ''), x - w / 2 - 5, at(p), g.ph ? 11 : 12.5, '#FFF6E6', 'right', 800); });
      txt(c, 'pH', x, g.ph ? y1 + 16 : y0 - 14, g.ph ? 11 : 12.5, CREAM, 'center');
      if(hid || (g.ph ? at(7.4) - at(o.pH) > 27 || at(o.pH) - at(7.4) > 17 : Math.abs(at(o.pH) - at(7.4)) > 20)) txt(c, 'healthy', x + w / 2 + 7, at(7.4), g.ph ? 11 : 12.5, '#A9F0D0', 'left', 800);
      if(hid){ B.pill(c, 'pH ?', x + (g.ph ? 34 : 44), at(7.4) + (g.ph ? 24 : 28), g.ph ? 11 : 13, '#2A1736', '#F0CBE0', 'center', font); return; }
      var my = at(o.pH), word = o.pH < 7.35 ? 'acidemia' : o.pH > 7.45 ? 'alkalemia' : 'healthy';
      B.rr(c, x - w / 2 - 5, my - 2.5, w + 10, 5, 2.5); c.fillStyle = PLUM; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#4A0F28'; c.stroke();
      if(g.ph){ var py = clamp(my, g.top + 2, g.bot - 14); B.pill(c, X.num(o.pH, 2), x + w / 2 + 7, py, 11.5, '#2A1736', '#F7D6E6', 'left', font); txt(c, word, x + w / 2 + 9, py + 17, 11, '#F9DCEA', 'left', 800); }
      else B.pill(c, X.num(o.pH, 2) + ', ' + word, x + w / 2 + 7, clamp(my, g.top - 4, g.bot), 12.5, '#2A1736', '#F7D6E6', 'left', font);
    }
    /* ---- the map: bicarbonate against pH, with the path this blood has taken */
    function map(c, o){
      var g = G, R = g.map, hid = hideNums(), pad = { l: g.ph ? 36 : 42, r: 12, t: g.ph ? 26 : 28, b: g.ph ? 22 : 24 };
      c.fillStyle = g.wide ? '#FFFDF6' : 'rgba(255,253,246,.96)'; B.rr(c, R.x, R.y, R.w, R.h, 12); c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#E2D7BE'; c.stroke();
      var x0 = R.x + pad.l, x1 = R.x + R.w - pad.r, y0 = R.y + pad.t, y1 = R.y + R.h - pad.b;
      var X1 = function(p){ return mix(x0, x1, clamp((p - 6.95) / (7.85 - 6.95), 0, 1)); }, Y1 = function(h){ return mix(y1, y0, clamp(h / 48, 0, 1)); };
      txt(c, 'Bicarbonate against pH', (x0 + x1) / 2, R.y + (g.ph ? 13 : 14), g.ph ? 11.5 : 13.5, '#4A3A1C', 'center');
      [0, 12, 24, 36, 48].forEach(function(h){ var y = Y1(h); line(c, [[x0, y], [x1, y]], 1, 'rgba(120,100,60,.15)'); txt(c, String(h), x0 - 5, y, g.ph ? 10.5 : 12, '#5B4A28', 'right', 800); });
      [7.0, 7.2, 7.4, 7.6, 7.8].forEach(function(p){ txt(c, p.toFixed(1), X1(p), y1 + (g.ph ? 10 : 11), g.ph ? 10.5 : 12, '#5B4A28', 'center', 800); });
      var used = [];                                                   // where a name already stands
      // lines of equal PCO2: the same ratio drawn out
      [20, 40, 60, 80].forEach(function(P){ var pts = [], p; for(p = 6.95; p <= 7.86; p += 0.05){ var h = X.B.s * P * Math.pow(10, p - X.B.pK); if(h <= 50) pts.push([X1(p), Y1(h)]); }
        if(pts.length > 1){ line(c, pts, 1.2, 'rgba(143,182,214,.75)'); var e2 = pts[pts.length - 1]; txt(c, R.w < 430 && P === 40 ? 'PCO\u2082 40' : P + '', e2[0] - 4, e2[1] + 8, g.ph ? 10.5 : 12, '#3E6283', 'right', 800); used.push([e2[0] - (P === 40 && R.w < 430 ? 24 : 12), e2[1] + 8, P === 40 && R.w < 430 ? 26 : 10]); } });
      if(R.w >= 430) txt(c, 'PCO\u2082 lines', x1 - 4, y0 + 8, g.ph ? 10.5 : 12, '#3E6283', 'right', 800);
      line(c, [[X1(7.35), y0], [X1(7.35), y1]], 1.2, 'rgba(29,107,79,.35)'); line(c, [[X1(7.45), y0], [X1(7.45), y1]], 1.2, 'rgba(29,107,79,.35)');
      if(hid){ var hw2 = B.wid(c, 'The map fills in when you check', g.ph ? 11.5 : 13, font) / 2 + 8; B.rr(c, (x0 + x1) / 2 - hw2, (y0 + y1) / 2 - 11, hw2 * 2, 22, 6); c.fillStyle = '#FFFDF6'; c.fill(); txt(c, 'The map fills in when you check', (x0 + x1) / 2, (y0 + y1) / 2, g.ph ? 11.5 : 13, '#5B4A28', 'center', 800); return; }
      // a name on the map: on its own patch of paper, inside the frame, and off the names before it
      var tag = function(w0, x, y, col, up){ var px = g.ph ? 10.5 : 12, w2 = B.wid(c, w0, px, font) / 2 + 4, i; x = clamp(x, x0 + w2 + 2, x1 - w2); y = clamp(y, y0 + 8, y1 - 8);
        for(i = 1; i < 14 && used.some(function(u){ return Math.abs(u[0] - x) < u[2] + w2 && Math.abs(u[1] - y) < px * 1.35; }); i++) y = clamp(y + (up || 1) * (i % 2 ? 1 : -1) * i * px * 0.6, y0 + 8, y1 - 8); used.push([x, y, w2]);
        B.rr(c, x - w2, y - px * 0.65, w2 * 2, px * 1.3, 4); c.fillStyle = 'rgba(255,253,246,.9)'; c.fill(); txt(c, w0, x, y + 0.5, px, col, 'center', 900); };
      var pt = function(p, h, col, r2, ring){ var x2 = X1(p), y2 = Y1(h); if(ring){ c.beginPath(); c.arc(x2, y2, r2, 0, 2 * PI); c.lineWidth = 2.4; c.strokeStyle = col; c.stroke(); } else dot(c, x2, y2, r2, r2, col); return [x2, y2]; };
      if(!S.free){
        var raw = X.blood(S.st, X.rest(S.st)), e = X.expect(S.st), b1 = X.blood(S.st, e.lo), b2 = X.blood(S.st, e.hi);
        var a = pt(7.4, 24, '#6B5B3A', 5, true);
        if(S.st.v > 0){ var b = [X1(raw.pH), Y1(raw.HCO)]; used.push([a[0], a[1], 6], [b[0], b[1], 6], [X1(o.pH), Y1(o.HCO), 7], [(X1(b1.pH) + X1(b2.pH)) / 2, (Y1(b1.HCO) + Y1(b2.HCO)) / 2, 10]); c.setLineDash([5, 4]); line(c, [a, b], 1.6, '#9A8769'); c.setLineDash([]); pt(raw.pH, raw.HCO, '#9A8769', 4.4); 
          var g1 = [X1(b1.pH), Y1(b1.HCO)], g2 = [X1(b2.pH), Y1(b2.HCO)]; line(c, [g1, g2], 7, 'rgba(29,107,79,.45)');
          var cur = [X1(o.pH), Y1(o.HCO)]; line(c, [b, cur], 2.4, PLUM); dot(c, cur[0], cur[1], 5.4, 5.4, PLUM);
          tag('the rule’s band', (g1[0] + g2[0]) / 2, (g1[1] + g2[1]) / 2 - (g.ph ? 15 : 18), GOOD, -1);
          tag('no answer yet', b[0], b[1] + (g.ph ? 16 : 20), '#6E5A3C', 1);
        } else { tag('Pick a case: its path starts here', a[0], a[1] + (g.ph ? 18 : 24), '#5B4A28'); }
      } else { var cur2 = pt(o.pH, o.HCO, PLUM, 5.4); used.push([X1(7.4), Y1(24), 7]); pt(7.4, 24, '#6B5B3A', 5, true); tag('this problem', cur2[0], cur2[1] - (g.ph ? 14 : 18), '#9B3A66', -1); }
    }
    /* ---- how much of the pH change the answer has taken out (wide screens) */
    function split(c){
      var g = G, V = X.verdict(S.st), x = g.map.x + 6, w = g.map.w - 12, y = g.map.y + g.map.h + 34, h = 26;
      if(hideNums() || S.free) return;
      txt(c, 'This change in pH, taken out and left', x, y - 14, 12.5, '#5B4A28', 'left');
      if(S.st.v === 0){ txt(c, 'Pick a case, then answer with the other organ.', x, y + h / 2, 12.5, '#6B5B3A', 'left', 700); return; }
      var f = clamp(V.took, 0, 1);
      B.rr(c, x, y, w, h, 8); c.fillStyle = '#E9DCC2'; c.fill();
      c.save(); B.rr(c, x, y, w, h, 8); c.clip(); c.fillStyle = GOOD; c.fillRect(x, y, w * f, h); c.fillStyle = '#B3124A'; c.fillRect(x + w * f, y, w * (1 - f), h); c.restore();
      if(w * f > 86) txt(c, Math.round(f * 100) + '% taken out', x + 8, y + h / 2, 12, '#FFFFFF', 'left'); if(w * (1 - f) > 54) txt(c, Math.round((1 - f) * 100) + '% left', x + w - 8, y + h / 2, 12, '#FFFFFF', 'right');
      var e = X.expect(S.st);
      txt(c, (w > 420 ? 'The rule for this disorder asks for ' : 'The rule asks for ') + (e.of === 'PCO2' ? 'a PCO\u2082 of ' + X.num(e.want, 1) + ' mmHg' : 'a bicarbonate of ' + X.num(e.want, 1) + ' mmol/L') + ' \u00b1 ' + X.BAND + '.', x, y + h + 15, 12, '#6B5B3A', 'left', 700);
      if(e.capped && w > 420) txt(c, e.capped, x, y + h + 33, 12, '#6B5B3A', 'left', 700);
    }
    function paint(){
      if(!G) return; var c = cx, g = G, t = target(), o = { HCO: S.show ? S.show.HCO : t.HCO, PCO: S.show ? S.show.PCO : t.PCO };
      o.pH = X.ph(o.HCO, o.PCO);
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save(); c.beginPath(); c.rect(g.room.x, g.room.y, g.room.w, g.room.h); c.clip();
      // the blood that carries both of them, from the lungs past the balance to the kidneys
      var k = g.k, pts = [[g.lung[0] - 10, g.vein - 26 * k], [g.lung[0] + g.room.w * 0.14, g.vein], [(g.tube[0] + g.tube[1]) / 2, g.vein + 14 * k], [g.kid[0] - g.room.w * 0.14, g.vein], [g.kid[0] + 6, g.vein - 24 * k]];
      var sm = B.smooth(pts); B.tube(c, sm, 11 * k, '#6E1B22', BLOOD);
      var P = B.long(sm);
      for(var i = 0; i < 9; i++){ var u = K.reduced() ? (i + 0.5) / 9 : ((clock * 0.1 + i / 9) % 1); var p = B.at(P, u * P.all); B.cell(c, p[0], p[1], 5.6 * k, 0.75); }
      if(g.room.w > 700 && g.wide) txt(c, 'blood', mix(g.tube[1], g.kid[0], 0.42), g.vein + 25 * k, 13, '#FFDDD5', 'center', 800);
      lungs(c, o); kidney(c, o); tubes(c, o); phLine(c, o);
      if(S.q && S.q.done && S.free) B.pill(c, 'The picture: this problem\u2019s blood', g.room.x + g.room.w / 2, g.room.y + 16, g.ph ? 10 : 11.5, '#2A1736', '#F0CBE0', 'center', font);
      else if(S.q) B.pill(c, 'The picture: your own case' + (hideNums() ? ', numbers hidden' : ''), g.room.x + g.room.w / 2, g.room.y + 16, g.ph ? 10 : 11.5, '#102030', '#D8E3EE', 'center', font);
      c.restore();
      map(c, o); if(g.wide) split(c);
    }

    /* ---- words */
    // the blood the picture is drawing at this moment, which is what the words must describe (rule 14)
    function drawn(){ var t = target(); if(!S.show) return { HCO: t.HCO, PCO: t.PCO, moving: false }; return { HCO: S.show.HCO, PCO: S.show.PCO, moving: moving() }; }
    function words(){
      var d = drawn(), hid = hideNums(), pHv = X.ph(d.HCO, d.PCO);
      cv.setAttribute('aria-label', 'An invented person\u2019s lungs, kidneys and the balance between bicarbonate and dissolved carbon dioxide. ' + (hid ? 'The numbers are hidden while the question is open.' : 'Bicarbonate ' + X.num(d.HCO, 1) + ' millimoles per liter, PCO2 ' + X.num(d.PCO) + ' millimeters of mercury, pH ' + X.num(pHv, 2) + '.'));
      if(S.q) return; cause.say(X.says(S.st, S.free ? null : d)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-ab', get text(){ return G && G.room.w < 760 ? 'Drag to answer' : 'Drag to answer with the other organ'; }, side: 'right', at: function(){ if(!G) return [40, 40]; return [clamp(mix(G.rail[0], G.rail[2], toPct(S.st.ans) / 100), G.rail[0], G.room.x + G.room.w - (G.room.w < 760 ? 185 : 360)), G.rail[1]]; } });
    var tour = K.tour({ key: 'hph-ab', label: 'Show me how', steps: [
      { id: 'case', text: 'Pick a case: each one moves one of the two values and leaves the other to you.', target: function(){ return pre; } },
      { id: 'knob', text: 'Drag the knob. The organ that did not cause the trouble moves its value, and the balance tips back.', target: function(){ return knob.el.querySelector('.tk2-knob'); } },
      { id: 'time', text: 'For a breathing problem, hours or days: the kidneys answer far more after days.', target: function(){ return times.hidden ? pre : times; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ab-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var raw = X.blood(S.st, X.rest(S.st)), e = X.expect(S.st), best = X.blood(S.st, e.want), now = X.blood(S.st), g = X.gapOf(S.st);
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' + (S.q ? '' : T.dataTable(['', 'Before', 'No answer yet', 'Answered as the rule asks', 'Where you have it'],
        [['Bicarbonate, mmol/L', X.num(X.B.HCO0, 1), X.num(raw.HCO, 1), X.num(best.HCO, 1), X.num(now.HCO, 1)],
         ['PCO\u2082, mmHg', X.num(X.B.PCO0), X.num(raw.PCO), X.num(best.PCO), X.num(now.PCO)],
         ['Ratio', '20', X.num(raw.ratio), X.num(best.ratio), X.num(now.ratio)],
         ['pH', '7.40', X.num(raw.pH, 2), X.num(best.pH, 2), X.num(now.pH, 2)],
         ['Anion gap, mmol/L', X.num(X.B.gap0), X.num(g.gap), X.num(g.gap), X.num(g.gap)]], 'This case, before and after the answer')) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ab-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; S.free = null; S.show = null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); layout(true); words(); run();
      var form = el('form', 'ab-form'), msg = el('div', 'ab-msg'), sol = el('ol', 'ab-sol'), act = el('div', 'ab-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); }; q.touched = clear;
      if(p.options){ var fs = el('fieldset', 'ab-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ab-op', '<input type="radio" name="ab-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'ab-num', '<span class="ab-l">' + p.lab + '</span><span class="ab-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri ab-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      function answer(){ if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var ans = inp ? X.num(p.key, p.unit === 'mmHg' ? 0 : p.unit ? 1 : 2) + (p.unit ? ' ' + p.unit : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === 'mmHg' ? 0 : p.unit ? 1 : 2); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'ab-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('humanphysiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(p.g) S.free = { HCO: p.g.HCO, PCO: p.g.PCO }; else if(p.type === 'ph') S.free = { HCO: p.ask === 'hco' ? p.key : p.HCO, PCO: p.ask === 'pco' ? p.key : p.PCO };
        q.place(); sync(); layout(true); words(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX; S.free = null; S.show = null; sync(); layout(true); words(); cue.show(); } refHtml(); run(); if(user) T.event('humanphysiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ab-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); sync(); layout(true); words(); refHtml(); run();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search); if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); }); if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__ab = { S: S, G: function(){ return G; }, now: function(){ return target(); }, set: function(o){ S.st = X.state(o); EX = S.st; S.free = null; S.show = null; restart(); }, settle: function(){ S.show = null; ease(); words(); paint(); }, mode: function(m){ go(m, false); } };
  });
})();
