/* Life Cycle Lab (generalbiology/tools/life-cycle-lab.html): docs/tools-v2-life-cycle-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: in a plant meiosis makes spores and mitosis makes egg and sperm, and two bodies take turns. A forest scene with the
   body of this stop, a magnifier on the place where it happens, and one cell with its chromosomes. The student chooses what the cell
   does next: mitosis, meiosis or fertilization. The choice always runs. A right one grows the next body; a wrong one shows the cells
   it would give, and steps back.

   st = { sp, k (stop), run: { op, t, res, hold } | null, u (growth into the next stop, 0 to 1), seen {} (steps done) }. Words come
   from GbiMath.lifeCycleLab.before(), during() and apply().say; the result is said only when the cells (or the next body) are there.
   Drawn leaves and roots: gbi-plant.js; the wolf: assets/course/animals. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.lifeCycleLab, A = window.GbiPlant;
  if(!T || !X || !A) return;
  var SLUG = 'life-cycle-lab', COURSE = 'generalbiology', SETOK = 'your steps lead there', esc = T.esc, PI = Math.PI, rnd = A.rnd, hex = A.hex, ease = A.ease;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  // one color per idea: gold one set, green two sets, violet three sets; blue and coral the two parents' chromosomes
  var INK = '#1B2A33', ONE = '#8A5A00', TWO = '#1F6B2A', THREE = '#6A2FA0', PAPER = '#FFFCF1', CELL = { 1: ['#FFF3CF', '#F2C044', '#9A6500'], 2: ['#E4F5DC', '#8CCB7C', '#2F7A34'], 3: ['#EFE3FA', '#B98CE0', '#6A2FA0'], 4: ['#F3D9D9', '#D98C8C', '#8E2F2F'] };
  var WOLF = new Image(); WOLF.src = '../../assets/course/animals/wolf.webp';

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(sp, k){ return { sp: sp, k: k || X.SPECIES[sp].start, run: null, u: 0, seen: {}, line: '' }; }
    var EX = fresh('moss'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = {}, auto = 0;

    /* ---- the stage */
    var stage = el('div', 'lc-stage'), head = K.head({ purpose: 'See how plants take turns between two bodies', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'lc-row'), pre = el('div', 'lc-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Lives to look at');
    X.ORDER.forEach(function(id){ var b = el('button', 'lc-p', X.SPECIES[id].name); b.type = 'button'; b.dataset.id = id; b.addEventListener('click', function(){ preset(id); }); pre.appendChild(b); });
    var watch = el('button', 'lc-p lc-watch', ''); watch.type = 'button'; watch.addEventListener('click', function(){ first(); if(auto) stopAuto(); else { auto = X.stops(S.st.sp).length; if(S.st.run) cancelRun(); choose(X.right(S.st.sp, S.st.k), true); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'watch' }); } sync(); }); row.appendChild(pre); row.appendChild(watch);
    var scene = el('div', 'lc-scene', '<svg class="lc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="lc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'lc-below'); below.hidden = true;
    // the three choices, and the round of stops under the picture
    var ops = el('div', 'lc-choices'); ops.setAttribute('role', 'group'); ops.setAttribute('aria-label', 'What this cell does next'); var OB = {};
    X.OPS.forEach(function(op){ var b = el('button', 'lc-div is-' + op, '<span>' + cap(op) + '</span>'); b.type = 'button'; b.dataset.op = op; b.addEventListener('click', function(){ first(); stopAuto(); choose(op); }); OB[op] = b; ops.appendChild(b); }); scene.appendChild(ops);
    var ring = el('div', 'lc-ring'); scene.appendChild(ring);
    var cause = K.cause({ label: 'What the cells do' }), why = el('div', 'lc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }
    function first(){ cue.hide(true); }
    function stopAuto(){ auto = 0; syncWatch(); }
    function syncWatch(){ watch.setAttribute('aria-label', auto ? 'Stop' : 'Watch one round'); watch.innerHTML = K.icon(auto ? 'pause' : 'play') + '<span>' + (auto ? 'Stop' : 'Watch one round') + '</span>'; }
    function isPath(){ return !!(S.q && S.q.p.type === 'set'); }
    function done(){ return !!(S.q && S.q.done); }
    function sync(){
      var st = S.st; [].forEach.call(pre.children, function(b){ var on = EX.sp === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); syncWatch();
      ops.hidden = !!st.pic || done(); ringHtml();
    }
    function ringHtml(){
      var st = S.st, a = X.stops(st.sp), S0 = X.SPECIES[st.sp], html = '';
      if(st.pic && !done()){ ring.hidden = true; return; } ring.hidden = false; ring.innerHTML = '';
      if(isPath() && !done()){ var box = el('div', 'lc-seq'); box.appendChild(el('span', 'lc-seq-t', st.seq.length ? 'Your steps' : 'Your steps show here')); st.seq.forEach(function(op, i){ box.appendChild(el('span', 'lc-chip is-' + op, (i + 1) + '. ' + op)); }); if(st.seq.length){ var u = el('button', 'lc-undo', 'Undo'); u.type = 'button'; u.addEventListener('click', function(){ st.seq.pop(); S.q.touched(); ringHtml(); var z = ring.querySelector('.lc-undo') || OB.mitosis; z.focus({ preventScroll: true }); }); box.appendChild(u); } ring.appendChild(box); return; }
      a.forEach(function(k, i){
        var w = SETSOF(k), b = el('button', 'lc-stop is-' + w + (k === st.k ? ' is-on' : ''), '<b>' + cap({ z: 'zygote', s: S0.animal ? S.q ? 'body' : S0.s : 'sporo&shy;phyte', p: 'spore', g: 'gameto&shy;phyte', c: 'egg, sperm' }[k]) + '</b><small>' + (w === 1 ? '1 set' : '2 sets') + '</small>'); b.type = 'button'; b.setAttribute('aria-label', 'Go to: ' + X.label(st.sp, k) + ', ' + (w === 1 ? 'one set' : 'two sets')); if(k === st.k) b.setAttribute('aria-current', 'step'); b.disabled = !!S.q; b.addEventListener('click', function(){ first(); stopAuto(); go2(k); }); ring.appendChild(b);
        var op = X.right(st.sp, k), kn = st.seen[k] || S.q; ring.appendChild(el('span', 'lc-link' + (kn ? ' is-known is-' + op : ''), '<i></i><em>' + (kn ? op : '?') + '</em>' + (i === a.length - 1 ? '<u>back to the start</u>' : '')));
      });
    }
    function SETSOF(k){ return X.SETS[k]; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.st.pic){ scene.style.height = (ph ? 380 : land ? 320 : 470) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - (ph ? 122 : 96)), land ? 350 : ph ? 500 : 600, land ? 350 : ph ? 590 : 740) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 700, pic = !!S.st.pic, hid = pic && !done(), g = { W: W, H: H, nar: nar }; G = g; bg = null; var rb = hid ? 0 : nar ? 84 : 86; // the strip's height
      if(nar){ var top = H - rb - (pic ? 0 : 62), h1 = Math.min(top * 0.52, 250); g.gy = h1 * 0.93; g.px = W * 0.25; g.ph = h1 * 0.80; g.M = { x: W * 0.72, y: h1 * 0.47, r: Math.min(h1 * 0.40, W * 0.23) }; g.D = { x: W * 0.5, y: (h1 + top) / 2 + 2, r: Math.min((top - h1) / 2 - 16, W * 0.27) }; g.ops = [W / 2, H - rb - 32, W - 16]; }
      else { g.gy = H - rb - H * 0.075; g.px = W * 0.19; g.ph = g.gy - H * 0.06; g.M = { x: W * 0.49, y: (H - rb) * 0.42, r: Math.min((H - rb) * 0.30, W * 0.125) }; g.D = { x: W * 0.80, y: (H - rb) * (pic ? 0.46 : 0.40), r: Math.min((H - rb) * (pic ? 0.34 : 0.31), W * 0.14) }; var ow = Math.min(430, W < 900 ? W * 0.47 : W * 0.385); g.ops = [Math.min(W * 0.80, W - ow / 2 - 10), H - rb - 40, ow]; }
      ops.style.left = Math.round(g.ops[0]) + 'px'; ops.style.top = Math.round(g.ops[1]) + 'px'; ops.style.width = Math.round(g.ops[2]) + 'px';
      sync(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, clock = 0, seen = true, RUN = 2.6, GROW = 2.0;
    function choose(op, own){
      var st = S.st; if(isPath() && !done()){ if(st.seq.length < 7){ st.seq.push(op); S.q.touched(); ringHtml(); } return; }
      if(st.run && st.run.t < 1 && !own) return; if(st.u > 0 && st.u < 1) return; var res = X.apply(st.sp, st.k, op); st.run = { op: op, t: 0, res: res, hold: 0 }; st.u = 0; tour.did('op'); if(op === X.right(st.sp, st.k)) tour.did('right');
      if(K.reduced()){ if(res.ok){ finishStep(); } else { st.run.t = 1; st.line = res.say; } fade(); paint(); words(); return; }
      st.line = X.during(op); words(); run();
    }
    function finishStep(){ var st = S.st, res = st.run.res; st.seen[st.k] = 1; st.k = res.next; st.run = null; st.u = 0; st.line = res.say; ringHtml(); words(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'step-' + st.k }); if(auto){ auto--; if(!auto) syncWatch(); else st.pause = K.reduced() ? 0 : 1.6; } if(K.reduced() && auto) setTimeout(function(){ if(auto && !S.st.run) choose(X.right(S.st.sp, S.st.k), true); }, 2200); }
    function cancelRun(){ S.st.run = null; S.st.u = 0; }
    function go2(k){ var st = S.st; st.k = k; cancelRun(); st.pause = 0; st.line = X.before(st.sp, k); tour.did('stop'); ringHtml(); words(); if(!K.reduced()) fade(); run(); }
    function step(dt){
      var st = S.st, r = st.run; if(done() && isPath() && !st.walked){ st.walked = 1; auto = S.q.p.len; st.pause = 0.9; } // the answer is walked on the picture
      if(st.pause > 0){ st.pause -= dt; if(st.pause <= 0 && auto && !r) choose(X.right(st.sp, st.k), true); return; } if(!r) return;
      if(r.t < 1){ r.t = Math.min(1, r.t + dt / RUN); if(r.t >= 1 && !r.res.ok){ st.line = r.res.say; words(); } return; }
      if(r.res.ok){ st.u = Math.min(1, st.u + dt / GROW); if(st.u >= 1) finishStep(); } else { r.hold += dt; if(r.hold > 4.2) st.run = null; }
    }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function run(){ if(K.reduced()){ if(done() && isPath() && S.st.k !== S.q.p.end){ S.st.k = S.q.p.end; ringHtml(); } paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ run(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; clock += dt; step(dt); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    function preset(id){ first(); stopAuto(); EX = fresh(id); S.st = EX; EX.line = X.before(id, EX.k); tour.did('preset-' + id); bg = null; sync(); words(); if(!K.reduced()) fade(); run(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function show(st){ stopAuto(); S.st = st; if(!st.line && !st.pic) st.line = X.before(st.sp, st.k); G = null; bg = null; layout(true); words(); run(); }
    function stOf(p){ if(p.type === 'set'){ var st = fresh(p.sp, p.k); st.seq = []; st.n = p.n; return st; } var f = fresh(p.pic.sp, p.pic.k); f.pic = p.pic; f.n = p.pic.n; return f; }
    function setVal(){ return S.st.seq; }
    function setWay(p){ S.st.seq = p.way.slice(); }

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
    function glow(c, x, y, r, col, a){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
    /* the forest */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, gy = G.gy, i, x, y; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = lg(c, 0, 0, 0, gy, ['#CFE9D2', '#DDEFD0', '#BFDDAE']); c.fillRect(0, 0, W, H); var sg = c.createRadialGradient(W * 0.36, -30, 10, W * 0.36, -30, H * 0.95); sg.addColorStop(0, 'rgba(255,252,214,.95)'); sg.addColorStop(1, 'rgba(255,252,214,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H);
      for(var l = 0; l < 3; l++) for(i = 0; i < W / (70 - l * 8) + 1; i++){ x = i * (70 - l * 8) + rnd(i, l + 1) * 44; var w = (7 + rnd(i, l + 4) * 9) * (1 + l * 0.55) * (G.nar ? 0.7 : 1); c.fillStyle = ['#A9C8A2', '#87AC86', '#6C8F6A'][l]; c.beginPath(); c.moveTo(x - w * 0.6, gy + 2); c.lineTo(x - w * 0.38, 0); c.lineTo(x + w * 0.38, 0); c.lineTo(x + w * 0.6, gy + 2); c.closePath(); c.fill(); }
      for(i = 0; i < 6; i++){ x = W * (0.08 + i * 0.17); var g = c.createLinearGradient(x, 0, x - H * 0.25, gy); g.addColorStop(0, 'rgba(255,255,230,.42)'); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 34, 0); c.lineTo(x - H * 0.2 + 70, gy); c.lineTo(x - H * 0.3, gy); c.closePath(); c.fill(); }
      for(i = 0; i < W / 16; i++){ x = i * 16 + rnd(i, 8) * 14; var R = 12 + rnd(i, 9) * 22; c.fillStyle = ['#7FA768', '#6B9759', '#8DB474'][i % 3]; c.beginPath(); c.ellipse(x, gy + 4, R, R * 0.6, 0, 0, 7); c.fill(); }
      c.fillStyle = lg(c, 0, gy, 0, H, ['#6A4A2E', '#4E341F', '#3A2616']); c.beginPath(); c.moveTo(0, gy + 6); for(x = 0; x <= W + 14; x += 14) c.lineTo(x, gy + 4 + Math.sin(x * 0.025) * 4); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); for(i = 0; i < W / 7; i++){ x = rnd(i, 21) * W; y = gy + 8 + rnd(i, 22) * (H - gy); c.fillStyle = i % 3 ? 'rgba(30,16,6,.28)' : 'rgba(255,226,180,.20)'; c.beginPath(); c.ellipse(x, y, 1.5 + rnd(i, 23) * 4, 1 + rnd(i, 24) * 2, 0, 0, 7); c.fill(); }
      for(i = 0; i < W / 11; i++){ x = i * 11 + rnd(i, 25) * 9; c.strokeStyle = ['#5A8C45', '#74A857', '#487A3B'][i % 3]; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, gy + 7); c.quadraticCurveTo(x + 1, gy - 2, x + (rnd(i, 26) - 0.5) * 12, gy - 5 - rnd(i, 27) * 9); c.stroke(); }
      if(S.st.sp === 'fern' && !(S.st.pic && !done())) [[0.05, 0.34], [0.12, 0.24], [0.30, 0.30], [0.36, 0.2]].forEach(function(q){ c.save(); c.globalAlpha = 0.62; fern(c, W * q[0], gy, G.ph * q[1], 1); c.restore(); });
      return v;
    }
    /* ---- the bodies. h: full height in px, g: grown 0 to 1 */
    function mossTuft(c, x, y, h, g, dead){ // leafy green shoots, a cushion of them
      var i, j, n = G.nar ? 9 : 13, t = K.reduced() ? 0 : clock; if(g < 0.02) return; for(i = 0; i < n; i++){ var o = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6][i], sx = x + o * h * 0.15, H = h * (0.62 - Math.abs(o) * 0.045 + 0.06 * rnd(i, 3)) * ease(clamp(g * 1.4 - Math.abs(o) * 0.05, 0, 1)), lean = o * 0.035 + Math.sin(t * 0.8 + i) * 0.012, m = 12; if(H < 3) continue; c.save(); c.translate(sx, y + 5); c.rotate(lean); c.strokeStyle = dead ? '#8A7A45' : '#4F8A3A'; c.lineWidth = Math.max(1.5, h * 0.016); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -H); c.stroke(); for(j = 0; j < m; j++) [-1, 1].forEach(function(d){ var u = (j + 0.5) / m; c.save(); c.translate(0, -H * u); c.rotate(-PI / 2 + d * (1.05 - 0.55 * u)); A.leaf(c, h * 0.115 * (1 - 0.35 * u), { green: dead ? 0.35 : 0.98, lit: 0.4 + 0.6 * u, w: 0.30 }); c.restore(); }); c.restore(); }
    }
    function mossStalks(c, x, y, h, g, open){ // the sporophyte: stalk and capsule on top of the shoots
      var i, t = K.reduced() ? 0 : clock; if(g < 0.02) return; for(i = 0; i < 4; i++){ var o = [0, 1, -1, 2][i], x0 = x + o * h * 0.15, y0 = y - h * (0.60 - Math.abs(o) * 0.045), H = h * 0.42 * ease(clamp(g * 1.25 - i * 0.07, 0, 1)), b = Math.sin(t * 0.9 + i) * h * 0.008 + o * h * 0.02, X1 = x0 + b, Y1 = y0 - H; if(H < 2) continue; c.lineCap = 'round'; c.strokeStyle = '#7A2E1C'; c.lineWidth = Math.max(2, h * 0.014); c.beginPath(); c.moveTo(x0, y0 + 4); c.quadraticCurveTo(x0, y0 - H * 0.6, X1, Y1); c.stroke(); c.strokeStyle = '#C4633A'; c.lineWidth *= 0.45; c.stroke(); var k = clamp(g * 2 - 1, 0, 1); if(k > 0){ c.save(); c.translate(X1, Y1); c.rotate(0.35 + o * 0.1); c.beginPath(); c.ellipse(0, -h * 0.05 * k, h * 0.026 * k, h * 0.06 * k, 0, 0, 7); c.fillStyle = lg(c, -h * 0.03, 0, h * 0.03, 0, ['#8E4A22', '#D88C4A', '#8A431E']); c.fill(); c.strokeStyle = '#5E2C12'; c.lineWidth = 1; c.stroke(); if(!open){ c.beginPath(); c.moveTo(-h * 0.022 * k, -h * 0.09 * k); c.lineTo(0, -h * 0.145 * k); c.lineTo(h * 0.022 * k, -h * 0.09 * k); c.closePath(); c.fillStyle = '#B5652F'; c.fill(); c.stroke(); } c.restore(); } }
    }
    function fern(c, x, y, h, g){
      var i, t = K.reduced() ? 0 : clock; if(g < 0.02) return; [-1.05, 1.05, -0.72, 0.72, -0.38, 0.40, -0.06].forEach(function(a, i){ var L = h * (1.05 - 0.10 * Math.abs(a)) * ease(clamp(g * 1.3 - i * 0.04, 0, 1)), m = 15, j, sw = Math.sin(t * 0.8 + i) * 0.02, dr = a * 0.55; if(L < 5) return; c.save(); c.translate(x, y + 4); var P = function(u){ var q = a * 0.62 + dr * u * u + sw * u; return [Math.sin(q) * L * u, -Math.cos(q) * L * u, q]; }; c.strokeStyle = '#6E7F36'; c.lineCap = 'round'; for(j = 0; j < m; j++){ var p = P(j / m), q = P((j + 1) / m); c.lineWidth = Math.max(1.2, h * 0.014 * (1 - 0.8 * j / m)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } for(j = 2; j <= m; j++){ var u = j / m, z = P(u), l = h * 0.21 * Math.sin(PI * clamp(u * 0.86 + 0.10, 0, 1)); [-1, 1].forEach(function(d){ c.save(); c.translate(z[0], z[1]); c.rotate(z[2] - PI / 2 + d * (1.22 - 0.35 * u)); A.leaf(c, l, { green: 0.97, lit: d * a > 0 ? 0.95 : 0.45, w: 0.25 }); c.restore(); }); } c.restore(); });
      if(g < 0.95 && g > 0.05){ c.strokeStyle = '#7FA548'; c.lineWidth = 4 * g; c.beginPath(); c.arc(x + 6, y - h * g * 0.5, h * 0.05, 0, 5); c.stroke(); }
    }
    function pine(c, x, y, h, g, lit){
      var i, j, t = K.reduced() ? 0 : clock, H = h * ease(g), sw = Math.sin(t * 0.6) * 0.006; if(H < 4) return; c.save(); c.translate(x, y + 5); c.rotate(sw); c.fillStyle = lg(c, -H * 0.03, 0, H * 0.03, 0, ['#5C3720', '#B07448', '#6B4327']); c.beginPath(); c.moveTo(-H * 0.034, 0); c.lineTo(-H * 0.008, -H * 0.96); c.lineTo(H * 0.008, -H * 0.96); c.lineTo(H * 0.034, 0); c.closePath(); c.fill();
      for(i = 0; i < 9; i++){ var u = i / 8, yy = -H * (0.24 + 0.72 * u), w = H * 0.27 * (1 - 0.82 * u) + H * 0.02, hh = H * 0.155 * (1 - 0.4 * u); for(j = 0; j < 9; j++){ var v = (j / 8 - 0.5) * 2, bx = v * w, by = yy + Math.abs(v) * hh * 0.42 + (rnd(i, j) - 0.5) * hh * 0.2, r = hh * (0.36 + 0.12 * rnd(j, i)); c.fillStyle = ['#2E6B3B', '#3B7F45', '#27593A'][(i + j) % 3]; c.beginPath(); for(var k = 0; k < 12; k++){ var a = k / 12 * 2 * PI, R = r * (k % 2 ? 0.72 : 1.1); c.lineTo(bx + Math.cos(a) * R * 1.25, by + Math.sin(a) * R * 0.8); } c.closePath(); c.fill(); c.fillStyle = 'rgba(170,214,130,.35)'; c.beginPath(); c.ellipse(bx - r * 0.2, by - r * 0.3, r * 0.6, r * 0.25, 0, 0, 7); c.fill(); } }
      if(g > 0.7) [[-0.17, -0.42], [0.15, -0.52], [-0.08, -0.66], [0.10, -0.33]].forEach(function(q){ c.save(); c.translate(q[0] * H, q[1] * H); c.beginPath(); c.ellipse(0, H * 0.022, H * 0.017, H * 0.03, 0, 0, 7); c.fillStyle = '#9A6A3C'; c.fill(); c.strokeStyle = '#5A3818'; c.lineWidth = 1; c.stroke(); for(k = -1; k < 2; k++){ c.beginPath(); c.moveTo(-H * 0.015, H * (0.022 + k * 0.014)); c.quadraticCurveTo(0, H * (0.032 + k * 0.014), H * 0.015, H * (0.022 + k * 0.014)); c.stroke(); } c.restore(); }); c.restore();
    }
    function pea(c, x, y, h, g, pod){
      var i, t = K.reduced() ? 0 : clock, H = h * ease(g), n = 7; if(H < 4) return; c.lineCap = 'round'; c.strokeStyle = '#B08A55'; c.lineWidth = Math.max(3, h * 0.02); c.beginPath(); c.moveTo(x + h * 0.05, y + 6); c.lineTo(x + h * 0.03, y - h * 0.98); c.stroke(); function P(u){ return [x + Math.sin(u * 9) * h * 0.045 + h * 0.035 + Math.sin(t * 0.8 + u * 3) * h * 0.006 * u, y + 4 - H * u]; } c.strokeStyle = '#4F8A3A'; c.lineWidth = Math.max(2.5, h * 0.018); c.beginPath(); for(i = 0; i <= 40; i++){ var p = P(i / 40); c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } c.stroke();
      for(i = 0; i < n; i++){ var u = (i + 0.7) / n; if(u > 0.98) continue; var q = P(u), d = i % 2 ? 1 : -1, L = h * 0.17 * (1 - 0.35 * u) * clamp((g - u * 0.5) * 2.4, 0, 1); if(L < 3) continue; c.save(); c.translate(q[0], q[1]); c.scale(d, 1); c.rotate(-0.35 + Math.sin(t + i) * 0.03); c.strokeStyle = '#5E9A47'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 1.35, 0); c.stroke(); c.lineWidth = 1.3; c.beginPath(); c.moveTo(L * 1.35, 0); c.bezierCurveTo(L * 1.7, -L * 0.2, L * 1.9, L * 0.2, L * 1.65, L * 0.22); c.stroke(); [0.35, 0.95].forEach(function(z){ [-1, 1].forEach(function(e){ c.save(); c.translate(L * z, 0); c.rotate(e * 1.0); A.leaf(c, L * 0.72, { green: 0.98, lit: e < 0 ? 0.95 : 0.5, w: 0.66 }); c.restore(); }); }); c.restore(); }
      if(g > 0.75) [[0.60, 1], [0.76, -1], [0.90, 1]].forEach(function(z, j){ var q = P(z[0]), k = clamp((g - 0.75) * 4, 0, 1), r = h * 0.062 * k, fx = q[0] + z[1] * h * 0.12, fy = q[1] - h * 0.02; c.strokeStyle = '#5E9A47'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + z[1] * h * 0.06, q[1] - h * 0.05, fx, fy); c.stroke(); if(pod && j < 2){ c.save(); c.translate(fx, fy); c.rotate(z[1] * 0.2 + PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * 0.08, -h * 0.045, h * 0.17, 0); c.quadraticCurveTo(h * 0.08, h * 0.03, 0, 0); c.closePath(); c.fillStyle = '#7DBB55'; c.fill(); c.strokeStyle = '#3F7A35'; c.stroke(); for(var e = 0; e < 4; e++) ball(c, h * (0.045 + e * 0.03), -h * 0.006, h * 0.012, '#A5DB73'); c.restore(); return; } flower(c, fx, fy, r, z[1]); });
    }
    function flower(c, x, y, r, d){ c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(0.1); [[0, -0.75, 1.15, 0.85, '#E9A8D8', 0], [0.55, 0.05, 0.75, 0.55, '#B7489E', 0.5], [-0.25, 0.1, 0.7, 0.5, '#C65BAC', -0.4], [0.25, 0.32, 0.5, 0.36, '#FBE7F5', 0.2]].forEach(function(q){ c.beginPath(); c.ellipse(q[0] * r, q[1] * r, q[2] * r, q[3] * r, q[5], 0, 7); c.fillStyle = q[4]; c.fill(); c.strokeStyle = 'rgba(110,30,90,.55)'; c.lineWidth = 1; c.stroke(); }); c.beginPath(); c.ellipse(-0.7 * r, 0.25 * r, 0.34 * r, 0.26 * r, 0.3, 0, 7); c.fillStyle = '#5E9A47'; c.fill(); c.restore(); }
    function wolf(c, x, y, h, g){ var H = h * 0.62 * (0.42 + 0.58 * ease(g)); if(g < 0.02 || !WOLF.complete || !WOLF.naturalWidth) return; var w = H * 294 / 166; c.save(); c.globalAlpha *= clamp(g * 5, 0, 1); c.fillStyle = 'rgba(18,36,15,.3)'; c.beginPath(); c.ellipse(x, y + 4, w * 0.4, H * 0.05, 0, 0, 7); c.fill(); c.drawImage(WOLF, x - w / 2, y + 6 - H, w, H); c.restore(); }

    /* how far each body is there: at a stop, and on the way (u) to the next */
    function bodies(){
      var st = S.st, k = st.k, u = st.u, sp = st.sp, always = sp === 'pine' || sp === 'pea', sg = { z: 0, s: 1, p: 1, g: always ? 1 : 0, c: always ? 1 : 0 }, gg = { z: sp === 'moss' ? 1 : 0, s: 1, p: 1, g: 1, c: 1 }; if(sp === 'wolf') return { s: k === 's' ? 1 : k === 'z' ? u : 0, g: 0, old: k === 's' ? 1 - 0 * u : 1 };
      if(always) sg.z = 1; var a = sg[k], b = gg[k], open = k === 'p';
      if(u > 0){ if(k === 'p'){ if(!always) a = 1 - ease(clamp(u * 2.4, 0, 1)); b = sp === 'moss' ? u < 0.42 ? 1 - ease(u / 0.42) : ease((u - 0.42) / 0.58) : 1; } if(k === 'z'){ if(always) a = u < 0.35 ? 1 - ease(u / 0.35) : (u - 0.35) / 0.65; else a = u; } } return { s: a, g: b, open: open };
    }
    /* a grown body is drawn once and then only sways, so a phone keeps its frame rate */
    var SP = {}; function grown(c, key, x, y, fn){ key += G.W + 'x' + G.H; var o = SP[key]; if(!o){ if(Object.keys(SP).length > 10) SP = {}; var w0 = Math.min(x, G.W * 0.30), w = Math.ceil(w0 + G.W * 0.30); o = SP[key] = document.createElement('canvas'); o.width = Math.ceil(w * dpr); o.height = Math.ceil((y + 12) * dpr); o.w = w; o.h = y + 12; var k = o.getContext('2d'), was = clock; k.scale(dpr, dpr); clock = 0; fn(k); clock = was; } c.save(); c.translate(x, y); if(!K.reduced()) c.transform(1, 0, Math.sin(clock * 0.8) * 0.010, 1, 0, 0); c.drawImage(o, -x, -y, o.w, o.h); c.restore(); }
    function body(c, id, g, x, y, fn){ if(g >= 1) grown(c, id, x, y, function(k){ fn(k, 1); }); else if(g > 0) fn(c, g); }
    function habitat(c){
      var st = S.st, sp = st.sp, b = bodies(), x = G.px, y = G.gy, h = G.ph, t = K.reduced() ? 1 : clock, i;
      if(sp === 'moss'){ var hm = h * 0.82; body(c, 'mt', b.g, x, y, function(k, g){ mossTuft(k, x, y, hm, g); }); body(c, b.open ? 'mo' : 'ms', b.s, x, y, function(k, g){ mossStalks(k, x, y, hm, g, b.open); }); } else if(sp === 'fern') body(c, 'f', b.s, x, y, function(k, g){ fern(k, x, y, h * 0.86, g); }); else if(sp === 'pine') body(c, 'p', b.s, x, y, function(k, g){ pine(k, x, y, h, g); }); else if(sp === 'pea'){ var pod = st.k === 'z'; body(c, pod ? 'ep' : 'ef', b.s, x, y, function(k, g){ pea(k, x, y, h * 0.96, g, pod); }); } else if(!S.q) wolf(c, x, y, h, b.s); // a question says only "an animal"
      if(sp === 'fern' && b.s < 0.6 && b.g){ var r = G.nar ? 9 : 13; c.globalAlpha = 1 - b.s; heart(c, x, y - r * 0.4, r, 1); c.globalAlpha = 1; }
      // spores, or pollen, on the wind
      var fly = st.k === 'p' && st.u < 0.3 && sp !== 'wolf' ? 1 : sp === 'pine' && (st.k === 'g' || st.k === 'c') ? 1 : 0; if(fly) for(i = 0; i < (G.nar ? 14 : 26); i++){ var u = (t * (0.10 + 0.05 * rnd(i, 1)) + rnd(i, 2)) % 1, x0 = x + (rnd(i, 3) - 0.5) * h * 0.3, y0 = y - h * (sp === 'moss' ? 0.95 : sp === 'fern' ? 0.55 : 0.6), px = x0 + u * G.W * 0.30, py = y0 - Math.sin(u * PI) * h * 0.16 + u * u * (y - y0); ball(c, px, py + Math.sin(t * 2 + i) * 3, sp === 'pine' ? 2.6 : 2.3, '#E3A92B'); }
    }
    function heart(c, x, y, r, g){ // the fern's gametophyte
      if(g < 0.03) return; r *= g; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -r * 0.45); c.bezierCurveTo(-r * 0.25, -r * 1.05, -r * 1.25, -r * 0.95, -r * 1.1, 0); c.bezierCurveTo(-r, r * 0.6, -r * 0.4, r * 0.8, 0, r); c.bezierCurveTo(r * 0.4, r * 0.8, r, r * 0.6, r * 1.1, 0); c.bezierCurveTo(r * 1.25, -r * 0.95, r * 0.25, -r * 1.05, 0, -r * 0.45); c.closePath(); var q = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.2); q.addColorStop(0, '#5FA33E'); q.addColorStop(1, '#B9E07A'); c.fillStyle = q; c.fill(); c.lineWidth = Math.max(1, r * 0.03); c.strokeStyle = '#4C8A33'; c.stroke(); if(r > 30){ c.save(); c.clip(); for(var i = 0; i < 90; i++){ c.strokeStyle = 'rgba(60,120,40,.30)'; c.lineWidth = 1; c.beginPath(); c.arc((rnd(i, 1) - 0.5) * r * 2.3, (rnd(i, 2) - 0.5) * r * 2, r * 0.09, 0, 7); c.stroke(); } c.restore(); } c.restore();
    }

    /* ---- the magnifier: where it happens */
    function round1(c, x, y, r, sets, g){ // one plain cell with its nucleus, in the color of its sets
      if(r < 1) return; var C = CELL[sets]; c.beginPath(); c.arc(x, y, r, 0, 7); var q = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, C[0]); q.addColorStop(1, C[1]); c.fillStyle = q; c.fill(); c.lineWidth = Math.max(1.2, r * 0.09); c.strokeStyle = C[2]; c.stroke(); if(g !== false) ball(c, x, y, r * 0.34, C[2]);
    }
    function sperm(c, x, y, a, r, tails){ var t = K.reduced() ? 0 : clock, i; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#9A6500'; c.lineWidth = Math.max(1.1, r * 0.2); for(i = 0; i < (tails || 1); i++){ c.beginPath(); for(var j = 0; j <= 14; j++){ var u = j / 14; c.lineTo(-r * 0.7 - u * r * 3.4, (i - ((tails || 1) - 1) / 2) * r * 0.5 + Math.sin(u * 7 - t * 9 + i) * r * 0.42 * u); } c.stroke(); } c.beginPath(); c.ellipse(0, 0, r * 1.15, r * 0.72, 0, 0, 7); c.fillStyle = '#F2C044'; c.fill(); c.strokeStyle = '#9A6500'; c.stroke(); ball(c, r * 0.1, 0, r * 0.36, '#9A6500'); c.restore(); }
    function flask(c, r, x, y, k, col){ // an archegonium with its egg, neck up
      c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-r * 0.09, -r * 0.72); c.lineTo(-r * 0.10, -r * 0.18); c.bezierCurveTo(-r * 0.42, -r * 0.05, -r * 0.40, r * 0.46, 0, r * 0.48); c.bezierCurveTo(r * 0.40, r * 0.46, r * 0.42, -r * 0.05, r * 0.10, -r * 0.18); c.lineTo(r * 0.09, -r * 0.72); c.lineTo(r * 0.035, -r * 0.72); c.lineTo(r * 0.035, -r * 0.12); c.bezierCurveTo(r * 0.24, 0, r * 0.24, r * 0.34, 0, r * 0.34); c.bezierCurveTo(-r * 0.24, r * 0.34, -r * 0.24, 0, -r * 0.035, -r * 0.12); c.lineTo(-r * 0.035, -r * 0.72); c.closePath(); c.fillStyle = col || '#A9D77A'; c.fill(); c.strokeStyle = '#4C8A33'; c.lineWidth = Math.max(1.2, r * 0.018); c.stroke(); for(var i = 0; i < 6; i++){ c.strokeStyle = 'rgba(60,110,40,.5)'; c.beginPath(); c.moveTo(-r * 0.09, -r * (0.64 - i * 0.085)); c.lineTo(-r * 0.035, -r * (0.64 - i * 0.085)); c.moveTo(r * 0.035, -r * (0.64 - i * 0.085)); c.lineTo(r * 0.09, -r * (0.64 - i * 0.085)); c.stroke(); } round1(c, 0, r * 0.12, r * 0.17 * k, V.eggSets || 1); c.restore();
    }
    function close(c, r){
      var st = S.st, sp = st.sp, k = st.k, u = st.u, t = K.reduced() ? 1.2 : clock, i, a, low = sp === 'moss' || sp === 'fern', seedy = sp === 'pine' || sp === 'pea', v = ease(u); V.eggSets = 1;
      if(low){
        if(k === 's'){ c.fillStyle = sp === 'moss' ? '#F1D9BE' : '#CFE7A9'; c.fillRect(-r, -r, 2 * r, 2 * r); if(sp === 'moss'){ c.beginPath(); c.ellipse(0, r * 0.05, r * 0.62, r * 0.84, 0, 0, 7); c.fillStyle = '#C97A3E'; c.fill(); c.beginPath(); c.ellipse(0, r * 0.05, r * 0.50, r * 0.70, 0, 0, 7); c.fillStyle = '#F7E9CF'; c.fill(); } else { c.fillStyle = '#5FA33E'; c.fillRect(-r, -r, 2 * r, r * 0.42); c.strokeStyle = '#5FA33E'; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(0, -r * 0.6); c.lineTo(0, -r * 0.3); c.stroke(); c.beginPath(); c.arc(0, r * 0.16, r * 0.60, 0, 7); c.fillStyle = '#A8652F'; c.fill(); c.lineWidth = r * 0.03; c.strokeStyle = '#6E3E18'; c.stroke(); for(i = 0; i < 16; i++){ a = -0.9 + i / 15 * 4.3; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.49, r * 0.16 + Math.sin(a) * r * 0.49); c.lineTo(Math.cos(a) * r * 0.60, r * 0.16 + Math.sin(a) * r * 0.60); c.stroke(); } c.beginPath(); c.arc(0, r * 0.16, r * 0.48, 0, 7); c.fillStyle = '#F7E9CF'; c.fill(); }
          for(i = 0; i < 9; i++){ var x = [0, -0.24, 0.24, -0.13, 0.13, 0, -0.26, 0.27, 0][i] * r, y = [0.1, 0.12, 0.10, -0.14, -0.13, 0.36, 0.34, 0.33, -0.34][i] * r; if(u < 0.02) round1(c, x, y, r * 0.10, 2); else [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(d){ round1(c, x + d[0] * r * 0.055, y + d[1] * r * 0.055, r * 0.062, 1); }); } return; }
        if(k === 'p'){ c.fillStyle = lg(c, 0, -r, 0, r, ['#DCEFD0', '#C2DDB2']); c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#5C3B21'; c.beginPath(); c.moveTo(-r, r * 0.28); for(i = 0; i <= 10; i++) c.lineTo(-r + i * r * 0.2, r * (0.28 + 0.05 * Math.sin(i * 1.7))); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill(); for(i = 0; i < 40; i++){ c.fillStyle = i % 2 ? '#7A5231' : '#432A17'; c.beginPath(); c.arc((rnd(i, 1) - 0.5) * 2 * r, r * (0.36 + rnd(i, 2) * 0.64), r * (0.02 + 0.04 * rnd(i, 3)), 0, 7); c.fill(); } for(i = 0; i < 5; i++){ a = (t * 0.16 + i / 5) % 1; if(u < 0.05) round1(c, r * (-0.8 + i * 0.36 + 0.1 * Math.sin(t + i)), mix(-r * 1.1, r * 0.2, a), r * 0.045, 1); }
          round1(c, -r * 0.05, r * 0.20, r * 0.15 * (1 - 0.5 * v), 1); if(u > 0){ if(sp === 'moss'){ c.strokeStyle = '#6DB04C'; c.lineCap = 'round'; c.lineWidth = r * 0.05; for(i = 0; i < 5; i++){ a = clamp(v * 2 - i * 0.15, 0, 1); c.beginPath(); c.moveTo(-r * 0.05, r * 0.18); c.quadraticCurveTo((i - 2) * r * 0.2, r * 0.05 - r * 0.1 * a, (i - 2) * r * 0.36 * a, r * 0.2 - r * 0.08 * a); c.stroke(); } a = clamp(v * 2 - 1, 0, 1); if(a > 0){ c.save(); c.translate(0, r * 0.2); for(i = 0; i < 10; i++) [-1, 1].forEach(function(d){ c.save(); c.translate(0, -r * 0.9 * a * i / 10); c.rotate(-PI / 2 + d * 0.9); A.leaf(c, r * 0.28 * a, { green: 0.98, lit: 0.8, w: 0.3 }); c.restore(); }); c.restore(); } } else heart(c, 0, -r * 0.08, r * 0.52, v); } return; }
        // the green gametophyte and what it carries
        c.fillStyle = lg(c, 0, -r, 0, r, k === 'c' && !(st.pic && st.pic.dry) ? ['#D6EEF6', '#A8D6EA'] : ['#E6F3DA', '#CFE6BA']); c.fillRect(-r, -r, 2 * r, 2 * r);
        if(sp === 'fern'){ heart(c, 0, r * 0.1, r * 1.05, 1); } else { c.fillStyle = '#7DBB55'; c.beginPath(); c.moveTo(-r, r); c.lineTo(-r, r * 0.55); c.quadraticCurveTo(0, r * 0.25, r, r * 0.55); c.lineTo(r, r); c.closePath(); c.fill(); for(i = 0; i < 7; i++){ c.save(); c.translate((i - 3) * r * 0.27, r * 0.62); c.rotate(-PI / 2 + (i - 3) * 0.26); A.leaf(c, r * 0.75, { green: 0.98, lit: 0.6, w: 0.26 }); c.restore(); } }
        var ex = r * 0.36, ey = r * (sp === 'fern' ? 0.02 : 0.0); var made = k === 'g' ? v : 1;
        if(k === 'z'){ V.eggSets = 2; flask(c, r * (1.05 + 0.35 * v), r * 0.05, r * 0.1, 1 + 0.9 * v); if(v > 0.3){ c.strokeStyle = '#5FA33E'; c.lineCap = 'round'; c.lineWidth = r * 0.10 * v; c.beginPath(); c.moveTo(r * 0.05, r * 0.1); c.lineTo(r * 0.05, r * 0.1 - r * 1.1 * (v - 0.3)); c.stroke(); } return; }
        flask(c, r * 0.95, ex, ey, made); // egg
        c.beginPath(); c.ellipse(-r * 0.42, r * 0.10, r * 0.23, r * 0.32, 0, 0, 7); c.fillStyle = '#E5F2C4'; c.fill(); c.lineWidth = r * 0.035; c.strokeStyle = '#6E9A3A'; c.stroke(); for(i = 0; i < 14; i++){ x = -r * 0.42 + (rnd(i, 1) - 0.5) * r * 0.30; y = r * 0.10 + (rnd(i, 2) - 0.5) * r * 0.44; if(k === 'c' && i % 2) continue; round1(c, x, y, r * 0.045 * (0.4 + 0.6 * made), 1, false); }
        if(k === 'c'){ if(!(st.pic && st.pic.dry)){ c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for(i = 0; i < 5; i++){ c.beginPath(); c.arc((rnd(i, 5) - 0.5) * r * 1.6, (rnd(i, 6) - 0.6) * r * 1.2, r * 0.05, 0, 7); c.stroke(); } } for(i = 0; i < 5; i++){ a = (t * 0.11 + i / 5) % 1; if(st.pic && st.pic.dry) a = 0.05 + i * 0.03; var q = [mix(-r * 0.42, ex, ease(a)), mix(-r * 0.2, -r * 0.62, Math.sin(a * PI * 0.62)) + Math.sin(t * 3 + i) * r * 0.03]; if(a > 0.86) q = [ex, mix(-r * 0.66, -r * 0.1, (a - 0.86) / 0.14)]; sperm(c, q[0], q[1], a > 0.86 ? PI / 2 : -0.25 + a * 0.6, r * 0.06, sp === 'fern' ? 4 : 2); } } return;
      }
      if(sp === 'wolf'){ c.fillStyle = lg(c, 0, -r, 0, r, ['#FBE6DE', '#F3C9BE']); c.fillRect(-r, -r, 2 * r, 2 * r); if(k === 's'){ for(i = 0; i < 16; i++){ x = ((i % 4) - 1.5) * r * 0.46 + (i % 8 > 3 ? r * 0.16 : 0); y = (Math.floor(i / 4) - 1.5) * r * 0.46; round1(c, x, y, r * 0.19, 2); } if(u > 0) for(i = 0; i < 6; i++) sperm(c, r * (-0.7 + 0.28 * i), r * (0.5 - 0.2 * (i % 3)) - v * r * 0.2, -0.6, r * 0.07 * v, 1); return; }
        var E = k === 'z' ? 2 : 1; c.beginPath(); c.arc(r * 0.12, 0, r * 0.56, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); if(k === 'z' && u > 0){ var m = u < 0.5 ? 2 : 4; for(i = 0; i < m; i++){ a = i / m * 2 * PI + 0.4; round1(c, r * 0.12 + Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22, r * (m === 2 ? 0.28 : 0.22), 2); } } else round1(c, r * 0.12, 0, r * 0.44, E); if(k === 'c') for(i = 0; i < 6; i++){ a = PI + (i - 2.5) * 0.42; var d = r * (0.72 + 0.10 * Math.sin(t * 1.5 + i * 2)); sperm(c, r * 0.12 + Math.cos(a) * d, Math.sin(a) * d, a + PI, r * 0.075, 1); } return; }
      // seed plants: an ovule, on a cone scale or in the ovary, and pollen
      var pn = sp === 'pine'; c.fillStyle = pn ? '#E7D2AE' : '#DDF0C2'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = pn ? '#A9713E' : '#8FC465'; c.beginPath(); c.moveTo(-r, r); c.lineTo(-r, r * 0.72); c.quadraticCurveTo(0, r * 0.52, r, r * 0.72); c.lineTo(r, r); c.closePath(); c.fill();
      var ox = r * 0.24, oy = r * 0.10, coat = CELL[2]; c.beginPath(); c.ellipse(ox, oy, r * 0.50, r * 0.62, 0, 0, 7); c.fillStyle = k === 'z' ? mixc('#B9DF9E', '#A9713E', 0.55 + 0.45 * v) : '#A8D68C'; c.fill(); c.lineWidth = r * 0.03; c.strokeStyle = coat[2]; c.stroke(); c.beginPath(); c.ellipse(ox, oy + r * 0.03, r * 0.37, r * 0.48, 0, 0, 7); c.fillStyle = '#DDF2CF'; c.fill(); if(k !== 'z'){ c.fillStyle = pn ? '#E7D2AE' : '#DDF0C2'; c.beginPath(); c.moveTo(ox - r * 0.07, oy - r * 0.66); c.lineTo(ox + r * 0.07, oy - r * 0.66); c.lineTo(ox + r * 0.03, oy - r * 0.44); c.lineTo(ox - r * 0.03, oy - r * 0.44); c.closePath(); c.fill(); }
      function pollen(x, y, q, two){ if(pn) [-1, 1].forEach(function(d){ c.beginPath(); c.ellipse(x + d * q * 1.1, y - q * 0.35, q * 0.72, q * 0.6, d * 0.4, 0, 7); c.fillStyle = 'rgba(255,240,196,.95)'; c.fill(); c.strokeStyle = '#B98A2E'; c.lineWidth = 1.3; c.stroke(); }); round1(c, x, y, q, 1, !two); if(two){ ball(c, x - q * 0.35, y, q * 0.26, '#9A6500'); ball(c, x + q * 0.35, y + q * 0.1, q * 0.2, '#9A6500'); } }
      if(k === 's'){ if(u < 0.02) round1(c, ox, oy, r * 0.17, 2); else for(i = 0; i < 4; i++) round1(c, ox, oy + (i - 1.5) * r * 0.19, r * 0.095, 1); c.beginPath(); c.ellipse(-r * 0.58, -r * 0.1, r * 0.25, r * 0.36, 0.2, 0, 7); c.fillStyle = pn ? '#E5B65A' : '#F3DE8A'; c.fill(); c.strokeStyle = '#8A6A1E'; c.stroke(); for(i = 0; i < 6; i++){ x = -r * 0.58 + (i % 2 ? 1 : -1) * r * 0.08; y = -r * 0.1 + (Math.floor(i / 2) - 1) * r * 0.17; if(u < 0.02) round1(c, x, y, r * 0.075, 2); else [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(d){ round1(c, x + d[0] * r * 0.038, y + d[1] * r * 0.038, r * 0.04, 1, false); }); } return; }
      if(k === 'p'){ for(i = 0; i < 4; i++){ c.save(); if(i < 3) c.globalAlpha = 1 - 0.75 * Math.max(v, 0.35); round1(c, ox, oy + (i - 1.5) * r * 0.19, r * 0.095 * (i === 3 ? 1 + v : 1 - 0.5 * v), 1); c.restore(); } if(v > 0.1){ c.save(); c.globalAlpha = v; tissue1(c, ox, oy, r, pn); c.restore(); } for(i = 0; i < 4; i++) { x = -r * (0.72 - 0.2 * (i % 2)); y = r * (-0.55 + i * 0.27); if(v > 0.2) pollen(x, y, r * 0.075 * (1 + 0.35 * v), v > 0.6); else round1(c, x, y, r * 0.075, 1); } return; }
      if(k === 'z'){ if(pn) tissue1(c, ox, oy, r, true); else { c.beginPath(); c.ellipse(ox, oy + r * 0.03, r * 0.34, r * 0.44, 0, 0, 7); c.fillStyle = '#C9A6E8'; c.fill(); for(i = 0; i < 16; i++) ball(c, ox + (rnd(i, 1) - 0.5) * r * 0.5, oy + (rnd(i, 2) - 0.5) * r * 0.66, r * 0.03, THREE); } round1(c, ox, oy - r * 0.18, r * 0.11, 2); if(v > 0.05){ c.save(); c.translate(ox, oy + r * 0.05); c.strokeStyle = '#4C9A3C'; c.lineCap = 'round'; c.lineWidth = r * 0.14 * v; c.beginPath(); c.moveTo(0, -r * 0.24 * v); c.lineTo(0, r * 0.26 * v); c.stroke(); [-1, 1].forEach(function(d){ c.save(); c.translate(0, -r * 0.2 * v); c.rotate(-PI / 2 + d * 0.45); A.leaf(c, r * 0.30 * v, { green: 1, lit: 0.9, w: 0.5 }); c.restore(); }); c.restore(); } return; }
      tissue1(c, ox, oy, r, pn); round1(c, ox, oy - r * 0.24, r * 0.10 * (k === 'g' ? 0.35 + 0.65 * v : 1), 1); // g and c: gametophytes, then egg, tube and sperm
      if(k === 'g'){ for(i = 0; i < 4; i++) pollen(-r * (0.72 - 0.22 * (i % 2)), r * (-0.6 + i * 0.26) + Math.sin(t + i) * 2, r * 0.095, true); } if(k === 'g' && v < 0.05) return; a = k === 'c' ? 1 : v; x = ox - r * 0.10; y = oy - r * 0.78; pollen(mix(-r * 0.5, x, a), mix(-r * 0.6, y, a), r * 0.095, true); if(k === 'c'){ c.strokeStyle = '#E9C25A'; c.lineCap = 'round'; c.lineWidth = r * 0.085; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(ox + r * 0.02, oy - r * 0.62, ox, oy - r * 0.40); c.stroke(); c.lineWidth = r * 0.05; c.strokeStyle = '#FFF3CF'; c.stroke(); for(i = 0; i < 2; i++){ a = 0.35 + 0.4 * i + 0.08 * Math.sin(t * 1.2 + i); ball(c, mix(x, ox, a), mix(y, oy - r * 0.40, a), r * 0.035, '#9A6500'); } }
    }
    function mixc(a, b, t){ return hex(a, b, t); }
    function tissue1(c, ox, oy, r, pn){ c.beginPath(); c.ellipse(ox, oy + r * 0.03, r * 0.30, r * 0.41, 0, 0, 7); c.fillStyle = '#FBE3A0'; c.fill(); c.lineWidth = r * 0.02; c.strokeStyle = '#B98A2E'; c.stroke(); if(pn){ c.save(); c.clip(); for(var i = 0; i < 46; i++){ c.beginPath(); c.arc(ox + (rnd(i, 1) - 0.5) * r * 0.62, oy + (rnd(i, 2) - 0.45) * r * 0.86, r * 0.055, 0, 7); c.strokeStyle = 'rgba(154,101,0,.55)'; c.lineWidth = 1.2; c.stroke(); } c.restore(); } else [[0, 0.02], [0.05, 0.08], [-0.12, 0.32], [0, 0.34], [0.12, 0.32], [-0.13, -0.24], [0.13, -0.24]].forEach(function(q){ ball(c, ox + q[0] * r, oy + q[1] * r, r * 0.035, '#9A6500'); }); }

    /* ---- one cell and its chromosomes. Three kinds stand for one whole set */
    var LEN = [0.42, 0.30, 0.20], COL = ['#2F6FD0', '#D8543F', '#7A48B8', '#1E9A8A'];
    function chrom(c, x, y, r, i, side, dup, rot, a){ var L = r * LEN[i], w = r * 0.085, col = COL[side]; c.save(); if(a != null) c.globalAlpha *= a; c.translate(x, y); c.rotate(rot || 0); c.lineCap = 'round'; var arm = function(dx){ c.beginPath(); c.moveTo(dx * 1.6, -L / 2); c.quadraticCurveTo(dx * 0.3, 0, dx * 1.6, L / 2); c.lineWidth = w + 2; c.strokeStyle = hex(col, '#101820', 0.55); c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.lineWidth = w * 0.3; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); }; if(dup){ arm(-w * 0.62 * dup); arm(w * 0.62 * dup); } else arm(0); ball(c, 0, 0, w * 0.55, hex(col, '#101820', 0.3)); c.restore(); }
    function wall(c, x, y, r, sets, a){ var C = CELL[Math.min(4, sets)]; c.save(); if(a != null) c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r, 0, 7); var q = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, '#FFFFFF'); q.addColorStop(0.55, C[0]); q.addColorStop(1, hex(C[0], C[1], 0.7)); c.fillStyle = q; c.fill(); c.lineWidth = Math.max(2.5, r * 0.055); c.strokeStyle = C[2]; c.stroke(); c.restore(); }
    function homes(sets){ var h = [], j, i; for(j = 0; j < sets; j++) for(i = 0; i < 3; i++){ var q = j * 3 + i, n = sets * 3, a = n > 3 ? q * 2 * PI / n + (q % 2 ? 0.35 : 0) : q * 2.4 + 0.5, d = n > 3 ? q % 2 ? 0.58 : 0.34 : 0.34; h.push({ i: i, side: j, x: Math.cos(a) * d, y: Math.sin(a) * d, rot: q * 1.1 }); } return h; }
    function idle(c, x, y, r, sets, a){ var t = K.reduced() ? 0 : clock; wall(c, x, y, r, sets, a); homes(sets).forEach(function(h, q){ chrom(c, x + (h.x + 0.02 * Math.sin(t * 0.9 + q)) * r, y + (h.y + 0.02 * Math.cos(t * 0.8 + q * 2)) * r, r * 0.86, h.i, h.side, 0, h.rot + 0.08 * Math.sin(t * 0.7 + q), a); }); }
    function twoCells(c, r, d){ var t = K.reduced() ? 0 : clock, ex = r * 0.30, sx = mix(-r * 0.62, ex, d); wall(c, ex, 0, r * 0.52, 1); homes(1).forEach(function(h){ chrom(c, ex + h.x * r * 0.62, h.y * r * 0.62, r * 0.55, h.i, 0, 0, h.rot); }); if(d < 0.98){ if(S.st.sp !== 'pine' && S.st.sp !== 'pea'){ c.save(); c.translate(sx, 0); c.strokeStyle = '#9A6500'; c.lineWidth = r * 0.04; c.beginPath(); for(var j = 0; j <= 14; j++) c.lineTo(-r * 0.24 - j / 14 * r * 0.40, Math.sin(j * 0.55 - t * 8) * r * 0.05 * j / 14); c.stroke(); c.restore(); } wall(c, sx, 0, r * 0.27, 1); homes(1).forEach(function(h){ chrom(c, sx + h.x * r * 0.32, h.y * r * 0.32, r * 0.34, h.i, 1, 0, h.rot); }); } }
    function lerp3(a, b, t){ return a + (b - a) * ease(t); }
    function ph(t, a, b){ return clamp((t - a) / (b - a), 0, 1); }
    function guess(c, x, y, r, a, txt){ c.save(); c.globalAlpha *= a; c.setLineDash([6, 5]); c.lineWidth = 2.5; c.strokeStyle = '#6B7780'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.setLineDash([]); text(c, txt || '?', x, y, r * 1.0, '#6B7780', 'center', 900); c.restore(); }
    /* the dividing cell at time t (0 to 1) */
    function divide(c, r, op, sets, t, pair){
      var H = homes(sets), q;
      if(op === 'fertilization'){ if(pair){ var d = ease(ph(t, 0, 0.55)), m = ph(t, 0.5, 1); if(m < 0.05) twoCells(c, r, d * 0.72); else { wall(c, mix(r * 0.30, 0, ease(m)), 0, r * mix(0.55, 0.82, ease(m)), m > 0.5 ? 2 : 1); var B = homes(2); homes(1).forEach(function(h, i){ var a = B[i], b = B[i + 3], e = ease(m); chrom(c, mix(r * 0.30 + h.x * r * 0.62, a.x * r * 0.82, e), mix(h.y * r * 0.62, a.y * r * 0.82, e), r * mix(0.55, 0.72, e), h.i, 0, 0, mix(h.rot, a.rot, e)); chrom(c, mix(-r * 0.05 + h.x * r * 0.32, b.x * r * 0.82, e), mix(h.y * r * 0.32, b.y * r * 0.82, e), r * mix(0.40, 0.72, e), h.i, 1, 0, mix(h.rot, b.rot, e)); }); } } else { idle(c, r * 0.22, 0, r * 0.66, sets); guess(c, -r * 0.70 + 0.03 * r * Math.sin(t * 40), 0, r * 0.24, Math.min(1, t * 4)); } return; }
      if(op === 'meiosis' && sets === 1){ var w = ph(t, 0.15, 0.45), sh = t > 0.5 && t < 0.95 ? Math.sin(t * 90) * r * 0.012 : 0; wall(c, sh, 0, r * 0.82, 1); H.forEach(function(h, i){ var y = (i - 1) * r * 0.46; chrom(c, sh + lerp3(h.x * r * 0.82, -r * 0.16, w), lerp3(h.y * r * 0.82, y, w), r * 0.72, h.i, 0, ph(t, 0, 0.2), lerp3(h.rot, 0, w)); guess(c, sh + r * 0.24, y, r * 0.13, ph(t, 0.4, 0.55)); }); return; }
      if(op === 'mitosis'){ var l = ph(t, 0.18, 0.42), p = ph(t, 0.46, 0.72), z = ph(t, 0.66, 0.9), n = H.length, R = r * mix(0.82, 0.52, ease(z)), D = r * 0.50 * ease(z); if(z > 0.02){ wall(c, -D, 0, R, sets); wall(c, D, 0, R, sets); } else wall(c, 0, 0, R, sets); H.forEach(function(h, k){ var y = n > 1 ? (k / (n - 1) - 0.5) * r * 1.10 : 0, dup = ph(t, 0, 0.16), s0 = r * mix(0.72, 0.54, ease(p)); if(p <= 0){ chrom(c, lerp3(h.x * r * 0.82, 0, l), lerp3(h.y * r * 0.82, y, l), s0, h.i, h.side, dup, lerp3(h.rot, 0, l)); return; } var f = ph(t, 0.78, 1); [-1, 1].forEach(function(d){ var tx = d * r * 0.50, hx = d * r * 0.50 + h.x * r * 0.56, hy = h.y * r * 0.56; chrom(c, f > 0 ? mix(tx, hx, ease(f)) : d * r * 0.50 * ease(p), f > 0 ? mix(y * 0.72, hy, ease(f)) : mix(y, y * 0.72, ease(p)), s0, h.i, h.side, 0, f * h.rot); }); }); return; }
      // meiosis from two sets (or from more, shown as two)
      var l1 = ph(t, 0.14, 0.32), p1 = ph(t, 0.36, 0.52), z1 = ph(t, 0.46, 0.58), p2 = ph(t, 0.70, 0.84), z2 = ph(t, 0.80, 0.92), D1 = r * 0.48 * ease(z1), D2 = r * 0.42 * ease(z2), R2 = r * mix(mix(0.82, 0.52, ease(z1)), 0.38, ease(z2)); if(z1 < 0.02) wall(c, 0, 0, R2, 2); else [-1, 1].forEach(function(d){ if(z2 < 0.02) wall(c, d * D1, 0, R2, z1 > 0.6 ? 1 : 2); else [-1, 1].forEach(function(e){ wall(c, d * D1, e * D2, R2, 1); }); });
      for(var i = 0; i < 3; i++) for(var j = 0; j < 2; j++){ q = H[j * 3 + i]; var d = (j === 0) === (i !== 1) ? -1 : 1, y0 = (i - 1) * r * 0.42, sz = r * mix(0.72, 0.46, ease(p1)), xx = lerp3(q.x * r * 0.82, d * r * 0.085, l1), yy = lerp3(q.y * r * 0.82, y0, l1); xx = mix(xx, d * r * 0.48, ease(p1)); yy = mix(yy, y0 * 0.62, ease(p1)); if(p2 <= 0) chrom(c, xx, yy, sz, i, j, ph(t, 0, 0.14), lerp3(q.rot, 0, l1)); else [-1, 1].forEach(function(e){ chrom(c, xx + (i - 1) * r * 0.13 * ease(p2), mix(yy, e * r * 0.42, ease(p2)), mix(sz, r * 0.42, ease(p2)), i, j, 0, 0); }); }
    }
    function cellLens(c){
      var st = S.st, L = G.D, r = L.r, run = st.run, k = st.k, ask = st.pic && !done(), n = st.n || X.SPECIES[st.sp].n, sets = X.SETS[k], pair = k === 'c', px = G.nar ? 12.5 : 16; c.save(); c.shadowColor = 'rgba(8,16,24,.45)'; c.shadowBlur = 16 * dpr; c.shadowOffsetY = 4 * dpr; c.beginPath(); c.arc(L.x, L.y, r + 5, 0, 7); c.fillStyle = PAPER; c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.arc(L.x, L.y, r + 2, 0, 7); c.clip(); c.fillStyle = '#EEF3EA'; c.fillRect(L.x - r - 5, L.y - r - 5, 2 * r + 10, 2 * r + 10); c.translate(L.x, L.y);
      var extra = st.pic && st.pic.extra, qs = extra ? 3 : sets, cnt = null, w = null;
      if(ask){ text(c, 'The cell shows', 0, -10, G.nar ? 14 : 17, INK, 'center', 800); text(c, 'after Check', 0, 14, G.nar ? 14 : 17, INK, 'center', 800); }
      else if(run && (run.t < 1 || !run.res.ok || st.u < 0.45)){ var back = !run.res.ok && run.hold > 3.6 ? 1 - (run.hold - 3.6) / 0.6 : 1; c.save(); c.globalAlpha *= clamp(back, 0, 1) * (st.u > 0.25 ? 1 - (st.u - 0.25) / 0.2 : 1); divide(c, r * 0.97, run.op, sets, run.t, pair); c.restore(); if(run.t > 0.9){ w = run.res; cnt = w.stuck ? null : w.sets; } }
      else { var nx = run ? X.SETS[run.res.next] : qs, pr = run ? run.res.next === 'c' : pair && !extra; c.save(); if(run) c.globalAlpha *= clamp((st.u - 0.45) / 0.3, 0, 1); if(pr) twoCells(c, r * 0.97, 0); else idle(c, 0, 0, r * 0.80, nx); c.restore(); cnt = nx; }
      c.restore(); c.beginPath(); c.arc(L.x, L.y, r + 3, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(40,52,60,.55)'; c.stroke(); if(ask) return;
      var it = extra ? 'food store' : { z: 'zygote', s: 'a cell of the ' + (st.sp === 'wolf' ? S.q ? 'body' : 'wolf' : 'sporophyte'), p: 'spore', g: 'a cell of the gametophyte', c: 'egg and sperm' }[run && st.u > 0.45 ? run.res.next : k]; if(w){ it = w.stuck ? w.op === 'meiosis' ? 'no partners to pair with' : 'nothing to join' : w.op === 'mitosis' ? 'two cells' : w.op === 'meiosis' ? 'four cells' : 'one cell'; } else if(run && st.u < 0.45) it = run.op;
      pill(c, it, L.x, L.y - r - 3, w && w.stuck ? '#4A5B66' : INK, 'center', px); if(cnt) pill(c, (cnt === 1 ? '1 set' : cnt + ' sets') + ': ' + cnt * n + ' chromosomes' + (w && w.cells > 1 || !w && pair && !extra && !run ? ' each' : ''), L.x, L.y + r + 3, cnt === 1 ? ONE : cnt === 2 ? TWO : cnt === 3 ? THREE : '#8E2F2F', 'center', px);
    }
    var WHERE = { moss: { s: 'inside the capsule', p: 'on wet soil', g: 'on the leafy tip', c: 'in a film of water', z: 'on the leafy tip' }, fern: { s: 'a case under the leaf', p: 'on wet soil', g: 'on the heart', c: 'in a film of water', z: 'on the heart' }, pine: { s: 'in the cones', p: 'in the cones', g: 'pollen, and an ovule', c: 'the pollen tube', z: 'the seed' }, pea: { s: 'in the flower', p: 'in the flower', g: 'pollen, and an ovule', c: 'the pollen tube', z: 'the seed' }, wolf: { s: 'where eggs or sperm form', c: 'inside the body', z: 'inside the body' } };
    function paint(){
      if(!G) return; var c = cx, g = G, st = S.st, k = st.k, px = g.nar ? 11.5 : 15, m = g.M, ask = st.pic && !done(); if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      habitat(c);
      // the magnifier and its cone
      var fx = g.px + (g.nar ? 18 : 30), fy = { moss: g.gy - g.ph * (k === 's' ? 0.83 : k === 'p' ? 0.03 : 0.49), fern: g.gy - g.ph * (k === 's' ? 0.42 : 0.03), pine: g.gy - g.ph * 0.52, pea: g.gy - g.ph * (k === 'z' ? 0.62 : 0.74), wolf: g.gy - g.ph * 0.25 }[st.sp]; var a = Math.atan2(m.y - fy, m.x - fx), d = Math.hypot(m.x - fx, m.y - fy), b = Math.asin(clamp(m.r / d, 0, 0.99)), kk = Math.sqrt(Math.max(0, d * d - m.r * m.r)); c.save(); c.fillStyle = 'rgba(255,252,241,.50)'; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a - b) * kk, fy + Math.sin(a - b) * kk); c.lineTo(fx + Math.cos(a + b) * kk, fy + Math.sin(a + b) * kk); c.closePath(); c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(fx, fy, 7, 0, 7); c.stroke(); c.shadowColor = 'rgba(8,16,24,.45)'; c.shadowBlur = 14 * dpr; c.shadowOffsetY = 4 * dpr; c.beginPath(); c.arc(m.x, m.y, m.r + 4, 0, 7); c.fillStyle = PAPER; c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.arc(m.x, m.y, m.r, 0, 7); c.clip(); c.translate(m.x, m.y); close(c, m.r); c.restore(); c.beginPath(); c.arc(m.x, m.y, m.r + 1, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(40,52,60,.55)'; c.stroke();
      // a dotted lead from the magnifier to the one cell
      if(!g.nar){ c.save(); c.setLineDash([3, 8]); c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(m.x + m.r + 10, m.y); c.lineTo(g.D.x - g.D.r - 14, g.D.y); c.stroke(); c.restore(); }
      cellLens(c); pill(c, WHERE[st.sp][k], m.x, m.y + m.r + 3, '#5A4A2A', 'center', px);
      // which body is in the picture
      if(!ask){ var bd = bodies(), S0 = X.SPECIES[st.sp], sy = g.gy + (g.nar ? 4 : 22), two = st.sp === 'wolf' || (st.sp === 'moss' ? k === 's' || k === 'p' : bd.s > 0.5); if(st.sp === 'moss'){ if(bd.g > 0.4) pill(c, g.nar ? 'gametophyte' : S0.g + ': gametophyte', g.px, sy, ONE, 'center', px); if(bd.s > 0.4) pill(c, g.nar ? 'sporophyte' : S0.s + ': sporophyte', g.px, g.gy - g.ph * (g.nar ? 0.40 : 0.64), TWO, 'center', px); } else if(two && bd.s > 0.35 && !(S.q && st.sp === 'wolf')) pill(c, st.sp === 'wolf' ? 'one body' : g.nar ? 'sporophyte' : S0.s + ': sporophyte', g.px, sy, TWO, 'center', px); else if(st.sp === 'fern' && bd.s <= 0.5) pill(c, g.nar ? 'gametophyte' : S0.g + ': gametophyte', g.px, sy, ONE, 'center', px); if((st.sp === 'pine' || st.sp === 'pea') && (k === 'g' || k === 'c')) pill(c, g.nar ? 'gametophytes' : 'two tiny gametophytes', m.x, m.y - m.r - 3, ONE, 'center', px); if(st.sp === 'fern' && (k === 'g' || k === 'c')) pill(c, 'under 1 cm wide', m.x, m.y - m.r - 3, ONE, 'center', px); }
    }

    /* ---- words */
    function words(){
      var st = S.st, S0 = X.SPECIES[st.sp], n = st.n || S0.n, w = X.SETS[st.k];
      cv.setAttribute('aria-label', st.pic && !done() ? 'A forest scene from the life of ' + X.GROUP_NAME(st.sp) + '. The cell and its count show after Check.' : 'The life of ' + X.GROUP_NAME(st.sp) + ', at the ' + X.label(st.sp, st.k) + ': ' + (w === 1 ? 'one set' : 'two sets') + ', ' + w * n + ' chromosomes.');
      if(!S.q){ cause.say(st.line || X.before(st.sp, st.k)); say(cause.text()); }
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-lc-op', text: 'Choose what the cell does', side: 'above', at: function(){ if(!G) return [0, 0]; return [G.ops[0], G.ops[1] - 26]; } });
    var tour = K.tour({ key: 'gbi-lc', label: 'Show me how', steps: [
      { id: 'op', text: 'This green plant has one set of chromosomes. How does it make egg and sperm? Pick one and see.', target: function(){ return ops; } },
      { id: 'right', text: 'Find the one that works. The next stop on the round lights up.', target: function(){ return ring; } },
      { id: 'preset-wolf', text: 'Now look at an animal. How many bodies does it have?', target: function(){ return pre.querySelector('[data-id="wolf"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q) preset('moss'); tour.start(true); }
    var ref = el('div', 'lc-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">The words</h3><p><b>Set:</b> one chromosome of each kind. A cell with one set is haploid (<i>n</i>), a cell with two sets diploid (2<i>n</i>). What counts is the number of sets, not how many chromosomes there are.</p><p><b>Sporophyte:</b> the plant body with two sets. It makes spores by meiosis. <b>Gametophyte:</b> the body with one set. It makes egg and sperm by mitosis.</p><p><b>Spore or gamete?</b> A spore grows by itself. A gamete has to join another.</p>' +
        '<h3 class="ls-title-l">Chromosomes in this tool</h3>' + T.dataTable(['Life', 'One set', 'Two sets'], X.ORDER.map(function(id){ var q = X.SPECIES[id]; return [cap(q.full), String(q.n), String(2 * q.n)]; }), 'Counted in real species') +
        '<p>The C-fern and the wolf both have 78 in two sets. The count does not tell you the kind of life.</p><h3 class="ls-title-l">What is simplified</h3><p>Three drawn chromosomes stand for one whole set. Crossing over is left out: matching chromosomes swap pieces before they part in meiosis. The bodies are not to one scale. A moss is a few centimeters tall, a pine tens of meters.</p><p>In the fire moss a plant makes either eggs or sperm. The picture shows both. A fern’s egg is mostly reached by sperm from a neighbor. In the pine and the pea, a part of the parent plant feeds the tiny gametophytes. A pine needs more than a year for one round of cones.</p><p>In the pea’s seed the food store has three sets. That is so in most flowering plants, not in all.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });
    var TESTS = { S: S, G: function(){ return G; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, choose: choose, go: go2, solve: function(w){ S.st.seq = w.slice(); ringHtml(); } }; // read by the checks, never by the page
    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'lc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|mL|MPa|mm|m\/h|m|hours?|days?|weeks?|chromosomes|sets?)\b)/g, '$1\u00A0'); }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'lc-form'), msg = el('div', 'lc-msg'), sol = el('ol', 'lc-sol'), act = el('div', 'lc-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'lc-num', '<span class="lc-lab">Your answer</span><span class="lc-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'lc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'lc-op', '<input type="radio" name="lc-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri lc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'lc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
    s.add('about', el('div', 'lc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__lc = TESTS;
  });
})();
