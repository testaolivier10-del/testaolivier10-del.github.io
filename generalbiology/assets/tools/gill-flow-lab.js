/* Gill Flow Lab (generalbiology/tools/gill-flow-lab.html): docs/tools-v2-gill-flow-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: opposite flows keep a difference alive along the whole gill. One thin plate of a trout's gill, water over it and blood
   in it, both colored by what they hold; under it the two values along the plate. The student turns the blood around (main), and sets
   the speed of the water and the length of the plate. The duck's leg is the same picture with heat.

   V.w[], V.b[] are the two profiles as drawn, 41 points. After a change each point starts toward GbiMath.gillFlowLab.profile() only
   when the new water or the new blood has reached it, so the profile is seen to form. Colors, molecules, the chart, the tags and the
   line under the picture are all read from V, so the line cannot run ahead. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.gillFlowLab, A = window.GbiPlant;
  if(!T || !X || !A) return;
  var SLUG = 'gill-flow-lab', COURSE = 'generalbiology', SETOK = 'your gill does it', esc = T.esc, PI = Math.PI, rnd = A.rnd, hex = A.hex, ease = A.ease, NP = 41;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea: blue water, red blood, gold oxygen (or heat), green the direction
  var INK = '#1B2A33', WAT = '#1F62A5', BLO = '#A3182C', OXY = '#8A5A00', GO = '#0B6B45', PAPER = '#FFFCF1';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function pick0(id){ var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; return { opp: p.opp, r: p.r, len: p.len, leg: p.leg, id: id }; }
    var EX = pick0('same'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = { w: [], b: [], dir: 1, r: 1, len: 100, tw: 9, tb: 9 };

    /* ---- the stage */
    var stage = el('div', 'gf-stage'), head = K.head({ purpose: 'See why blood runs against the water in a gill', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'gf-row'), pre = el('div', 'gf-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cases to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'gf-p', '<span class="gf-long">' + p.label + '</span><span class="gf-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    row.appendChild(pre);
    var scene = el('div', 'gf-scene', '<svg class="gf-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="gf-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'gf-below'); below.hidden = true;
    var turn = el('button', 'gf-turn', '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h13M13 4.5 17.5 9 13 13.5M20 16H7M11 11.5 6.5 16 11 20.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>'); turn.type = 'button'; scene.appendChild(turn);
    turn.addEventListener('click', function(){ first(); S.st.opp = !S.st.opp; S.st.id = null; S.st.did = 'turn'; tour.did('turn'); if(S.q) S.q.touched(); changed(); });
    var cause = K.cause({ label: 'What the flow does' }), why = el('div', 'gf-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 900); }

    function knob(k, o){ var c = K.drag(layer, { key: 'gbi-gf-' + k, label: o.label, min: o.rg[0], max: o.rg[1], step: o.rg[2], value: EX[k], track: [0, 0, 1, 0], quiet: true, chip: false, valuetext: o.vt, tag: o.tag,
      onInput: function(v){ if(v === S.st[k]) return; first(); S.st[k] = v; S.st.id = null; S.st.did = k; if(S.q) S.q.touched(); tour.did(k); changed(); } }); c.el.classList.add('is-' + k); return c; }
    var kR = knob('r', { rg: X.SPEED, label: 'Speed of the water', vt: function(v){ return v + ' times'; }, tag: function(v){ return (S.st.leg ? 'Warm stream ×' : G && G.W < 1100 ? 'Water ×' : 'Water speed ×') + M.fixed(v, 1).replace('.0', ''); } });
    var kL = knob('len', { rg: X.LEN, label: 'Length of the plate', vt: function(v){ return v + ' percent of its full length'; }, tag: function(v){ return (G && G.W < 1100 ? 'Length: ' : S.st.leg ? 'Shared stretch: ' : 'Plate length: ') + v + '%'; } });
    function first(){ cue.hide(true); }
    function syncPre(){ [].forEach.call(pre.children, function(b){ var on = EX.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function hasKnobs(){ return !S.st.pic && !(S.q && S.q.done); }
    function sync(){ var on = hasKnobs(); [kR, kL].forEach(function(k){ k.hide(!on); }); turn.hidden = !on; if(on){ kR.value(S.st.r); kL.value(S.st.len); } turn.querySelector('span').textContent = S.st.opp ? 'Run the same way' : 'Turn the blood around'; turn.setAttribute('aria-label', (S.st.opp ? 'Run both the same way' : 'Turn the blood around') + '. Now they run ' + (S.st.opp ? 'opposite ways' : 'the same way')); syncPre(); }
    function changed(){ sync(); restart(); said = ''; words(); run(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.st.pic){ scene.style.height = (ph ? 430 : land ? 330 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - (ph ? 122 : 96)), land ? 340 : ph ? 480 : 600, land ? 340 : ph ? 570 : 720) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 700, k = hasKnobs(), g = { W: W, H: H, nar: nar, k: k }; G = g; bg = null;
      if(nar){ var tt = k ? 116 : 92; g.x0 = 30; g.x1 = W - 30; g.yw = tt + 26; g.hw = clamp((H - tt) * 0.15, 44, 64); g.wall = 12; g.hb = clamp((H - tt) * 0.125, 38, 56); g.fish = { x: k ? W * 0.22 : W * 0.28, y: k ? 42 : 50, L: Math.min(W * 0.40, 190) }; g.lens = { x: k ? W * 0.43 : W * 0.66, y: k ? 84 : 54, r: k ? 29 : 36 }; var bot = g.yw + g.hw + g.wall + g.hb; g.ch = { x: g.x0 + 8, y: bot + 58, w: g.x1 - g.x0 - 16, h: H - (k ? 92 : 24) - bot - 58 }; g.turn = [W - 8, 28];
        kR.place([48, H - 17, W * 0.43, H - 17], 'up'); kL.place([W * 0.60, H - 17, W - 52, H - 17], 'up'); }
      else { var c0 = W * 0.27; g.x0 = c0 + 40; g.x1 = W - 58; g.yw = k ? Math.max(84, H * 0.155) : H * 0.13; g.hw = clamp(H * 0.155, 58, 104); g.wall = clamp(H * 0.03, 13, 20); g.hb = clamp(H * 0.13, 50, 86); g.fish = { x: c0 * 0.50, y: H * 0.23, L: Math.min(c0 * 0.92, H * 0.62) }; g.lens = { x: c0 * 0.60, y: H * (k ? 0.52 : 0.62), r: clamp(H * 0.135, 46, 88) }; bot = g.yw + g.hw + g.wall + g.hb; g.ch = { x: g.x0, y: bot + 66, w: g.x1 - g.x0, h: H - 34 - bot - 66 }; g.turn = [g.x0 + (g.x1 - g.x0) * 0.5 + 104, 30];
        var k0 = W < 1100 ? 62 : 84, k1 = W < 1100 ? c0 - 50 : Math.min(c0 - 92, 260); kR.place([k0, H - 92, k1, H - 92], 'up'); kL.place([k0, H - 24, k1, H - 24], 'up'); }
      turn.style.left = Math.round(g.turn[0]) + 'px'; turn.style.top = Math.round(g.turn[1]) + 'px';
      sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, clock = 0, seen = true, ow = 0, ob = 0, said = '', tSay = 0;
    function goal(){ var st = S.st, p = st.pic; if(!p) return st; return S.q && S.q.done && p.after ? { opp: p.after.opp, r: p.after.r, n: p.after.n, len: 100 } : { opp: p.opp, r: p.r, n: p.n, len: 100 }; }
    function open(){ var p = S.st.pic; return !p || !p.hide || S.q && S.q.done; } // the profile may be shown
    function aim(i){ return X.profile(goal(), i / (NP - 1)); }
    function cut(){ var g = goal(); for(var i = 0; i < NP; i++){ var q = aim(i); V.w[i] = q.w; V.b[i] = q.b; } V.dir = g.opp ? -1 : 1; V.r = g.r; V.len = g.len; V.tw = V.tb = 9; }
    function restart(){ V.tw = V.tb = 0; }
    function step(dt){
      var g = goal(), i, u, q, k = 1 - Math.exp(-dt * 7), d = g.opp ? -1 : 1; V.dir += clamp(d - V.dir, -dt * 3, dt * 3); V.r += (g.r - V.r) * (1 - Math.exp(-dt * 8)); V.len += (g.len - V.len) * (1 - Math.exp(-dt * 9)); if(Math.abs(g.len - V.len) < 0.1) V.len = g.len; if(Math.abs(g.r - V.r) < 0.01) V.r = g.r;
      V.tw += dt * 0.95; if(Math.abs(V.dir - d) < 0.4) V.tb += dt * 0.95;
      for(i = 0; i < NP; i++){ u = i / (NP - 1); q = aim(i); if(V.tw > u) V.w[i] += (q.w - V.w[i]) * k; if(V.tb > (d > 0 ? u : 1 - u)) V.b[i] += (q.b - V.b[i]) * k; if(Math.abs(q.w - V.w[i]) < 0.002) V.w[i] = q.w; if(Math.abs(q.b - V.b[i]) < 0.002) V.b[i] = q.b; }
      var px = G ? G.nar ? 46 : 78 : 60, still = S.st.pic && !open(); ow += dt * px * (0.55 + 0.45 * V.r) * (still ? 0.6 : 1); if(!(S.st.pic && S.st.pic.mask && !open())) ob += dt * px * V.dir * 0.8 * (still ? 0.6 : 1);
    }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function run(){ if(K.reduced()){ cut(); paint(); words(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ run(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; clock += dt; step(dt); if(t - tSay > 110){ tSay = t; words(); } paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    function preset(id){ first(); var was = EX.leg; EX = pick0(id); S.st = EX; tour.did('preset-' + id); if(was !== EX.leg){ bg = null; cut(); if(!K.reduced()) fade(); } sync(); restart(); said = ''; run(); if(K.reduced()) fade(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function show(st){ S.st = st; cut(); G = null; bg = null; said = ''; layout(true); words(); run(); if(S.q && S.q.done && st.pic && (st.pic.hide || st.pic.after) && !K.reduced()){ if(st.pic.hide) for(var i = 0; i < NP; i++){ V.w[i] = 1; V.b[i] = 0; } restart(); } }
    function stOf(p){ return p.type === 'set' ? { opp: p.start.opp, r: p.start.r, len: p.start.len, id: null } : { pic: p.pic, leg: p.pic.leg }; }
    function setVal(){ return { opp: S.st.opp, r: S.st.r, len: S.st.len }; }
    function setWay(p){ S.st.opp = p.way[0]; S.st.r = p.way[1]; S.st.len = p.way[2]; }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, col, al, px, ink){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 4, G.W - w - 4); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = ink || '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return w; }
    function card(c, x, y, w, h, r, col){ c.save(); c.shadowColor = 'rgba(8,16,24,.4)'; c.shadowBlur = 13 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }
    function lg(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(v, i){ g.addColorStop(i / (a.length - 1), v); }); return g; }
    function ball(c, x, y, r, col){ var g = c.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.08, x, y, r); g.addColorStop(0, hex(col, '#FFFFFF', 0.78)); g.addColorStop(0.45, col); g.addColorStop(1, hex(col, '#0A1420', 0.42)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    var MO = {}; function bmp(k, S0, fn){ k += dpr; if(MO[k]) return MO[k]; var o = document.createElement('canvas'), c = o.getContext('2d'); o.width = o.height = Math.ceil(S0 * dpr); c.scale(dpr, dpr); c.translate(S0 / 2, S0 / 2); fn(c); o.s = S0; return (MO[k] = o); }
    function put(c, o, x, y, rot, al, z){ c.save(); if(al != null) c.globalAlpha *= al; c.translate(x, y); c.rotate(rot || 0); if(z) c.scale(z, z); c.drawImage(o, -o.s / 2, -o.s / 2, o.s, o.s); c.restore(); }
    function sucrose(r){ return bmp('s' + r, r * 5, function(c){ [[-r * 0.86, 6], [r * 0.95, 5]].forEach(function(q){ c.beginPath(); for(var i = 0; i < q[1]; i++){ var a = i * 2 * PI / q[1] + (q[1] === 6 ? PI / 6 : -PI / 2); c[i ? 'lineTo' : 'moveTo'](q[0] + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); } c.closePath(); c.fillStyle = lg(c, 0, -r, 0, r, ['#FFF0A8', '#FFC22E', '#E39A00']); c.fill(); c.lineWidth = Math.max(1, r * 0.22); c.strokeStyle = '#8A5A00'; c.lineJoin = 'round'; c.stroke(); }); }); }
    function water(r){ return bmp('w' + r, r * 5, function(c){ c.fillStyle = '#F4FAFF'; c.strokeStyle = 'rgba(31,98,165,.55)'; c.lineWidth = 0.7; [-1, 1].forEach(function(d){ c.beginPath(); c.arc(d * r * 0.78, r * 0.62, r * 0.55, 0, 7); c.fill(); c.stroke(); }); ball(c, 0, 0, r, '#4F9FE0'); }); }
    function arrow(c, x0, y0, x1, y1, th, col, edge){ var a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(L * 0.6, th * 1.1 + 6), w = th / 2 + Math.max(3, th * 0.45); c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath(); c.moveTo(0, -th / 2); c.lineTo(L - hd, -th / 2); c.lineTo(L - hd, -w); c.lineTo(L, 0); c.lineTo(L - hd, w); c.lineTo(L - hd, th / 2); c.lineTo(0, th / 2); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = edge || 2; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
    function leg(){ return !!S.st.leg; }
    function blood(v){ return leg() ? hex('#5C7FD6', '#E2412B', clamp(v, 0, 1)) : hex('#64142F', '#EE2A35', clamp(v, 0, 1)); }
    function top(v){ return leg() ? hex('#8FA9EE', '#F79A78', clamp(v, 0, 1)) : hex('#9DB4BE', '#58B4EE', clamp(v, 0, 1)); }
    function oxygen(r){ return bmp((leg() ? 'h' : 'o') + r, r * 6, function(c){ if(leg()){ var g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.7); g.addColorStop(0, '#FFF6C8'); g.addColorStop(0.4, '#FFC23A'); g.addColorStop(1, 'rgba(255,150,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.7, 0, 7); c.fill(); return; } [-1, 1].forEach(function(d){ ball(c, d * r * 0.62, 0, r, '#FFB81F'); c.lineWidth = Math.max(0.8, r * 0.2); c.strokeStyle = '#8A5A00'; c.beginPath(); c.arc(d * r * 0.62, 0, r, 0, 7); c.stroke(); }); }); }
    function cell(v, r){ var q = Math.round(clamp(v, 0, 1) * 24); return bmp((leg() ? 'l' : 'r') + q + '_' + r, r * 3, function(c){ var col = leg() ? hex(blood(q / 24), '#C2202C', 0.35) : blood(q / 24); c.beginPath(); c.ellipse(0, 0, r * 1.22, r * 0.9, 0, 0, 7); var g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.25); g.addColorStop(0, hex(col, '#FFFFFF', 0.5)); g.addColorStop(0.5, col); g.addColorStop(1, hex(col, '#20030A', 0.4)); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = hex(col, '#1A0308', 0.55); c.stroke(); c.beginPath(); c.ellipse(0, r * 0.02, r * 0.5, r * 0.32, 0, 0, 7); c.fillStyle = hex(col, '#1A0308', 0.28); c.fill(); }); }

    /* the water of a stream with a stony bed, or a winter pond */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, x, y; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      if(leg()){ c.fillStyle = lg(c, 0, 0, 0, H, ['#9FC4DE', '#D6E6EE', '#EFF4F5', '#CFE0EA']); c.fillRect(0, 0, W, H); [[0.5, '#C4D6E0'], [0.42, '#AEC5D2']].forEach(function(q, j){ c.beginPath(); c.moveTo(0, H); for(x = 0; x <= W + 12; x += 12) c.lineTo(x, H * q[0] - Math.sin(x * 0.008 + j * 2) * H * 0.05); c.lineTo(W, H); c.closePath(); c.fillStyle = q[1]; c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1; });
        for(i = 0; i < 60; i++){ c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * rnd(i, 3)) + ')'; c.beginPath(); c.arc(rnd(i, 1) * W, rnd(i, 2) * H * 0.9, 1 + rnd(i, 4) * 2.2, 0, 7); c.fill(); } return v; }
      c.fillStyle = lg(c, 0, 0, 0, H, ['#8FD0E4', '#3E93B8', '#1F6A92', '#174E70']); c.fillRect(0, 0, W, H);
      for(i = 0; i < 9; i++){ x = W * (i / 8 + 0.03 * rnd(i, 1)); var g = c.createLinearGradient(x, 0, x + H * 0.4, H * 0.95); g.addColorStop(0, 'rgba(255,255,235,.22)'); g.addColorStop(1, 'rgba(255,255,235,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 26 + 30 * rnd(i, 2), 0); c.lineTo(x + H * 0.5 + 60, H); c.lineTo(x + H * 0.36, H); c.closePath(); c.fill(); }
      for(i = 0; i < W / 13; i++){ x = i * 13 + rnd(i, 5) * 16; var R = 8 + rnd(i, 6) * 20; y = H - R * 0.25 + rnd(i, 7) * 12; ball(c, x, y, R, ['#7C8578', '#9A8E74', '#66706C', '#A79E88'][i % 4]); } c.fillStyle = 'rgba(16,60,90,.28)'; c.fillRect(0, H - 34, W, 34);
      for(i = 0; i < W / 60; i++){ x = i * 60 + rnd(i, 8) * 40; for(var j = 0; j < 4; j++){ c.strokeStyle = ['#3E7E4C', '#2F6B42', '#5A9A56'][j % 3]; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + j * 5, H); c.quadraticCurveTo(x + j * 5 - 8, H - 26, x + j * 5 + 8 * (j - 1.5), H - 44 - 18 * rnd(i, j)); c.stroke(); } }
      return v;
    }
    /* a trout, nose to the left, its gill cover open */
    function trout(c, x, y, L){
      var t = K.reduced() ? 0 : clock, h = L * 0.27, tail = Math.sin(t * 3.2) * 0.10, br = 0.5 + 0.5 * Math.sin(t * 2.6), i; c.save(); c.translate(x, y + Math.sin(t * 1.3) * 2); c.scale(L / 100, L / 100);
      c.save(); c.translate(38, 0); c.rotate(tail); c.beginPath(); c.moveTo(-4, -4); c.quadraticCurveTo(8, -6, 14, -14); c.quadraticCurveTo(11, 0, 14, 14); c.quadraticCurveTo(8, 6, -4, 4); c.closePath(); c.fillStyle = lg(c, 0, -14, 0, 14, ['#6B7F4A', '#A98A55']); c.fill(); c.strokeStyle = '#45542F'; c.lineWidth = 0.6; c.stroke(); c.restore();
      [[[-4, -12], [6, -21], [15, -11]], [[2, 11], [8, 18], [13, 9]], [[-16, 12], [-10, 19], [-5, 12]]].forEach(function(f){ c.beginPath(); c.moveTo(f[0][0], f[0][1]); c.quadraticCurveTo(f[1][0] - 3, f[1][1], f[1][0] + 3, f[1][1] + (f[1][1] < 0 ? 1 : -1)); c.lineTo(f[2][0], f[2][1]); c.closePath(); c.fillStyle = '#93864F'; c.fill(); c.lineWidth = 0.5; c.strokeStyle = '#4E4A2A'; c.stroke(); });
      function body(){ c.beginPath(); c.moveTo(-46, 1); c.bezierCurveTo(-42, -9, -26, -14, -6, -13.5); c.bezierCurveTo(14, -13, 28, -6, 38, -4); c.lineTo(38, 4); c.bezierCurveTo(26, 8, 10, 13.5, -8, 13.5); c.bezierCurveTo(-28, 13.5, -41, 9, -46, 1); c.closePath(); }
      body(); c.fillStyle = lg(c, 0, -14, 0, 14, ['#4F6438', '#8C9A55', '#E2C49A', '#F6EAD6']); c.fill(); c.save(); body(); c.clip(); c.fillStyle = 'rgba(214,92,110,.42)'; c.fillRect(-20, -3, 60, 6); for(i = 0; i < 42; i++){ var a = -16 + rnd(i, 1) * 52, b = -12 + rnd(i, 2) * 12; c.fillStyle = 'rgba(40,40,22,.75)'; c.beginPath(); c.arc(a, b, 0.6 + rnd(i, 3) * 0.6, 0, 7); c.fill(); } c.restore(); c.lineWidth = 0.7; c.strokeStyle = '#3B4A2A'; body(); c.stroke();
      // the gill under its open cover
      c.beginPath(); c.ellipse(-20, 0.5, 4.6 + br * 1.4, 10, 0.1, 0, 7); c.fillStyle = '#8E1226'; c.fill(); c.strokeStyle = '#F0687A'; c.lineWidth = 0.7; for(i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(-23 + Math.abs(i) * 0.4, i * 2 + 0.5); c.lineTo(-16.5 + br - Math.abs(i) * 0.4, i * 2.1 + 0.5); c.stroke(); } c.beginPath(); c.moveTo(-34, -9); c.quadraticCurveTo(-20 - br * 0.6, -13, -20.5 - br * 1.4, 0); c.quadraticCurveTo(-21, 12, -33, 9); c.quadraticCurveTo(-28, 0, -34, -9); c.closePath(); c.fillStyle = lg(c, 0, -12, 0, 12, ['#6B7D43', '#B5A265', '#F0DFC0']); c.fill(); c.lineWidth = 0.6; c.strokeStyle = '#3B4A2A'; c.stroke();
      ball(c, -36.5, -4, 2.5, '#E7C24C'); c.fillStyle = '#10130C'; c.beginPath(); c.arc(-36.5, -4, 1.4, 0, 7); c.fill(); c.strokeStyle = '#3B4A2A'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-46, 1.4); c.quadraticCurveTo(-41, 3 + br, -37.5, 3.4); c.stroke(); c.restore();
      for(i = 0; i < 5; i++){ var u = ((t * 0.5 + i / 5) % 1), px = u < 0.5 ? mix(x - L * 0.72, x - L * 0.45, u * 2) : mix(x - L * 0.19, x + L * 0.12, u * 2 - 1), py = u < 0.5 ? y + 2 : y + L * mix(0.06, 0.26, u * 2 - 1); put(c, oxygen(G.nar ? 1.7 : 2.4), px, py, i, u < 0.5 ? clamp(u * 8, 0, 1) * clamp((0.5 - u) * 10, 0, 1) : 0.45 * clamp((1 - u) * 6, 0, 1) * clamp((u - 0.5) * 10, 0, 1)); }
    }
    function duck(c, x, y, L){ // a mallard on the ice, facing left
      var t = K.reduced() ? 0 : clock, k = L / 100, i; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(4, 40, 48, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#9DB9C9'; c.lineWidth = 0.8; c.stroke();
      [[-4, 0], [10, 1]].forEach(function(q){ c.strokeStyle = '#D9722A'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(q[0], 18); c.lineTo(q[0] - 1, 37); c.stroke(); c.beginPath(); c.moveTo(q[0], 35.5); c.lineTo(q[0] - 10, 40); c.lineTo(q[0] + 3, 40.5); c.closePath(); c.fillStyle = '#E8843A'; c.fill(); });
      c.beginPath(); c.moveTo(-26, 0); c.bezierCurveTo(-26, 20, 0, 25, 20, 18); c.bezierCurveTo(34, 13, 42, 4, 47, -5); c.bezierCurveTo(34, -4, 28, -12, 6, -13); c.bezierCurveTo(-10, -14, -26, -12, -26, 0); c.closePath(); c.fillStyle = lg(c, 0, -14, 0, 24, ['#B9AE9E', '#D8D2C7', '#F0ECE4']); c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#6E655A'; c.stroke(); c.beginPath(); c.ellipse(10, 1, 21, 9, 0.12, 0, 7); c.fillStyle = '#9C8F7E'; c.fill(); c.fillStyle = '#2E62B4'; c.beginPath(); c.ellipse(22, 5, 7, 3, 0.2, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.ellipse(-24, 2, 9, 11, 0.3, 0, 7); c.fillStyle = '#7A4B31'; c.fill(); var nod = Math.sin(t * 0.9) * 0.03; c.save(); c.translate(-26, -6); c.rotate(nod); c.beginPath(); c.moveTo(-6, 4); c.bezierCurveTo(-8, -8, -8, -14, -8, -18); c.bezierCurveTo(-8, -28, 8, -29, 8, -18); c.bezierCurveTo(8, -10, 6, -4, 8, 4); c.closePath(); c.fillStyle = lg(c, -8, 0, 8, 0, ['#0F5B3E', '#2C9A68', '#0D4A34']); c.fill(); c.fillStyle = '#fff'; c.fillRect(-7, 1.5, 14.6, 2.6); c.beginPath(); c.moveTo(-7.5, -20); c.quadraticCurveTo(-18, -18, -20, -14.5); c.quadraticCurveTo(-14, -13, -7.5, -15); c.closePath(); c.fillStyle = '#E8B83A'; c.fill(); ball(c, -2.6, -20.5, 1.5, '#1A1712'); c.restore(); c.restore();
    }
    function lensOf(c, L, fx, fy){ // the magnifier over the gill (or the leg), and its cone to the plate
      var g = G, a = Math.atan2(L.y - fy, L.x - fx), d = Math.hypot(L.x - fx, L.y - fy), b = Math.asin(clamp(L.r / d, 0, 0.99)), k = Math.sqrt(Math.max(0, d * d - L.r * L.r)), i, r = L.r; c.save(); c.fillStyle = 'rgba(255,252,241,.40)'; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a - b) * k, fy + Math.sin(a - b) * k); c.lineTo(fx + Math.cos(a + b) * k, fy + Math.sin(a + b) * k); c.closePath(); c.fill();
      if(!g.nar){ c.beginPath(); c.moveTo(L.x + r * 0.45, L.y - 6); c.lineTo(g.x0 - 22, g.yw); c.lineTo(g.x0 - 22, g.yw + g.hw + g.wall + g.hb); c.lineTo(L.x + r * 0.45, L.y + 6); c.closePath(); c.fill(); } else { c.beginPath(); c.moveTo(L.x, L.y + r * 0.4); c.lineTo(g.x0 - 14, g.yw - 4); c.lineTo(g.x1 + 14, g.yw - 4); c.closePath(); c.fill(); }
      c.shadowColor = 'rgba(8,16,24,.5)'; c.shadowBlur = 14 * dpr; c.shadowOffsetY = 4 * dpr; c.beginPath(); c.arc(L.x, L.y, r + 4, 0, 7); c.fillStyle = PAPER; c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.arc(L.x, L.y, r, 0, 7); c.clip(); c.translate(L.x, L.y);
      if(leg()){ c.fillStyle = '#F0B07E'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#E8843A'; c.fillRect(-r * 0.62, -r, r * 1.24, 2 * r); [[-0.22, '#E2412B', '#E9A091'], [0.22, '#5C7FD6', '#E2643B']].forEach(function(q, j){ c.fillStyle = lg(c, 0, -r, 0, r, j ? [q[2], q[1]] : [q[1], q[2]]); c.fillRect((q[0] - 0.14) * r, -r, r * 0.28, 2 * r); c.strokeStyle = 'rgba(70,20,20,.6)'; c.lineWidth = 1.4; c.strokeRect((q[0] - 0.14) * r, -r - 2, r * 0.28, 2 * r + 4); }); c.lineWidth = 2.4; c.strokeStyle = INK; c.strokeRect(-r * 0.46, -r * 0.18, r * 0.92, r * 0.36); }
      else { c.fillStyle = '#7CC0DE'; c.fillRect(-r, -r, 2 * r, 2 * r); [-0.44, 0.44].forEach(function(u){ c.fillStyle = lg(c, u * r - r * 0.12, 0, u * r + r * 0.12, 0, ['#B5283C', '#F08A92', '#A31E32']); c.fillRect((u - 0.10) * r, -r, r * 0.2, 2 * r); for(i = -6; i <= 6; i++) [-1, 1].forEach(function(d){ c.beginPath(); c.ellipse(u * r + d * r * 0.22, i * r * 0.155, r * 0.15, r * 0.045, 0, 0, 7); c.fillStyle = '#E2485A'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#7C1326'; c.stroke(); }); }); c.lineWidth = 2.4; c.strokeStyle = INK; c.strokeRect(-r * 0.44 + r * 0.06, -r * 0.09, r * 0.34, r * 0.18); }
      c.restore(); c.beginPath(); c.arc(L.x, L.y, r + 1, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(40,52,60,.55)'; c.stroke();
    }

    /* fullness 0 to 1 between the two arriving streams, as the percent (0 to 1) or the °C that a question gives them */
    function real(v){ var p = S.st.pic, hi = p && p.w0 != null ? p.w0 : leg() ? X.BODY : 100, lo = p && p.b0 != null ? p.b0 : leg() ? X.FOOT : 0; return lo + (hi - lo) * v; }
    function axis(v){ return real(v) / (leg() ? 43 : 106); }
    function vat(a, u){ var f = clamp(u, 0, 1) * (NP - 1), i = Math.min(NP - 2, Math.floor(f)); return mix(a[i], a[i + 1], f - i); }
    /* the plate: water above, a wall one cell thin, blood below. u 0 to 1 along the plate, which may be shorter than the stage */
    function plate(c){
      var g = G, x0 = g.x0, full = g.x1 - g.x0, w = full * V.len / 100, x1 = x0 + w, X0 = 0, X1 = g.W, y0 = g.yw, y1 = y0 + g.hw, y2 = y1 + g.wall, y3 = y2 + g.hb, i, u, x, y, op = open(), t = K.reduced() ? 1.1 : clock, r = g.nar ? 3 : 4.6, msk = !op;
      function wv(u){ return msk ? 0.62 : vat(V.w, u); } function bv(u){ return msk ? 0.45 : vat(V.b, u); } function wc(u){ return leg() || msk ? wv(u) : real(wv(u)) / 100; } function bc(u){ return leg() || msk ? bv(u) : real(bv(u)) / 100; } var lft = g.nar ? 0 : x0 - 34;
      // the water, running on past both ends
      c.save(); round(c, lft, y0, (g.nar ? g.W : g.x1 + 40) - lft, g.hw, g.nar ? 0 : 12); c.clip(); for(i = 0; i < 60; i++){ u = i / 59; x = mix(x0, x1, u); c.fillStyle = top(wc(u)); c.fillRect(i ? x : lft, y0, i === 59 ? g.W : w / 59 + 1.5 + (i ? 0 : x0 - lft), g.hw); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineCap = 'round'; for(i = 0; i < 15; i++){ var sp = (X1 - lft + 90), q = ((rnd(i, 1) * sp + ow * (0.8 + 0.4 * rnd(i, 2))) % sp) + lft - 60; y = y0 + 8 + rnd(i, 3) * (g.hw - 16); c.lineWidth = 1 + rnd(i, 4) * 1.6; c.beginPath(); c.moveTo(q, y); c.quadraticCurveTo(q + 18, y + Math.sin(t + i) * 4, q + 34 + 14 * V.r, y); c.stroke(); }
      if(!msk && !(S.st.pic && S.st.pic.plain)){ var NW = Math.round(full * g.hw / (g.nar ? 330 : 560)); for(i = 0; i < NW; i++){ sp = X1 - lft + 30; q = ((rnd(i, 11) * sp + ow * (0.9 + 0.2 * rnd(i, 12))) % sp) + lft - 15; u = (q - x0) / w; var a = clamp((wc(u) - (0.03 + 0.95 * rnd(i, 13))) * 9, 0, 1); if(a > 0.02) put(c, oxygen(r), q, y0 + 9 + rnd(i, 14) * (g.hw - 18) + Math.sin(t * 1.6 + i) * 2, t * 0.4 + i, a); } } c.restore();
      // the next plate above, and this one's wall
      c.fillStyle = leg() ? '#F0B493' : '#EFA6A2'; c.fillRect(lft, y0 - 7, (g.nar ? g.W : g.x1 + 40) - lft, 8); c.strokeStyle = '#A8505A'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(lft, y0 + 1); c.lineTo(g.nar ? g.W : g.x1 + 40, y0 + 1); c.stroke();
      // the blood vessel: down to the plate at one end, away at the other
      var pw = g.nar ? 26 : 34, dn = g.nar ? 44 : 50, bend = function(s, x, col){ c.fillStyle = col; c.beginPath(); if(s < 0){ c.moveTo(x + 1, y2); c.lineTo(x - 2, y2); c.quadraticCurveTo(x - pw, y2, x - pw, y3); c.lineTo(x - pw, y3 + dn); c.lineTo(x - pw + g.hb * 0.55, y3 + dn); c.quadraticCurveTo(x - pw + g.hb * 0.5, y3, x + 1, y3); } else { c.moveTo(x - 1, y2); c.lineTo(x + 2, y2); c.quadraticCurveTo(x + pw, y2, x + pw, y3); c.lineTo(x + pw, y3 + dn); c.lineTo(x + pw - g.hb * 0.55, y3 + dn); c.quadraticCurveTo(x + pw - g.hb * 0.5, y3, x - 1, y3); } c.closePath(); c.fill(); };
      c.save(); c.shadowColor = 'rgba(8,16,24,.35)'; c.shadowBlur = 10 * dpr; c.shadowOffsetY = 3 * dpr; round(c, x0 - 4, y1, w + 8, y3 - y1, 8); c.fillStyle = '#F6C7BE'; c.fill(); c.restore(); bend(-1, x0, hex(blood(bc(0)), '#F3A9A0', 0.42)); bend(1, x1, hex(blood(bc(1)), '#F3A9A0', 0.42));
      c.save(); c.beginPath(); c.rect(x0, y2, w, g.hb); c.clip(); for(i = 0; i < 60; i++){ u = i / 59; c.fillStyle = hex(blood(bc(u)), '#F3A9A0', 0.42); c.fillRect(mix(x0, x1, u) - 1, y2, w / 59 + 2, g.hb); } c.restore();
      // red cells
      var cr = g.nar ? 8.5 : clamp(g.hb * 0.165, 9, 14), nl = 3, gap = cr * 3.1, nc = Math.ceil((w + 2 * pw) / gap) + 1, span = nc * gap; c.save(); c.beginPath(); c.rect(x0 - pw, y2, w + 2 * pw, g.hb + dn); c.clip(); for(var l = 0; l < nl; l++) for(i = 0; i < nc; i++){ q = (((i + (l % 2) * 0.5 + 0.22 * rnd(i, l + 40)) * gap + ob * (1 - 0.06 * Math.abs(l - 1))) % span + span) % span + x0 - pw - gap / 2; u = (q - x0) / w; y = y2 + g.hb * (0.2 + 0.3 * l) + Math.sin(t * 1.5 + i + l) * 1.4; if(u < 0) y += clamp(-u * w / pw, 0, 1) * g.hb * 0.7; if(u > 1) y += clamp((u - 1) * w / pw, 0, 1) * g.hb * 0.7; put(c, cell(bc(u), cr), q, y, Math.sin(i + t * 0.6) * 0.3, clamp((q - x0 + pw) / 14, 0, 1) * clamp((x1 + pw - q) / 14, 0, 1)); } c.restore();
      // the wall: flat cells with their nuclei
      c.fillStyle = lg(c, 0, y1, 0, y2, ['#FBE0D6', '#F2B9AE']); round(c, x0 - 3, y1, w + 6, g.wall, 5); c.fill(); c.strokeStyle = '#B45C62'; c.lineWidth = 1.4; c.stroke(); var nn = Math.max(2, Math.round(w / (g.nar ? 58 : 92))); for(i = 0; i < nn; i++){ x = x0 + w * (i + 0.5) / nn; c.fillStyle = '#9A5AA8'; c.beginPath(); c.ellipse(x, y1 + g.wall / 2, g.wall * 0.55, g.wall * 0.26, 0, 0, 7); c.fill(); if(i){ c.strokeStyle = 'rgba(180,92,98,.7)'; c.beginPath(); c.moveTo(x0 + w * i / nn, y1); c.lineTo(x0 + w * i / nn, y2); c.stroke(); } }
      // what crosses: an arrow as strong as the difference at that spot, and molecules
      if(!msk && !(S.st.pic && S.st.pic.plain)){ var ns = Math.max(2, Math.round(w / (g.nar ? 44 : 74))); for(i = 0; i < ns; i++){ u = (i + 0.5) / ns; var d = clamp(wv(u) - bv(u), 0, 1), xx = x0 + w * u, ya = y1 - 12, yb = y2 + 4 + (g.nar ? 14 : 24) * (0.35 + 0.65 * d); if(d > 0.035) { c.globalAlpha = 0.92; arrow(c, xx, ya - (g.nar ? 4 : 10) * d, xx, yb, (g.nar ? 3 : 4) + d * (g.nar ? 11 : 17), leg() ? '#F08A1C' : '#E39A00', 1.5); c.globalAlpha = 1; }
          var m = Math.ceil(d * 4); for(var j = 0; j < m; j++){ var f = (t * (0.5 + 0.3 * d) + j / m + rnd(i, 51)) % 1; put(c, oxygen(r), xx + (g.nar ? 13 : 24) * (j % 2 ? 1 : -1) + 5 * Math.sin(i + j * 2), mix(y1 - g.hw * 0.34, y2 + g.hb * 0.34, ease(f)), f * 2, clamp(f * 6, 0, 1) * clamp((1 - f) * 6, 0, 1) * clamp(d * 9, 0, 1)); } }
        // where the difference is used up
        var z = stopAt(); if(z != null && z < 0.86){ c.save(); c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.moveTo(x0 + w * z, y0 + 4); c.lineTo(x0 + w * z, y3 - 2); c.stroke(); c.restore(); if(!leg() || !g.nar) pill(c, 'no difference left', x0 + w * (z + 1) / 2, y1 - (g.nar ? 15 : 22), '#4A5B66', 'center', g.nar ? 11.5 : 14); } }
      // which way each stream runs
      var ax = g.nar ? 40 : 66, ab = (S.st.pic && S.st.pic.mask && !op), px = g.nar ? 12 : 15; var lx = x0 + (g.nar ? 4 : 10), ly = y0 + (g.nar ? 14 : 20); var tw = pill(c, leg() ? 'warm blood, down' : 'water', lx, ly, leg() ? '#B0391F' : WAT, 'left', px); arrow(c, lx + tw + 6, ly, lx + tw + 6 + ax * 0.7, ly, g.nar ? 6 : 9, leg() ? '#B0391F' : WAT); var by = y3 - (g.nar ? 13 : 17); tw = pill(c, leg() ? 'blood from the foot' : 'blood', lx, by, leg() ? '#3E5FB8' : BLO, 'left', px); if(ab) pill(c, 'which way?', lx + tw + 6, by, GO, 'left', px); else { var L = ax * 0.7 * clamp(Math.abs(V.dir), 0.25, 1), m0 = lx + tw + 6 + ax * 0.35; arrow(c, m0 - Math.sign(V.dir) * L / 2, by, m0 + Math.sign(V.dir) * L / 2, by, g.nar ? 6 : 9, leg() ? '#3E5FB8' : BLO); }
    }
    /* where the difference falls under 3 of 100 for good: only when both run the same way */
    function stopAt(){ if(V.dir < 0.9) return null; for(var i = 0; i < NP; i++) if(V.w[i] - V.b[i] < 0.03) return i / (NP - 1); return null; }

    /* the two values along the plate */
    function chart(c){
      var g = G, q = g.ch, p = S.st.pic, n = g.nar, w = q.w * V.len / 100, i, px = n ? 11.5 : 13.5, op = open(), pts = p && p.pts; if(n) w = (g.x1 - g.x0) * V.len / 100; var x = n ? g.x0 : q.x, fw = n ? g.x1 - g.x0 : q.w; if(p && !pts && !op && !p.plain) { c.fillStyle = 'rgba(255,252,241,.94)'; round(c, x - 14, q.y - 20, fw + 28, q.h + 40, 12); c.fill(); text(c, 'The curves show after Check', x + fw / 2, q.y + q.h / 2, n ? 13.5 : 17, INK, 'center', 800); return; } 
      if(p && p.plain){ card(c, x - 14, q.y - 6, fw + 28, Math.min(q.h + 20, 150), 10, PAPER); var bh = Math.min(52, q.h * 0.34), by = q.y + 34, z = p.plain, f = op ? (z[0] - z[1]) / z[0] : 0; text(c, 'Oxygen in the water, ' + z[0] + ' units', x, q.y + 14, n ? 13 : 16, INK, 'left', 900); round(c, x, by, fw, bh, 8); c.fillStyle = '#58B4EE'; c.fill(); if(f){ c.save(); c.clip(); c.fillStyle = '#F2B228'; c.fillRect(x + fw * (1 - f), by, fw * f, bh); c.restore(); } round(c, x, by, fw, bh, 8); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); if(f){ text(c, 'left ' + z[1], x + 10, by + bh + 16, n ? 12.5 : 15, WAT, 'left', 900); text(c, 'taken ' + Math.round((z[0] - z[1]) * 10) / 10, x + fw - 10, by + bh + 16, n ? 12.5 : 15, OXY, 'right', 900); } else text(c, 'How much of it did the fish take?', x + 10, by + bh + 16, n ? 12.5 : 15, INK, 'left', 800); return; }
      card(c, x - (n ? 24 : 36), q.y - (n ? 20 : 26), fw + (n ? 40 : 62), q.h + (n ? 34 : 50), 10, PAPER); function Y(v){ return q.y + q.h * (1 - v); } text(c, leg() ? 'How warm, along the leg' : 'How full of oxygen, along the plate', x - (n ? 14 : 24), q.y - (n ? 9 : 11), n ? 12 : 14.5, INK, 'left', 900);
      (leg() ? [0, 20, 40] : [0, 50, 100]).forEach(function(k){ var ky = Y(k / (leg() ? 43 : 106)); c.strokeStyle = k ? 'rgba(60,90,110,.18)' : 'rgba(40,60,75,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, ky); c.lineTo(x + fw, ky); c.stroke(); text(c, k + '', x - 4, ky, px * 0.9, '#4A5B66', 'right', 700); });
      function val(a, i){ return axis(a[i]); } function P(a, f){ for(i = 0; i < NP; i++) c[i || !f ? 'lineTo' : 'moveTo'](x + w * i / (NP - 1), Y(val(a, i))); }
      if(op){ c.beginPath(); P(V.w, true); for(i = NP - 1; i >= 0; i--) c.lineTo(x + w * i / (NP - 1), Y(val(V.b, i))); c.closePath(); c.fillStyle = 'rgba(242,178,40,.42)'; c.fill(); [[V.w, leg() ? '#B0391F' : WAT], [V.b, leg() ? '#3E5FB8' : BLO]].forEach(function(z){ c.beginPath(); P(z[0], true); c.strokeStyle = z[1]; c.lineWidth = n ? 3 : 4; c.lineJoin = 'round'; c.stroke(); }); var e = Math.floor(NP / 2), gp = V.w[e] - V.b[e]; if(!pts && gp > 0.12 && w > 150 && (axis(V.w[e]) - axis(V.b[e])) * q.h > px + 5) text(c, 'difference', x + w / 2, (Y(val(V.w, e)) + Y(val(V.b, e))) / 2, px, '#6B4400', 'center', 900); }
      if(pts) [['w', WAT], ['b', BLO]].forEach(function(z){ for(i = 0; i < 5; i++){ var v = pts[z[0]][i], X1 = x + fw * i / 4, y = Y(v / 106); ball(c, X1, y, n ? 4.5 : 6, z[1]); if(!op || !n) text(c, v + '', X1 + (i === 4 ? -10 : i ? 0 : 10), y + (i ? z[0] === 'w' ? -1 : 1 : 0) * (n ? 11 : 15), px, z[1], i === 4 ? 'right' : i ? 'center' : 'left', 900); } });
      if(!pts || op) { var lx = x + w; if(w < fw - 70){ text(c, leg() ? 'warm' : 'water', lx + 8, Y(val(V.w, NP - 1)) - 4, px, leg() ? '#B0391F' : WAT, 'left', 900); text(c, leg() ? 'cold' : 'blood', lx + 8, Y(val(V.b, NP - 1)) + (V.w[NP - 1] - V.b[NP - 1] < 0.2 ? 12 : 0), px, leg() ? '#3E5FB8' : BLO, 'left', 900); } }
    }
    /* what each stream brings and takes away */
    function ends(c){
      var g = G, p = S.st.pic, d = S.q && S.q.done, px = g.nar ? 12 : 16, w = (g.x1 - g.x0) * V.len / 100, y0 = g.yw - (g.nar ? 13 : 16), y3 = g.yw + g.hw + g.wall + g.hb + (g.nar ? 16 : 18), opp = V.dir < 0, ab = p && p.mask && !open(); if(ab || p && p.mask) return;
      function f(v){ return leg() ? Math.round(X.FOOT + (X.BODY - X.FOOT) * v) + ' °C' : Math.round(v * 100) + '%'; } var e = NP - 1, a = p ? {} : { wi: f(V.w[0]), wo: f(V.w[e]), bi: f(opp ? V.b[e] : V.b[0]), bo: f(opp ? V.b[0] : V.b[e]) }; if(p){ ['wi', 'wo', 'bi', 'bo'].forEach(function(k){ var v = d && p.full[k] != null ? p.full[k] : p.tags[k]; if(v != null) a[k] = v; }); }
      var wc = leg() ? '#B0391F' : WAT, bc = leg() ? '#3E5FB8' : BLO, L = g.nar ? 4 : g.x0 - 34, R = g.nar ? Math.min(g.W - 4, g.x0 + w + 26) : g.x0 + w + 40; if(g.nar && w < 220) R = g.W - 4; if(a.wi != null) pill(c, 'in ' + a.wi, L, y0, wc, 'left', px); if(a.wo != null) pill(c, 'out ' + a.wo, R, y0, wc, 'right', px); var bl = opp ? 'bo' : 'bi', br = opp ? 'bi' : 'bo', nm = function(k){ return (k === 'bi' ? 'in ' : 'out ') + a[k]; };
      if(a[bl] != null) pill(c, nm(bl), g.x0 + (g.nar ? -26 : -40), y3 + (g.nar ? 4 : 8), bc, 'left', bl === 'bo' ? px * 1.18 : px); if(a[br] != null) pill(c, nm(br), R, y3 + (g.nar ? 4 : 8), bc, 'right', br === 'bo' ? px * 1.18 : px);
      if(leg() && !g.nar){ pill(c, 'body', 16 + g.x0 - 50, y0 - 30, INK, 'left', 14); pill(c, 'foot', R, y0 - 30, INK, 'right', 14); }
    }
    function paint(){
      if(!G || !V.w.length) return; var c = cx, g = G, f = g.fish; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(!leg()){ var i, t = K.reduced() ? 0 : clock; for(i = 0; i < 12; i++){ var x = rnd(i, 91) * g.W, y = g.H - ((rnd(i, 92) * g.H + t * (10 + 14 * rnd(i, 93))) % g.H); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x + Math.sin(t + i) * 4, y, 1.6 + 3 * rnd(i, 94), 0, 7); c.stroke(); } }
      var fx, fy; if(leg()){ duck(c, f.x, f.y - f.L * 0.05, f.L * (g.nar ? 0.72 : 0.92)); fx = f.x - 4 * f.L * 0.0092; fy = f.y + f.L * 0.2; } else { trout(c, f.x, f.y, f.L); fx = f.x - f.L * 0.18; fy = f.y; }
      lensOf(c, g.lens, fx, fy); plate(c); chart(c); ends(c);
    }

    /* ---- words, from what is drawn */
    function words(){
      var st = S.st, p = st.pic, e = NP - 1, opp = V.dir < 0, set = V.w.every(function(v, i){ var q = aim(i); return Math.abs(v - q.w) < 0.004 && Math.abs(V.b[i] - q.b) < 0.004; }) && Math.abs(V.dir) === 1, z = { blood: opp ? V.b[0] : V.b[e], water: V.w[e], stop: stopAt() }, key = [set, Math.round(z.blood * 100), Math.round(z.water * 100), z.stop, st.opp, st.r, st.len, st.leg, S.q && S.q.done].join(); if(key === said) return; said = key;
      if(p){ var a = p.tags, L = []; [['wi', leg() ? 'warm blood in' : 'water in'], ['wo', leg() ? 'warm blood out' : 'water out'], ['bi', leg() ? 'cold blood in' : 'blood in'], ['bo', leg() ? 'cold blood out' : 'blood out']].forEach(function(k){ var v = S.q.done && p.full[k[0]] != null ? p.full[k[0]] : a[k[0]]; if(v != null) L.push(k[1] + ' ' + (v === '?' ? 'asked for' : v)); }); cv.setAttribute('aria-label', (leg() ? 'Two blood vessels side by side in a bird’s leg. ' : 'One thin plate of a gill, water over it and blood in it. ') + (p.mask && !S.q.done ? 'The direction of the blood is asked for.' : 'They run ' + (goal().opp ? 'opposite ways. ' : 'the same way. ')) + L.join(', ') + '.'); return; }
      cv.setAttribute('aria-label', (leg() ? 'Two blood vessels side by side in a duck’s leg' : 'One thin plate of a trout’s gill, water over it and blood in it') + ', running ' + (st.opp ? 'opposite ways' : 'the same way') + '. ' + (leg() ? 'Heat' : 'Oxygen') + ' crosses where there is a difference.');
      if(!S.q){ if(set){ cause.say(X.line(st, z)); say(cause.text()); } else cause.say(st.did === 'r' || st.did === 'len' ? (st.did === 'r' ? 'The new water is on its way along the plate. ' : 'The plate has a new length. ') + 'Watch the [[o2|difference]].' : st.leg ? 'Watch the heat: where are the two streams far apart?' : st.opp ? 'Watch the [[o2|difference]]: blood now runs [[way|against the water]].' : 'Watch the [[o2|difference]]: blood now runs [[way|with the water]].'); }
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-gf-turn', text: 'Tap to turn the blood', side: 'below', at: function(){ if(!G) return [0, 0]; return [G.turn[0] - (turn.offsetWidth || 200) / 2, G.turn[1] + 24]; } });
    var tour = K.tour({ key: 'gbi-gf', label: 'Show me how', steps: [
      { id: 'turn', text: 'Turn the blood around. Watch the gold arrows: where does oxygen still cross?', target: function(){ return turn; } },
      { id: 'r', text: 'Speed up the water. The blood fills more, but how much oxygen does the water keep?', target: function(){ return kR.el.querySelector('.tk2-knob'); } },
      { id: 'preset-leg', text: 'The same trick saves heat in a duck’s leg.', target: function(){ return pre.querySelector('[data-id="leg"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q) preset('same'); tour.start(true); }
    var ref = el('div', 'gf-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">The words</h3><p><b>Countercurrent exchange:</b> two streams run opposite ways past one thin wall. Oxygen, or heat, crosses by itself wherever there is a difference. Nothing is pumped across.</p><p><b>Lamella:</b> one of the thin plates on the threads of a gill. Blood runs inside, water runs between two plates.</p>' +
        '<h3 class="ls-title-l">With equal streams</h3>' + T.dataTable(['Plate', 'Same way', 'Opposite ways'], [['20%', '40%', '44%'], ['50%', '49%', '67%'], ['100%', '50%', '80%']], 'How full the blood leaves') +
        '<p>The same way, the blood can never get past the halfway point. Opposite ways, a longer plate always brings it closer to 100%.</p>' +
        '<h3 class="ls-title-l">A real trout</h3><p>At rest a trout moves far more water than its blood needs. The blood can carry only 0.2 to 0.3 of what the water brings. It leaves nearly full, but the water gives up only about a third of its oxygen (Hughes and Shelton, 1967). “Trout at rest” is set like that. Slower water is used better: that is why a fish does not simply pump more.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>“Full” compares each stream with fresh water on one side and arriving blood on the other. Real blood holds oxygen on hemoglobin, so it does not fill in a straight line. How much a full plate lets through is a set number, chosen for a clear picture. The plate is drawn far too long for its height.</p><p>In the leg, 40 °C and 5 °C are set values. Real birds also change how much blood they send to the foot.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });
    var TESTS = { S: S, G: function(){ return G; }, V: V, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, set: function(o, r, l){ S.st.opp = o; S.st.r = r; S.st.len = l; S.st.id = null; changed(); }, solve: function(w){ setWay({ way: w }); changed(); } }; // read by the checks, never by the page
    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'gf-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|mL|MPa|mm|m\/h|m|hours?|days?|weeks?|chromosomes|sets?)\b)/g, '$1\u00A0'); }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'gf-form'), msg = el('div', 'gf-msg'), sol = el('ol', 'gf-sol'), act = el('div', 'gf-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'gf-num', '<span class="gf-lab">Your answer</span><span class="gf-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'gf-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'gf-op', '<input type="radio" name="gf-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri gf-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(set) return setVal(); if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.options || set ? '' : (Math.abs(p.key - Math.round(p.key)) < 0.0005 ? String(Math.round(p.key)) : M.fixed(p.key, Math.abs(p.key) < 0.5 && p.dec ? p.dec : 2).replace(/0+$/, '')).replace('-', '−');
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown) setWay(p); Z.n++; if(q.first && !shown) Z.right++;
        var ans = set ? (shown ? p.solution[0].replace(/^One way: /, '').replace(/\.$/, '') : SETOK) : inp ? kv + (p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'gf-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event(COURSE + '-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); fade(); run(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){} Z.cur = null;
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(EX); cue.show(); }
      refHtml(); if(user) T.event(COURSE + '-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'gf-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__gf = TESTS;
  });
})();
