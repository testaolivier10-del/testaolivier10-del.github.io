/* Loop of Henle Lab (humanphysiology/tools/loop-of-henle-lab.html): docs/tools-v2-loop-of-henle-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a small step at every level, plus fluid that turns back on itself, adds up to a large gradient.

   A wedge of kidney from the cortex down to the tip, tinted by how salty the tissue is, with one loop of Henle drawn in it: water
   channels down the falling limb, pumps up the rising limb, and a collecting duct beside them. The student works one lever: pull it
   to pump, let it go and the fluid moves on by one box. Every number is from HphMath.loopOfHenleLab.
   Kit: LevlKit2 on the Tool Studio. Drawing: HphBody (hph-body.js) for the lettering. */
(function(){
  'use strict';
  var T = window.HphTools, M = window.HphMath, K = window.LevlKit2, X = M && M.loopOfHenleLab, B = window.HphBody;
  if(!T || !X || !B) return;
  var SLUG = 'loop-of-henle-lab', clamp = B.clamp, mix = B.mix, rnd = B.rnd, dot = B.dot, line = B.line, PI = Math.PI;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var CREAM = '#FFF6E6', SALT = '#2FA98C', WATER = '#8FB6D6', URINE = '#E7C45A', TUBE = '#F3E7D2', INK = '#1B2230';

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
      S.st = X.state(o); EX = S.st; S.shown = null; S.anim = 1; sync(); words(); layout(true); run();
    }

    /* ---- the one main control: the lever. Up is a pump, letting go is a flow. */
    var lever = K.drag(layer, { key: 'hph-lh', label: 'The lever: pull it up to pump, let it go to let the fluid move on', min: 0, max: 100, step: 5, value: 0, track: [0, 0, 0, 10], chip: false,
      valuetext: function(v){ return v >= 60 ? 'Pumping' : 'The fluid moves on'; }, tag: function(v){ return v >= 60 ? 'Pump' : 'Flow'; }, tagSide: 'right',
      onInput: function(v){ first(); if(v >= 60) doPump(); else if(v <= 20) doFlow(); if(!lever.said){ lever.said = 1; use('lever'); } tour.did('lever'); } });
    lever.el.classList.add('lh-lever');
    var leaky = el('button', 'lh-what', 'What if: water out of the rising limb too'); leaky.type = 'button';
    leaky.addEventListener('click', function(){ first(); S.st = X.state({ len: S.st.len, pumps: S.st.pumps, fast: S.st.fast, adh: S.st.adh, leaky: !S.st.leaky, I: S.st.I, A: S.st.A, D: S.st.D, rounds: S.st.rounds, phase: S.st.phase, left: S.st.left }); EX = S.st; sync(); words(); run(); use('leaky'); });
    row.appendChild(leaky);
    function doPump(){ if(S.st.phase === 'pump') return; S.shown = snap(); X.pump(S.st); S.kind = 'pump'; S.anim = K.reduced() ? 1 : 0; words(); run(); }
    function doFlow(){ if(S.st.phase === 'flow') return; S.shown = snap(); X.flow(S.st); S.kind = 'flow'; S.anim = K.reduced() ? 1 : 0; words(); run(); }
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
      if(S.anim < 1){ S.anim = Math.min(1, S.anim + dt * 2.4); if(S.anim >= 1) words(); }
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
      g.lev = ph ? 54 : 58;                                                         // the lever's lane on the left
      g.top = ph ? 54 : 58; g.bot = H - (ph ? 56 : 58);
      g.kid = { x: g.lev + (ph ? 2 : 10), w: W - g.lev - (ph ? 70 : 148) };          // the wedge, with the scale at the right
      g.hLev = (g.bot - g.top) / g.n;
      g.mid = g.kid.x + g.kid.w * 0.42;
      g.scale = W - (ph ? 42 : 86);
      G = g; bg = null;
      lever.place([g.lev / 2, g.bot - 34, g.lev / 2, Math.max(g.top + 40, g.bot - 34 - 180)], 'right');
      
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ painting */
    function txt(c, t, x, y, px, col, al, w){ B.text(c, t, x, y, px, col, al, font, w); }
    function hideNums(){ return !!(S.q && !S.q.done && S.q.p.blind); }
    function tint(v){ var t = clamp((v - 300) / 1000, 0, 1); return 'rgb(' + Math.round(mix(238, 120, t)) + ',' + Math.round(mix(226, 60, t)) + ',' + Math.round(mix(206, 86, t)) + ')'; }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, W = g.W, H = g.H; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = B.lin(c, 0, 0, W, H, ['#2A3B4A', '#1A2A38', '#12202C']); c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, 0, g.lev, H);
      return v;
    }
    // the wedge of kidney: wide in the cortex, narrowing to the tip, tinted by how salty each level is
    function wedge(c, D){
      var g = G, i, x0 = g.kid.x, W0 = g.kid.w, hid = hideNums();
      function edge(f){ return W0 * (g.ph ? 0.50 - 0.09 * f : 0.49 - 0.13 * f); }                              // half-width of the wedge at depth f
      for(i = 0; i < g.n; i++){
        var y0 = g.top + i * g.hLev, y1 = y0 + g.hLev, f0 = i / g.n, f1 = (i + 1) / g.n, cxp = x0 + W0 * 0.5;
        c.beginPath(); c.moveTo(cxp - edge(f0), y0); c.lineTo(cxp + edge(f0), y0); c.lineTo(cxp + edge(f1), y1); c.lineTo(cxp - edge(f1), y1); c.closePath();
        c.fillStyle = tint(D.I[i]); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(90,60,30,.25)'; c.stroke();
        for(var j = 0; j < 7; j++){ var rx = cxp - edge(f0) + (j + 0.5) / 7 * edge(f0) * 2, ry = y0 + (0.2 + rnd(i * 7 + j, 2) * 0.6) * g.hLev;
          dot(c, rx, ry, 1.6 + rnd(i * 7 + j, 3) * 1.4, 1.4, 'rgba(120,70,40,.18)'); }
        if(!hid){ var lab = X.num(D.I[i]); B.pill(c, lab, cxp + W0 * (g.ph ? 0.33 : 0.30), y0 + g.hLev / 2, g.ph ? 10 : 11.5, '#2B2113', D.I[i] > 700 ? '#F6E2B0' : '#FFF6E6', 'center', font); }
      }
      // the cap of the cortex and the tip at the bottom
      txt(c, 'Cortex', x0 + W0 * 0.5 - edge(0) + 8, g.top + 12, g.ph ? 10 : 11.5, 'rgba(60,40,20,.75)', 'left');
      txt(c, 'Tissue', x0 + W0 * 0.5 + W0 * (g.ph ? 0.33 : 0.30), g.top - (g.ph ? 13 : 15), g.ph ? 10.5 : 12, '#E7D7B8', 'center');
      txt(c, 'Tip of the medulla', x0 + W0 * 0.5, g.bot + (g.ph ? 16 : 18), g.ph ? 10.5 : 12, '#E7D7B8', 'center');
      // the scale of saltiness at the right edge, so the tint can be read
      var sx = g.scale, h = g.bot - g.top;
      var grad = c.createLinearGradient(0, g.bot, 0, g.top); [0, 0.5, 1].forEach(function(q){ grad.addColorStop(q, tint(300 + q * 1000)); });
      B.rr(c, sx, g.top, g.ph ? 12 : 16, h, 6); c.fillStyle = grad; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,246,230,.5)'; c.stroke();
      [300, 600, 900, 1200].forEach(function(q){ var y = g.bot - (q - 300) / 1000 * h; line(c, [[sx, y], [sx + (g.ph ? 12 : 16), y]], 1, 'rgba(60,40,20,.45)'); txt(c, String(q), sx + (g.ph ? 14 : 19), y, g.ph ? 9 : 10, 'rgba(255,246,230,.8)', 'left', 800); });
      txt(c, 'mOsm/L', sx + (g.ph ? 6 : 8), g.top - (g.ph ? 13 : 15), g.ph ? 9.5 : 10.5, 'rgba(255,246,230,.8)', 'center', 800);
    }
    // the loop itself, the collecting duct, and what crosses their walls
    function loop(c, D){
      var g = G, i, hid = hideNums(), x0 = g.kid.x, W0 = g.kid.w, cxw = x0 + W0 * 0.5, dx = cxw - W0 * (g.ph ? 0.33 : 0.30), ax = cxw - W0 * (g.ph ? 0.11 : 0.10), cd = cxw + W0 * (g.ph ? 0.12 : 0.10), w = Math.min(g.ph ? 38 : 44, W0 * 0.17);
      var bendY = g.bot - g.hLev * 0.18, e = D.e, pumping = S.kind === 'pump' && e < 1, flowing = S.kind === 'flow' && e < 1;
      // the three tubes
      [[dx, 'down'], [ax, 'up'], [cd, 'duct']].forEach(function(q){
        B.rr(c, q[0] - w / 2, g.top - 8, w, bendY - g.top + 8, w * 0.3); c.fillStyle = '#5E4A33'; c.fill();
        B.rr(c, q[0] - w / 2 + 2, g.top - 8, w - 4, bendY - g.top + 8, w * 0.3); c.fillStyle = TUBE; c.fill();
      });
      var U = B.smooth([[dx, bendY - 10], [dx, g.bot - w * 0.9], [(dx + ax) / 2, g.bot - w * 0.55], [ax, g.bot - w * 0.9], [ax, bendY - 10]]);
      line(c, U, w, '#5E4A33'); line(c, U, w - 4, TUBE);
      // the boxes of fluid in each limb, and the duct beside them
      for(i = 0; i < g.n; i++){
        var y = g.top + i * g.hLev + g.hLev / 2, sl = flowing ? (1 - e) * g.hLev : 0;
        box(c, dx, y + sl, w, D.D[i], 'down', hid);
        box(c, ax, y - sl, w, D.A[i], 'up', hid);
        var duct = S.st.adh ? D.I[i] : Math.max(X.B.minUrine, X.out(S.st) - 50);
        box(c, cd, y, w, duct, 'duct', hid);
        // what crosses the walls while a pump is running: salt out of the rising limb, water out of the falling one
        if(pumping && S.st.pumps){
          var u = e; for(var j = 0; j < 3; j++){ var t2 = clamp(u * 1.4 - j * 0.12, 0, 1);
            if(!S.st.leaky) dot(c, mix(ax + w / 2, ax + w / 2 + 26, t2), y + (j - 1) * 7, 4.4, 4.4, SALT);
            dot(c, mix(dx - w / 2, dx - w / 2 - 24, t2), y + (j - 1) * 7, 3.6, 3.6, WATER); }
        }
        if(S.st.adh && !hid && i === g.n - 1) dot(c, cd, g.bot + 6, 4, 5, URINE);
      }
      // arrows for the way each limb runs
      arrow(c, dx, g.top + 14, 1); arrow(c, ax, g.bot - g.hLev * 0.5, -1); arrow(c, cd, g.bot - g.hLev * 0.5, 1);
      // the labels of the three tubes, above the wedge
      var ly = g.top - (g.ph ? 13 : 15);
      B.pill(c, g.ph ? 'Down' : 'Falling limb', dx, ly, g.ph ? 9.5 : 11, '#0E2334', '#CFE4F5', 'center', font);
      B.pill(c, g.ph ? 'Up' : 'Rising limb', ax, ly, g.ph ? 9.5 : 11, '#07261F', '#B9EAD9', 'center', font);
      B.pill(c, g.ph ? 'Duct' : 'Collecting duct', cd, ly, g.ph ? 9.5 : 11, '#2B2113', '#F6E2B0', 'center', font);
      // what leaves the loop at the top, and the urine at the bottom
      if(!hid){
        B.pill(c, 'leaves at ' + X.num(X.out(S.st)), ax + (g.ph ? 44 : 62), g.top + (g.ph ? 8 : 10), g.ph ? 9.5 : 11, '#07261F', '#9FE8C8', 'center', font);
        B.pill(c, 'urine ' + X.num(X.urine(S.st)), cd, g.bot + (g.ph ? 32 : 36), g.ph ? 10 : 11.5, '#2B2113', URINE, 'center', font);
      }
      // the pumps on the rising limb: one per level, drawn as a wheel in the wall
      for(i = 0; i < g.n; i++){
        var py = g.top + i * g.hLev + g.hLev / 2, on = S.st.pumps && !S.st.leaky;
        var a0 = K.reduced() || !pumping ? 0 : clock * 5;
        c.save(); c.translate(ax + w / 2 - 1, py); c.rotate(a0);
        dot(c, 0, 0, 7.5, 7.5, on ? SALT : '#8C97A2'); for(var q2 = 0; q2 < 4; q2++){ c.save(); c.rotate(q2 * PI / 2); line(c, [[0, -7], [0, 7]], 1.6, 'rgba(255,255,255,.55)'); c.restore(); }
        c.restore();
      }
      if(!S.st.pumps) B.pill(c, 'pumps blocked', ax + (g.ph ? 34 : 52), g.top + g.hLev * 1.5, g.ph ? 9.5 : 11, '#2A0F12', '#F3C9C2', 'center', font);
    }
    function box(c, x, y, w, v, kind, hid){
      var h = Math.min(G.hLev * 0.72, 40), col = kind === 'duct' ? mix(0, 1, 1) : 0;
      B.rr(c, x - w / 2 + 3, y - h / 2, w - 6, h, 6); c.fillStyle = kind === 'up' ? 'rgba(47,169,140,.22)' : kind === 'duct' ? 'rgba(231,196,90,.22)' : 'rgba(143,182,214,.22)'; c.fill();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(70,50,30,.35)'; c.stroke();
      if(!hid) txt(c, G.ph ? String(Math.round(v)) : X.num(v), x, y, G.ph ? 9.5 : 11, '#2B2113', 'center', 900);
    }
    function arrow(c, x, y, dir){ line(c, [[x, y - 9 * dir], [x, y + 9 * dir]], 2.2, 'rgba(60,40,20,.5)'); line(c, [[x - 5, y + 3 * dir], [x, y + 9 * dir], [x + 5, y + 3 * dir]], 2.2, 'rgba(60,40,20,.5)'); }
    function paint(){
      if(!G) return; var c = cx, g = G, D = drawn();
      if(G.n !== S.st.n){ layout(true); return; }
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      wedge(c, D); loop(c, D);
      var cnt = S.st.rounds === 0 ? 'Nothing has moved yet' : X.num(S.st.rounds) + ' round' + (S.st.rounds === 1 ? '' : 's') + ', ' + (S.st.phase === 'pump' ? 'just pumped' : 'just flowed');
      B.pill(c, cnt, clamp(g.kid.x + g.kid.w * 0.5, g.kid.x + 70, g.W - 90), g.bot + (g.ph ? 32 : 36), g.ph ? 10 : 11.5, '#102030', '#D8E3EE', 'center', font);
      if(S.q) B.pill(c, S.q.done ? 'The picture: this problem’s loop' : 'The picture: your own loop, numbers hidden', clamp(g.kid.x + g.kid.w * 0.5, 100, g.W - 100), g.ph ? 24 : 26, g.ph ? 10 : 11.5, '#2A1736', '#F0CBE0', 'center', font);
    }

    /* ---- words */
    function words(){
      var st = S.st;
      cv.setAttribute('aria-label', 'A wedge of an invented kidney from the cortex to the tip, with one loop of Henle and a collecting duct in it. ' + (hideNums() ? 'The numbers are hidden while the question is open.'
        : 'After ' + X.num(st.rounds) + ' rounds the tissue runs from ' + X.num(st.I[0]) + ' in the cortex to ' + X.num(X.tip(st)) + ' milliosmoles per liter at the tip, and the urine is ' + X.num(X.urine(st)) + '.'));
      if(S.q) return; cause.say(X.says(st)); say(cause.el.textContent); refLater();
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'hph-lh', text: 'Pull the lever to pump', side: 'right', at: function(){ if(!G) return [40, 40]; return [G.lev / 2 + 6, (G.top + G.bot) / 2]; } });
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
        + T.dataTable(['', 'Now', 'Left running'], [['Tissue at the tip, mOsm/L', X.num(X.tip(st)), X.num(X.tip(end))], ['Leaving the loop, mOsm/L', X.num(X.out(st)), X.num(X.out(end))], ['Urine, mOsm/L', X.num(X.urine(st)), X.num(X.urine(end))]], 'Where this setting ends')) + data.reference;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'lh-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ var p = X.generate(M.rng(seed), Z.type || undefined); p.blind = p.type === 'after' || p.type === 'urine'; return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p;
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
        if(p.show) S.st = X.state(p.show);                                             // the loop with the numbers of the words, worked out in the model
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
    window.__lh = { S: S, G: function(){ return G; }, now: function(){ return { I: S.st.I.slice(), A: S.st.A.slice(), rounds: S.st.rounds, phase: S.st.phase, urine: X.urine(S.st), out: X.out(S.st) }; },
      set: function(o){ S.st = X.state(o); EX = S.st; S.shown = null; S.anim = 1; sync(); layout(true); words(); run(); }, round: function(n){ for(var i = 0; i < (n || 1); i++) X.round(S.st); S.shown = null; S.anim = 1; sync(); words(); paint(); }, mode: function(m){ go(m, false); } };
  });
})();
