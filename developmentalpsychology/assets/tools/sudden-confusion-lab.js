/* Sudden Confusion Lab (developmentalpsychology/tools/sudden-confusion-lab.html): docs/tools-v2-sudden-confusion-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: how fast it began and how it swings tell delirium from dementia. One man, one daughter, the same two questions at every
   visit. The student drags along a road of two years whose last three days are stretched, and sees and hears what each visit finds.

   Everything on the picture is read from X.state(P, i) of the stop i under the knob: his posture, the answers, the sky, the rows and
   the line below. The figure eases from one state to the next (A.v), the words change at once.
   Model: DvpMath.suddenConfusionLab. Kit: LevlKit2 on the Tool Studio. People: assets/course/people/ (drawn: scripts/people/drawn). */
(function(){
  'use strict';
  var T = window.DvpTools, M = window.DvpMath, K = window.LevlKit2, X = M && M.suddenConfusionLab;
  if(!T || !X) return;
  var SLUG = 'sudden-confusion-lab', esc = T.esc, PI = Math.PI, LAST = X.LAST;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea, in both themes: green blue follows a question, plum recent memory, ochre mood, brick red "now"
  var ATT = '#0E7480', MEM = '#6B3A8A', MOOD = '#94600F', NOW = '#A8261C', INK = '#2A2233', SLATE = '#3E4C5A';
  var ROWS = [['att', 'Follows a question', ATT, '#A9DBE0'], ['mem', 'Remembers Sunday', MEM, '#D6BFE6'], ['mood', 'Mood', MOOD, '#EFD49C']];

  /* ================================================================ the older man, from the drawn cast: head, trunk and legs apart, so he can lean, nod and doze */
  var LOOKS = [{}, { shirt: [0.52, 0.72, 0.56], skin: [0.72, 0.62, 0.56], hair: 0.8 }, { shirt: [0.86, 0.5, 0.44], skin: [1, 1, 1], hair: 1.08 }, { shirt: [0.62, 0.54, 0.8], skin: [0.5, 0.4, 0.36], hair: 0.92 }, { shirt: [0.86, 0.74, 0.46], skin: [0.88, 0.78, 0.68], hair: 0.7 }, { shirt: [0.62, 0.68, 0.72], skin: [0.6, 0.5, 0.45], hair: 1 }];
  var IMG = {}, PARTS = {}, onArt = function(){};
  function img(n){ if(!IMG[n]){ var i = new Image(), sc = document.querySelector('script[src*="scene-fx"]'); i.src = (sc ? sc.src.replace(/scene-fx\.js.*$/, '') : '../../assets/course/') + 'people/cast-' + n + '.webp'; i.onload = function(){ onArt(); }; IMG[n] = i; } return IMG[n].complete && IMG[n].naturalWidth ? IMG[n] : null; }
  function headPath(c){ c.beginPath(); c.moveTo(36, 84); c.lineTo(90, 84); c.lineTo(90, 128); c.lineTo(80, 133); c.lineTo(70, 134); c.lineTo(60, 131.5); c.lineTo(52, 127); c.lineTo(47, 124); c.lineTo(36, 122); c.closePath(); }
  function parts(look){
    if(PARTS[look]) return PARTS[look]; var im = img('adultold'); if(!im) return null; var L = LOOKS[look] || LOOKS[0], out = {};
    function frame(n){ var o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true }); o.width = 205; o.height = 330; c.drawImage(im, n * 205, 0, 205, 330, 0, 0, 205, 330); var d = c.getImageData(0, 0, 205, 330), a = d.data, i, x, y; for(i = 0; i < a.length; i += 4){ if(!a[i + 3]) continue; x = i / 4 % 205; y = Math.floor(i / 4 / 205); var r = a[i], g = a[i + 1], b = a[i + 2], l = (r + g + b) / 3; if(L.shirt && y > 118 && y < 226 && b - r > 34){ var q = Math.min(255, l * 1.22); a[i] = Math.min(255, q * L.shirt[0] * 1.2); a[i + 1] = Math.min(255, q * L.shirt[1] * 1.2); a[i + 2] = Math.min(255, q * L.shirt[2] * 1.2); } else if(L.skin && r - b > 22 && y < 230){ a[i] = r * L.skin[0]; a[i + 1] = g * L.skin[1]; a[i + 2] = b * L.skin[2]; } else if(L.hair && y < 128 && Math.abs(r - b) < 24 && l > 90){ a[i] = Math.min(255, r * L.hair); a[i + 1] = Math.min(255, g * L.hair); a[i + 2] = Math.min(255, b * L.hair); } } c.putImageData(d, 0, 0); return o; }
    function cut(src, f, jeans){ var o = document.createElement('canvas'), c = o.getContext('2d', { willReadFrequently: true }); o.width = 205; o.height = 330; c.drawImage(src, 0, 0); f(c); if(jeans != null){ var d = c.getImageData(0, 0, 205, 330), a = d.data; for(var i = 0; i < a.length; i += 4){ var y = Math.floor(i / 4 / 205), l = (a[i] + a[i + 1] + a[i + 2]) / 3, blue = a[i + 2] >= a[i] - 4, isJ = y > 211 && l < 112 && blue && a[i + 2] - a[i] < 40 || y > 228; if(jeans ? !isJ : isJ) a[i + 3] = 0; } c.putImageData(d, 0, 0); } return o; }
    var sit = frame(3), book = frame(5), noHead = function(c){ c.save(); c.globalCompositeOperation = 'destination-out'; headPath(c); c.fill(); c.restore(); };
    out.sit = cut(sit, noHead, false); out.chair = cut(sit, function(q){ noHead(q); q.clearRect(0, 229, 205, 110); }); out.book = cut(book, function(q){ noHead(q); q.save(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.moveTo(58, 84); q.lineTo(100, 84); q.lineTo(100, 141); q.lineTo(74, 139); q.lineTo(60, 133); q.closePath(); q.fill(); q.restore(); }, false); out.lie = cut(sit, function(q){ noHead(q); q.clearRect(88, 150, 117, 90); q.clearRect(0, 212, 205, 118); }, false); out.legs = cut(sit, noHead, true); out.head = cut(sit, function(c){ c.save(); c.globalCompositeOperation = 'destination-in'; headPath(c); c.fill(); c.restore(); });
    var s1 = L.skin || [1, 1, 1]; out.lid = 'rgb(' + [222 * s1[0], 170 * s1[1], 138 * s1[2]].map(Math.round).join(',') + ')'; return (PARTS[look] = out);
  }
  /* hip at (x, y), h his standing height. v: { lean (back, radians), nod, lid 0 to 1, arms 0 in the lap to 1 raised, breath, turn }. legs: draw them (chair) */
  function man(c, look, x, y, h, v, legs){
    var p = parts(look), k = h / 299.5; if(!p) return; c.save(); c.translate(x, y); c.imageSmoothingQuality = 'high';
    if(legs) c.drawImage(p.legs, -55 * k, -230 * k, 205 * k, 330 * k);
    c.rotate(-v.lean); c.scale(1, 1 + v.breath * 0.012); if(v.arms < 1){ var ly = legs ? 0 : clamp((v.lean - 0.4) / 0.14, 0, 1), ga = c.globalAlpha; if(ly > 0) c.drawImage(p.lie, -55 * k, -230 * k, 205 * k, 330 * k); if(ly < 1){ c.globalAlpha = ga * (1 - ly); c.drawImage(legs ? p.chair : p.sit, -55 * k, -230 * k, 205 * k, 330 * k); c.globalAlpha = ga; } } if(v.arms > 0){ c.globalAlpha *= v.arms; c.drawImage(p.book, -55 * k, -230 * k, 205 * k, 330 * k); c.globalAlpha /= v.arms; }
    c.translate(5 * k, -101 * k); c.rotate(v.nod); c.translate(-60 * k, -129 * k); c.drawImage(p.head, 0, 0, 205 * k, 330 * k);
    if(v.lid > 0.05){ [[70.6, 113.2, 3.6], [78.2, 113.4, 2.4]].forEach(function(e){ c.fillStyle = p.lid; c.beginPath(); c.ellipse(e[0] * k, (e[1] - 1.6 + 1.6 * v.lid) * k, e[2] * k, 2.5 * v.lid * k, 0.06, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,40,30,.75)'; c.lineWidth = 0.7 * k; c.beginPath(); c.moveTo((e[0] - e[2] * 0.9) * k, (e[1] + 0.4 + 0.7 * v.lid) * k); c.quadraticCurveTo(e[0] * k, (e[1] + 1.3 + v.lid) * k, (e[0] + e[2] * 0.9) * k, (e[1] + 0.4 + 0.7 * v.lid) * k); c.stroke(); }); }
    c.restore();
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { P: X.CASES.slow, i: 0, look: 0, id: 'slow', seen: 0 }, S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', BG = {};
    var A = { v: null, seen: 0, ward: 0, daughter: 1, sky: null }, play = 0;

    /* ---- the stage */
    var WHY = 'How fast did it begin, and does it swing within a day?';
    var stage = el('div', 'sc-stage'), head = K.head({ purpose: WHY, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pre = el('div', 'sc-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Five ways these two years could have gone');
    X.ORDER.forEach(function(id){ var b = el('button', 'sc-p', '<span class="sc-long">' + X.CASES[id].label + '</span><span class="sc-short">' + X.CASES[id].short + '</span>'); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-label', X.CASES[id].label); b.addEventListener('click', function(){ preset(id); }); pre.appendChild(b); });
    var bar = el('div', 'sc-bar'), bPlay = el('button', 'sc-b is-main', K.icon('play') + '<span>Play</span>'); bPlay.type = 'button'; bPlay.addEventListener('click', function(){ togglePlay(); }); bar.appendChild(bPlay);
    var row = el('div', 'sc-row'); row.appendChild(pre); row.appendChild(bar);
    var scene = el('div', 'sc-scene', '<svg class="sc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'What this visit shows' }), why = el('div', 'sc-why'); why.appendChild(cause.el);
    var note = el('p', 'sc-note', '<b>In real life, sudden confusion needs medical care right away:</b> call 911 or your local emergency number. This is a study tool. It cannot check you or anyone else.');
    var below = el('div', 'sc-below'); below.hidden = true; var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, row, scene, below, why, note, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- the road */
    var kT = K.drag(layer, { key: 'dvp-sc-time', label: 'Time of the visit', min: 0, max: LAST, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.clock(v).text; }, onInput: function(v){ stop(); first(); go2(v); if(S.q && S.q.touched) S.q.touched(); if(v > X.WEEKS) tour.did('road'); if(v >= X.HOURS + 5) tour.did('days'); } });
    function go2(v){ var st = S.st; st.i = v; if(v > st.seen) st.seen = v; words(); wake(); }
    function preset(id){ stop(); first(); EX.id = id; EX.P = X.CASES[id]; EX.i = EX.seen = LAST; A.seen = K.reduced() ? LAST : 0; A.sweep = true; kT.value(LAST); mark(); if(K.reduced()) fade(); words(); tour.did('case'); wake(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function mark(){ [].forEach.call(pre.children, function(b){ var on = b.dataset.id === EX.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function first(){ cue.hide(true); }
    var STOPS = [0, 12, 21, 27, 33, 38, 42, 45, 51, 54, 57, 63, 69];
    function togglePlay(){ first(); if(K.reduced()){ var n = STOPS.filter(function(x){ return x > S.st.i; })[0]; if(n == null) n = 0; kT.value(n); go2(n); fade(); btnPlay(); return; } if(play){ stop(); return; } if(S.st.i >= LAST) S.st.i = 0; play = 1; A.pi = S.st.i; btnPlay(); wake(); T.event('developmentalpsychology-tool-use', { tool: SLUG, what: 'play' }); }
    function stop(){ if(play){ play = 0; btnPlay(); } }
    function btnPlay(){ var t = K.reduced() ? (S.st.i >= LAST ? 'Again' : 'Next visit') : play ? 'Pause' : 'Play'; bPlay.innerHTML = K.icon(play ? 'pause' : 'play') + '<span>' + t + '</span>'; bPlay.setAttribute('aria-label', t === 'Play' ? 'Play the two years' : t); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, up = vw >= 1000 || vh <= 540 && vw >= 700, home = up || S.q ? row : layer.el; if(bar.parentNode !== home) home.appendChild(bar); if(vw >= 1000){ scene.style.height = ''; return; }
      if(vh <= 540 && vw >= 640){ scene.style.height = clamp(vh - 84, 300, 420) + 'px'; return; }
      if(S.q){ scene.style.height = (S.q.p.four ? (ph ? 330 : 380) : ph ? 520 : 600) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 90 : 120)), ph ? 540 : 600, ph ? 620 : 820) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, low = H < 400, side = W >= 880 || low && W >= 600, four = !!(S.q && S.q.p.four), g = { W: W, H: H, nar: nar, side: side, four: four };
      if(!four){
        g.rh = nar ? 25 : low ? 16 : H < 470 ? 24 : 31; g.lab = nar ? 0 : 172; g.px0 = nar ? 18 : g.lab + 20; g.px1 = W - (nar ? 18 : 34); g.ph = g.rh * 3 + (nar ? 74 : low ? 66 : 78); g.py = H - g.ph; g.roadY = H - (low ? 34 : 40); g.room = g.py;
        g.base = g.room - (nar ? 26 : 22); var top = side ? 34 : (nar ? 176 : 188); g.h = Math.min((g.base - top) / 0.86, side ? W * 0.36 : nar ? W * 0.82 : W * 0.56, 430); g.hx = side ? Math.max(W * 0.1, 60) + g.h * 0.34 : nar ? 6 + g.h * 0.33 : 30 + g.h * 0.36; g.hy = g.base - g.h * 0.33;
        g.dx = side ? g.hx + Math.max(g.h * 1.28, low ? Math.min(410, W * 0.5) : g.h * 0.5 + 240) : Math.min(W - g.h * 0.24, g.hx + g.h * 1.06); g.dh = g.h * 0.94;
        g.win = side ? [Math.min(W - 300, g.dx + g.h * 0.34), 44, 0, 0] : [W * 0.5, nar ? 206 : 196, 0, 0]; if(side){ g.win[2] = Math.min(330, W - g.win[0] - 40); g.win[3] = Math.min(g.room * 0.56, g.win[2] * 0.82); } else { g.win[2] = W * 0.36; g.win[3] = Math.min(g.base - g.h * 0.62 - g.win[1], W * 0.3); }
        kT.place([g.px0, g.roadY, g.px1, g.roadY]);
      }
      G = g; BG = {}; kT.hide(four); sync(); paint(); if(cue.active()) cue.place();
    }
    function sync(){ var on = !S.q || S.q.p.make && !S.q.done || S.q.p.P; kT.hide(!on || !!(S.q && S.q.p.four)); kT.value(S.st.i); mark(); btnPlay(); }
    function xi(i){ return G.px0 + (G.px1 - G.px0) * i / LAST; }

    /* ================================================================ motion */
    var raf = 0, last = 0, now0 = 0, seen = true, idle = 0;
    function target(st){ // posture for a state
      var x = X.state(st.P, st.i), w = x.wake, low = clamp((60 - x.mood) / 40, 0, 1) * (x.sudden ? 0 : 1), bed = x.bed, slow = clamp((86 - x.mem) / 60, 0, 1), v = { lean: bed ? 0.36 : 0.06, nod: 0.02, lid: 0, arms: 0, bed: bed ? 1 : 0, ward: x.place === 'ward' ? 1 : 0, girl: x.asleep && x.place === 'home' ? 0 : 1, fear: 0, night: x.clock.part === 'hour' ? darkness(x.clock.hour) : 0 };
      if(w < 0){ v.lean = mix(v.lean, 0.86, -w); v.nod = mix(0.02, 0.36, -w); v.lid = clamp(-w * 1.25 - 0.1, 0, 0.96); } else if(w > 0){ v.lean = mix(v.lean, -0.1, w); v.arms = w > 0.4 ? 1 : 0; v.fear = w; v.nod = mix(0.02, -0.06, w); }
      if(low){ v.nod = mix(v.nod, 0.34, low); v.lid = Math.max(v.lid, 0.45 * low); v.lean = mix(v.lean, -0.04, low * (bed ? 0 : 1)); } if(!x.sudden && !low) v.nod += 0.05 * slow;
      if(x.asleep){ v.lean = 1.02; v.nod = 0.1; v.lid = 1; v.arms = 0; } return v;
    }
    function darkness(h){ return h >= 21 || h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h >= 18 ? (h - 18) / 3 : 0; }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function settle(){ A.v = target(S.st); A.seen = S.st.seen; }
    function wake(){ idle = 0; if(K.reduced()){ if(!(S.q && S.q.p.four)) settle(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ settle(); paint(); return; }
      var dt = last ? Math.min(0.2, (t - last) / 1000) : 0.016; last = t; now0 += dt; idle += dt; var st = S.st;
      if(!G.four){
        if(play){ idle = 0; A.pi += dt * (A.pi < X.WEEKS ? 7 : A.pi < X.HOURS ? 6 : 2.6); if(A.pi >= LAST){ A.pi = LAST; play = 0; btnPlay(); } var n = Math.floor(A.pi); if(n !== st.i){ kT.value(n); go2(n); } }
        if(!A.v) settle(); var g = target(st), k = 1 - Math.exp(-dt / 0.14); Object.keys(g).forEach(function(q){ A.v[q] = Math.abs(g[q] - A.v[q]) < 0.002 ? g[q] : mix(A.v[q], g[q], k); });
        if(A.seen < st.seen){ idle = 0; A.seen = Math.min(st.seen, A.seen + dt * (A.sweep ? 46 : 400)); if(A.seen >= st.seen) A.sweep = false; } else A.seen = st.seen;
      }
      if(idle < 1.2 || (tick.odd = !tick.odd)) paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function lines(c, t, w, px, wt){ c.font = (wt || 800) + ' ' + px + 'px ' + font; var L = [''], i = 0; t.split(' ').forEach(function(q){ var n = L[i] ? L[i] + ' ' + q : q; if(c.measureText(n).width > w && L[i]) L[++i] = q; else L[i] = n; }); return L; }
    function lin(c, y0, y1, a){ var g = c.createLinearGradient(0, y0, 0, y1); a.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function pill(c, t, x, y, col, al, px){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.4, h = px * 1.8, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 4, G.W - w - 4); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(t, x0 + px * 0.7, y + 0.6); return x0 + w; }

    /* the two rooms, painted once: his living room, and a hospital room. The window is a hole that shows the sky */
    function room(ward){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.room, b = G.base, i, w = G.win, fl = b - G.h * 0.1; v.width = Math.ceil(W * dpr); v.height = Math.ceil(H * dpr); c.scale(dpr, dpr);
      if(ward){ c.fillStyle = lin(c, 0, fl, [[0, '#E6F0F0'], [1, '#CFE1E1']]); c.fillRect(0, 0, W, fl); c.fillStyle = lin(c, fl * 0.62, fl, [[0, '#A9C9C8'], [1, '#97BBBB']]); c.fillRect(0, fl * 0.66, W, fl * 0.34); c.fillStyle = '#F4FAF9'; c.fillRect(0, fl * 0.66 - 5, W, 6); c.fillStyle = 'rgba(255,255,255,.35)'; for(i = 0; i < W; i += 130) c.fillRect(i, fl * 0.66, 2, fl * 0.34); c.fillStyle = lin(c, fl, H, [[0, '#C3CDD0'], [1, '#DDE4E5']]); c.fillRect(0, fl, W, H - fl); c.fillStyle = '#7E9A9B'; c.fillRect(0, fl - 6, W, 7); }
      else { c.fillStyle = lin(c, 0, fl, [[0, '#F6E9D2'], [1, '#EBD5B4']]); c.fillRect(0, 0, W, fl); c.fillStyle = 'rgba(178,120,70,.14)'; for(i = 0; i < W; i += 38){ c.fillRect(i, 0, 15, fl); } for(i = 0; i < W / 38; i++) for(var j = 0; j < 9; j++){ c.fillStyle = 'rgba(150,90,60,.2)'; c.beginPath(); c.arc(i * 38 + 27, 20 + j * 46 + (i % 2) * 23, 2.6, 0, 7); c.fill(); } c.fillStyle = lin(c, fl, H, [[0, '#A97B53'], [1, '#C79A70']]); c.fillRect(0, fl, W, H - fl); c.strokeStyle = 'rgba(80,45,20,.25)'; c.lineWidth = 1; for(i = 1; i < 6; i++){ var yy = fl + (H - fl) * Math.pow(i / 6, 1.3); c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); } c.fillStyle = '#FBF3E4'; c.fillRect(0, fl - 9, W, 10); c.fillStyle = 'rgba(120,45,50,.75)'; c.beginPath(); c.ellipse((G.hx + G.dx) / 2 + 10, b + 3, Math.abs(G.dx - G.hx) * 0.72, 17, 0, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(245,215,160,.8)'; c.beginPath(); c.ellipse((G.hx + G.dx) / 2 + 10, b + 3, Math.abs(G.dx - G.hx) * 0.66, 13, 0, 0, 7); c.stroke(); }
      // things on the wall behind him
      var fx = G.hx - G.h * 0.3, k = G.h / 380;
      if(!ward && G.side){ [[G.hx - G.h * 0.27 - 74, 74, 54, 68], [G.hx - G.h * 0.27 - 84, 160, 66, 50]].forEach(function(p, n){ c.fillStyle = '#7A5230'; round(c, p[0], p[1], p[2], p[3], 3); c.fill(); c.fillStyle = n ? '#CFE3EC' : '#F0E3CB'; c.fillRect(p[0] + 6, p[1] + 6, p[2] - 12, p[3] - 12); if(n){ c.fillStyle = '#7FA6B8'; c.fillRect(p[0] + 6, p[1] + p[3] * 0.55, p[2] - 12, p[3] * 0.45 - 6); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(p[0] + 30, p[1] + 32); c.lineTo(p[0] + 30, p[1] + 14); c.lineTo(p[0] + 46, p[1] + 32); c.fill(); } else { [[0.36, '#5B7FA6', 9], [0.62, '#A6574E', 8]].forEach(function(q){ c.fillStyle = q[1]; c.beginPath(); c.arc(p[0] + p[2] * q[0], p[1] + 60, 11, PI, 0); c.fill(); c.fillStyle = '#E8B995'; c.beginPath(); c.arc(p[0] + p[2] * q[0], p[1] + 40, q[2], 0, 7); c.fill(); }); } }); }
      if(ward){ // rail with a small light and sockets
        c.fillStyle = '#F7FBFB'; round(c, fx - 8 * k, Math.max(52, b - G.h * 0.94), 190 * k, 20 * k, 6); c.fill(); c.strokeStyle = '#8FAEB0'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#8FAEB0'; for(i = 0; i < 4; i++){ c.beginPath(); c.arc(fx + (70 + i * 24) * k, Math.max(52, b - G.h * 0.94) + 10 * k, 4.5 * k, 0, 7); c.fill(); }
      }
      // the window: a hole, a frame, a curtain
      c.clearRect(w[0], w[1], w[2], w[3]); c.lineWidth = 9; c.strokeStyle = ward ? '#F7FBFB' : '#FBF3E4'; c.strokeRect(w[0], w[1], w[2], w[3]); c.lineWidth = 1.5; c.strokeStyle = 'rgba(60,60,70,.35)'; c.strokeRect(w[0] - 4.5, w[1] - 4.5, w[2] + 9, w[3] + 9); c.lineWidth = 6; c.strokeStyle = ward ? '#F7FBFB' : '#FBF3E4'; c.beginPath(); c.moveTo(w[0] + w[2] / 2, w[1]); c.lineTo(w[0] + w[2] / 2, w[1] + w[3]); c.stroke(); c.fillStyle = ward ? '#EAF2F2' : '#EAD9BC'; c.fillRect(w[0] - 14, w[1] + w[3] + 4, w[2] + 28, 9);
      [0, 1].forEach(function(q){ var x = q ? w[0] + w[2] + 6 : w[0] - 6, d = q ? -1 : 1, cw = w[2] * 0.15, ch = w[3] + 26; c.fillStyle = ward ? '#7FB0B4' : '#A6574E'; c.beginPath(); c.moveTo(x - d * 14, w[1] - 14); c.lineTo(x + d * cw, w[1] - 14); c.quadraticCurveTo(x + d * cw * 0.8, w[1] + ch * 0.5, x + d * cw * 0.2, w[1] + ch); c.lineTo(x - d * 14, w[1] + ch); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 2; for(i = 1; i < 4; i++){ c.beginPath(); c.moveTo(x - d * 14 + d * (cw + 14) * i / 4, w[1] - 13); c.quadraticCurveTo(x + d * cw * 0.1 * i, w[1] + ch * 0.5, x - d * 14 + d * (cw * 0.2 + 14) * i / 4, w[1] + ch); c.stroke(); } }); c.fillStyle = ward ? '#5E8C90' : '#7A3B34'; c.fillRect(w[0] - 26, w[1] - 20, w[2] + 52, 7);
      return v;
    }
    /* outside: the hour of the day in the last days, the season in the months before */
    function outside(c, ck, dark){
      var w = G.win, x = w[0], y = w[1], W = w[2], H = w[3], h = ck.hour, dusk = ck.part === 'hour' ? clamp(1 - Math.abs(h - 19) / 2.6, 0, 1) + clamp(1 - Math.abs(h - 6.5) / 1.8, 0, 1) : 0, i; c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip();
      var top = hex(hex('#5FA8DC', '#101B3E', dark), '#5B5C9A', dusk * 0.5), bot = hex(hex('#CFEAF6', '#2A3866', dark), '#F6A96B', dusk * 0.85); c.fillStyle = lin(c, y, y + H, [[0, top], [1, bot]]); c.fillRect(x, y, W, H);
      if(dark > 0.4){ for(i = 0; i < 26; i++){ c.fillStyle = 'rgba(255,255,255,' + (dark - 0.35) * (0.4 + rnd(i, 3) * 0.6 * (0.7 + 0.3 * Math.sin(now0 * 1.5 + i))) + ')'; c.beginPath(); c.arc(x + rnd(i, 1) * W, y + rnd(i, 2) * H * 0.6, 0.7 + rnd(i, 4), 0, 7); c.fill(); } }
      var a = ck.part === 'hour' ? (h >= 6 && h <= 20 ? (h - 6) / 14 : ((h + 24 - 20) % 24) / 10) : 0.5, sx = x + W * (0.08 + 0.84 * a), sy = y + H * (0.62 - 0.46 * Math.sin(PI * clamp(a, 0, 1))), sun = h >= 6 && h <= 20; c.fillStyle = sun ? hex('#FFE08A', '#FF9A4D', dusk) : '#F3F0DC'; c.globalAlpha = 0.22; c.beginPath(); c.arc(sx, sy, W * 0.13, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(sx, sy, W * (sun ? 0.065 : 0.05), 0, 7); c.fill(); if(!sun){ c.fillStyle = top; c.beginPath(); c.arc(sx + W * 0.024, sy - W * 0.012, W * 0.043, 0, 7); c.fill(); }
      for(i = 0; i < 3; i++){ var cw = W * (0.22 + i * 0.05), xx = x + ((rnd(i, 7) * W * 1.6 + (K.reduced() ? 0 : now0) * (3 + i)) % (W * 1.6)) - W * 0.3, yc = y + H * (0.16 + i * 0.13); c.fillStyle = 'rgba(255,255,255,' + mix(0.85, 0.14, dark) + ')'; [[0, 0, 0.3], [0.32, -0.1, 0.36], [0.7, 0, 0.28]].forEach(function(b){ c.beginPath(); c.ellipse(xx + b[0] * cw, yc + b[1] * cw, b[2] * cw, b[2] * cw * 0.5, 0, 0, 7); c.fill(); }); }
      // a hill and the tree by the house, through the year
      var m = ck.season, snow = clamp(1 - Math.min(Math.abs(m - 0.5), Math.abs(m - 12.5)) / 1.6, 0, 1), leaf = m < 3 || m > 11 ? 0 : m < 5 ? (m - 3) / 2 : m > 9.8 ? clamp(1 - (m - 9.8) / 1.2, 0.05, 1) : 1, fall = clamp((m - 8.2) / 1.2, 0, 1); var gr = hex(hex(hex('#79B35A', '#B9A55E', fall * 0.7), '#F4F8FB', snow), '#18233F', dark * 0.72); c.fillStyle = gr; c.beginPath(); c.moveTo(x, y + H); c.lineTo(x, y + H * 0.8); c.quadraticCurveTo(x + W * 0.45, y + H * 0.62, x + W, y + H * 0.84); c.lineTo(x + W, y + H); c.fill();
      var tx = x + W * 0.74, ty = y + H * 0.86, th = H * 0.5, tr = hex('#6B4A33', '#141A2E', dark * 0.75); c.strokeStyle = tr; c.lineCap = 'round'; c.lineWidth = th * 0.09; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx, ty - th * 0.45); c.stroke(); c.lineWidth = th * 0.045; [[-0.3, 0.78], [0.3, 0.8], [-0.1, 0.98], [0.14, 0.95], [-0.34, 0.6], [0.35, 0.62]].forEach(function(q){ c.beginPath(); c.moveTo(tx, ty - th * 0.38); c.quadraticCurveTo(tx + q[0] * th * 0.4, ty - th * 0.6, tx + q[0] * th, ty - th * q[1]); c.stroke(); });
      if(leaf > 0.03){ var lc = hex(hex('#4E9A47', '#D9822B', fall), '#131C33', dark * 0.7), sw = K.reduced() ? 0 : Math.sin(now0 * 0.8) * th * 0.012; for(i = 0; i < 34; i++){ if(rnd(i, 21) > leaf) continue; var an = rnd(i, 22) * 6.28, rr = Math.sqrt(rnd(i, 23)) * th * 0.42; c.fillStyle = hex(lc, i % 2 ? '#FFFFFF' : '#000000', 0.09); c.beginPath(); c.arc(tx + sw * (1 + i % 3) + Math.cos(an) * rr, ty - th * 0.82 + Math.sin(an) * rr * 0.72, th * 0.12, 0, 7); c.fill(); } }
      if(snow > 0.4 && !K.reduced()) for(i = 0; i < 30; i++){ c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x + ((rnd(i, 31) * W + Math.sin(now0 + i) * 6) % W), y + ((rnd(i, 32) + now0 * 0.12 * (0.6 + rnd(i, 33))) % 1) * H, 1.6, 0, 7); c.fill(); }
      c.restore();
    }
    function chairFor(c, x, b, h, col, flip){ // a wooden visitor's chair
      c.save(); c.translate(x, b); if(flip) c.scale(-1, 1); c.fillStyle = hex(col, '#000000', 0.25); c.fillRect(-0.14 * h, -0.3 * h, 0.03 * h, 0.3 * h); c.fillRect(0.1 * h, -0.3 * h, 0.03 * h, 0.3 * h); c.fillStyle = col; round(c, -0.17 * h, -0.325 * h, 0.33 * h, 0.05 * h, 4); c.fill(); round(c, -0.19 * h, -0.66 * h, 0.04 * h, 0.38 * h, 4); c.fill(); c.restore();
    }
    function armchair(c, front){ var h = G.h, x = G.hx, b = G.base, col = '#3F6B63', dk = '#2C4F49', lt = '#56877E';
      if(!front){ c.fillStyle = 'rgba(40,20,10,.22)'; c.beginPath(); c.ellipse(x + 0.04 * h, b, 0.34 * h, 0.03 * h, 0, 0, 7); c.fill(); c.fillStyle = lin(c, b - 0.8 * h, b, [[0, lt], [1, dk]]); round(c, x - 0.27 * h, b - 0.8 * h, 0.26 * h, 0.76 * h, 0.07 * h); c.fill(); c.fillStyle = col; round(c, x - 0.25 * h, b - 0.3 * h, 0.44 * h, 0.24 * h, 0.04 * h); c.fill(); c.fillStyle = '#5A3A22'; c.fillRect(x - 0.22 * h, b - 0.06 * h, 0.04 * h, 0.06 * h); c.fillRect(x + 0.12 * h, b - 0.06 * h, 0.04 * h, 0.06 * h); }
      else { c.fillStyle = lin(c, b - 0.45 * h, b - 0.04 * h, [[0, lt], [0.3, col], [1, dk]]); round(c, x - 0.26 * h, b - 0.42 * h, 0.27 * h, 0.09 * h, 0.045 * h); c.fill(); round(c, x - 0.25 * h, b - 0.36 * h, 0.2 * h, 0.31 * h, 0.03 * h); c.fill(); }
    }
    function bed(c, front, v, ward, hx, base, h, col){ // side view, his head on the left
      var y = base - 0.27 * h, L = hx - 0.36 * h, R = hx + 0.72 * h, ba = Math.max(v.lean, 0.3) + 0.1, fr = ward ? '#8FA3AD' : '#7A4E2C', fd = ward ? '#6C818C' : '#5E3A1F';
      if(!front){
        c.fillStyle = 'rgba(30,30,40,.2)'; c.beginPath(); c.ellipse((L + R) / 2, base, (R - L) * 0.52, 0.03 * h, 0, 0, 7); c.fill();
        c.fillStyle = fr; round(c, L - 0.03 * h, y - 0.24 * h, 0.035 * h, 0.5 * h, 4); c.fill(); round(c, R, y - 0.12 * h, 0.035 * h, 0.38 * h, 4); c.fill(); c.fillStyle = fd; c.fillRect(L, y + 0.07 * h, R - L, 0.05 * h); if(ward) [L + 0.05 * h, R - 0.08 * h].forEach(function(x){ c.fillStyle = '#4A5A64'; c.fillRect(x, y + 0.12 * h, 0.018 * h, 0.12 * h); c.beginPath(); c.arc(x + 0.009 * h, base - 0.022 * h, 0.022 * h, 0, 7); c.fill(); });
        c.fillStyle = '#F4F1EA'; round(c, L, y, R - L, 0.085 * h, 0.03 * h); c.fill(); c.strokeStyle = 'rgba(80,80,90,.3)'; c.lineWidth = 1.2; c.stroke();
        c.save(); c.translate(hx - 0.02 * h, y + 0.035 * h); c.rotate(-ba); c.fillStyle = '#EAE6DD'; round(c, -0.09 * h, -0.56 * h, 0.075 * h, 0.58 * h, 0.03 * h); c.fill(); c.stroke(); c.fillStyle = lin(c, -0.58 * h, -0.34 * h, [[0, '#FFFFFF'], [1, '#E3E8EE']]); round(c, -0.07 * h, -0.58 * h, 0.1 * h, 0.24 * h, 0.05 * h); c.fill(); c.stroke(); c.restore();
      } else { // the blanket over his legs; a restless night pushes it down
        var up = v.fear || 0, ly = clamp((v.lean - 0.36) / 0.3, 0, 1), d = mix(mix(0.085, 0.06, up), 0.17, ly) * h, hy = base - 0.31 * h, sn = Math.sin(v.lean), cs = Math.cos(v.lean), pt = function(a, e){ return [hx + a * h * cs - (d + e * h) * sn, hy - a * h * sn - (d + e * h) * cs]; }, B = pt(-0.13, -0.01), F = pt(0.125, 0.01), mid = pt(0.02, 0.035), c1 = col || (ward ? '#9CC3D6' : '#B4636B'), wob = K.reduced() ? 0 : Math.sin(now0 * 5) * up * 0.008 * h, kn = (0.15 + up * 0.05) * h; c.beginPath(); c.moveTo(B[0], B[1]); c.quadraticCurveTo(mid[0], mid[1], F[0], F[1]); c.bezierCurveTo(F[0] + 0.07 * h, F[1] + 0.03 * h, hx + 0.22 * h, y - kn - 0.02 * h + wob, hx + 0.32 * h, y - kn + wob); c.bezierCurveTo(hx + 0.42 * h, y - 0.11 * h, hx + 0.5 * h, y - 0.06 * h, hx + 0.58 * h, y - 0.075 * h); c.quadraticCurveTo(hx + 0.64 * h, y - 0.115 * h, hx + 0.68 * h, y - 0.03 * h); c.lineTo(hx + 0.71 * h, y + 0.11 * h); c.quadraticCurveTo(hx + 0.3 * h, y + 0.14 * h, hx - 0.1 * h, y + 0.075 * h); c.quadraticCurveTo(hx - 0.17 * h, y, B[0], B[1]); c.closePath(); c.fillStyle = lin(c, y - 0.18 * h, y + 0.13 * h, [[0, hex(c1, '#FFFFFF', 0.35)], [0.5, c1], [1, hex(c1, '#1E2A3A', 0.22)]]); c.fill(); c.lineWidth = 1.4; c.strokeStyle = hex(c1, '#1E2A3A', 0.4); c.stroke();
        c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 0.012 * h; for(var i = 0; i < 5; i++){ c.beginPath(); c.moveTo(hx + (0.13 + i * 0.13) * h, y - 0.24 * h); c.quadraticCurveTo(hx + (0.09 + i * 0.13) * h, y, hx + (0.14 + i * 0.13) * h, y + 0.15 * h); c.stroke(); } c.restore();
        c.lineCap = 'round'; c.beginPath(); c.moveTo(B[0], B[1]); c.quadraticCurveTo(mid[0], mid[1], F[0], F[1]); c.lineWidth = 0.05 * h; c.strokeStyle = 'rgba(60,70,90,.35)'; c.stroke(); c.lineWidth = 0.044 * h; c.strokeStyle = '#FBFAF5'; c.stroke();
      }
    }
    function gear(c, dark){ // the drip, dripping
      var h = G.h, x = G.hx - 0.42 * h, b = G.base, k = h / 380, i; if(G.side){ c.strokeStyle = '#7C8E98'; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(x, b); c.lineTo(x, b - 0.86 * h); c.moveTo(x - 16 * k, b - 0.86 * h); c.lineTo(x + 16 * k, b - 0.86 * h); c.moveTo(x - 24 * k, b); c.lineTo(x + 24 * k, b); c.stroke(); c.fillStyle = 'rgba(225,242,250,.95)'; round(c, x + 4 * k, b - 0.83 * h, 26 * k, 46 * k, 6); c.fill(); c.strokeStyle = '#8FA9B8'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = 'rgba(120,185,220,.6)'; round(c, x + 6 * k, b - 0.83 * h + 16 * k, 22 * k, 28 * k, 4); c.fill(); var d = K.reduced() ? 0.3 : (now0 * 0.9) % 1; c.fillStyle = '#4F9CC4'; c.beginPath(); c.arc(x + 17 * k, b - 0.83 * h + (50 + d * 16) * k, 2.2 * k, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,150,165,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 17 * k, b - 0.83 * h + 68 * k); c.bezierCurveTo(x + 24 * k, b - 0.5 * h, x + 70 * k, b - 0.4 * h, G.hx + 0.03 * h, G.hy - 0.05 * h); c.stroke(); }
    }
    function clockFace(c, x, y, r, hour, min){ c.fillStyle = '#FFFDF6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = SLATE; c.stroke(); c.lineCap = 'round'; for(var i = 0; i < 12; i++){ c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x + Math.sin(i * PI / 6) * r * 0.78, y - Math.cos(i * PI / 6) * r * 0.78); c.lineTo(x + Math.sin(i * PI / 6) * r * 0.66, y - Math.cos(i * PI / 6) * r * 0.66); c.stroke(); } var a = hour * PI / 6, b = min * 2 * PI; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * r * 0.42, y - Math.cos(a) * r * 0.42); c.stroke(); c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(b) * r * 0.64, y - Math.cos(b) * r * 0.64); c.stroke(); }
    function daughter(c, v){ var i = img('female'); if(!i || v.girl < 0.02) return; c.save(); c.globalAlpha = v.girl; chairFor(c, G.dx, G.base, G.dh, '#A8794E', true); var worried = X.state(S.st.P, S.st.i).sudden > 0.3, h = G.dh * 1.0982, w = h * 220 / 330; c.translate(G.dx, G.base + h * 0.006); c.scale(-1, 1); c.drawImage(i, (worried ? 10 : 9) * 220, 0, 220, 330, -w * 0.3397, -h, w, h); c.restore(); }

    function scenePaint(c){
      var st = S.st, x = X.state(st.P, st.i), ck = x.clock, v = A.v || target(st), W = G.W, u = {}; Object.keys(v).forEach(function(q){ u[q] = v[q]; }); u.breath = K.reduced() ? 0 : Math.sin(now0 * (v.fear > 0.4 ? 3.4 : 1.5)); if(!K.reduced() && v.fear > 0.3){ u.lean += Math.sin(now0 * 1.9) * 0.05 * v.fear; u.nod += Math.sin(now0 * 1.3) * 0.1 * v.fear; }
      if(!K.reduced() && x.wake < -0.3) u.nod += Math.max(0, Math.sin(now0 * 0.7)) * 0.07;
      c.save(); c.beginPath(); c.rect(0, 0, W, G.room); c.clip(); outside(c, ck, v.night);
      if(!BG.home){ BG.home = room(false); BG.ward = room(true); } function put(b){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(b, 0, 0); c.restore(); } if(v.ward < 1){ c.globalAlpha = 1; put(BG.home); } if(v.ward > 0){ c.globalAlpha = v.ward; put(BG.ward); c.globalAlpha = 1; }
      if(ck.part === 'hour' && G.side) clockFace(c, G.win[0] - 46, 74, 23, ck.hour % 12, 0);
      if(v.ward > 0.02){ c.globalAlpha = v.ward; gear(c, v.night); c.globalAlpha = 1; }
      if(v.bed < 1){ c.globalAlpha = 1 - v.bed; armchair(c, false); man(c, st.look, G.hx, G.hy, G.h, u, true); armchair(c, true); c.globalAlpha = 1; }
      if(v.bed > 0){ c.globalAlpha = v.bed; bed(c, false, u, v.ward > 0.5, G.hx, G.base, G.h); man(c, st.look, G.hx, G.base - 0.31 * G.h, G.h, u, false); bed(c, true, u, v.ward > 0.5, G.hx, G.base, G.h); c.globalAlpha = 1; }
      daughter(c, v);
      if(v.night > 0){ c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(70,84,140,' + 0.62 * v.night + ')'; c.fillRect(0, 0, W, G.room); c.restore(); if(v.girl > 0.05){ var lx = (G.hx + G.dx) / 2 + G.h * 0.02, ly = G.base - G.h * 0.62, g = c.createRadialGradient(lx, ly, 6, lx, ly, G.h * 0.8); g.addColorStop(0, 'rgba(255,214,140,' + 0.4 * v.night * v.girl + ')'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, G.room); } }
      c.restore();
      words2(c, x, ck, v);
    }
    /* the visit in words on the picture: when, how he is, what he answers */
    function words2(c, x, ck, v){
      var W = G.W, nar = G.nar, side = G.side, st = S.st, a = X.says(x), q = S.q, px = nar ? 14 : 16;
      pill(c, ck.text, nar ? 8 : 14, nar ? 26 : 24, SLATE, 'left', px);
      var hy = side ? G.base + 2 : G.base + 4, urg = X.urgent(st.P, st.i) && !(q && !q.done);
      if(a){ var bx = side ? G.hx + G.h * 0.3 : 8, bw = side ? G.dx - G.h * 0.2 - bx : W - 16, y = side && G.H < 400 ? 34 : side && G.H < 440 ? 42 : 50, mouth = [G.hx + (side ? 0.13 : 0.1) * G.h - Math.sin(v.lean) * G.h * 0.42, G.base - (0.31 + 0.41 * Math.cos(v.lean)) * G.h];
        if(side && x.place === 'ward') bw = G.dx - G.h * 0.2 - bx; y = bubble(c, bx, y, bw, X.ASK.att, a.att, ATT, side ? mouth : null, side); bubble(c, bx, y + 8, bw, X.ASK.mem, a.mem, MEM, side ? null : mouth, side); }
      var how = X.wears(x), end = pill(c, how, G.hx + (side ? -0.1 : -0.02) * G.h, hy, x.sudden > 0.3 ? NOW : '#54606C', 'center', nar ? 12.5 : 14);
      if(urg) pill(c, nar ? 'Sudden: get medical help now' : 'Sudden and new: get medical help now', side ? end + 10 : W - 8, hy, NOW, side ? 'left' : 'right', nar ? 12.5 : 14);
    }
    function bubble(c, x, y, w, ask, ans, col, tip, side){
      var p1 = G.nar ? 11.5 : 12.5, p2 = G.nar || G.H < 400 ? 14 : side ? 15.5 : 16, L = lines(c, ans, w - 24, p2, 800), h = 30 + L.length * (p2 * 1.24); c.save(); c.shadowColor = 'rgba(30,25,45,.28)'; c.shadowBlur = 10 * dpr; c.shadowOffsetY = 3 * dpr; c.fillStyle = '#FFFEFA'; round(c, x, y, w, h, 13); c.fill(); c.restore(); round(c, x, y, w, h, 13); c.lineWidth = 2; c.strokeStyle = col; c.stroke();
      if(tip){ c.beginPath(); if(side){ c.moveTo(x + 1.5, y + h - 27); c.lineTo(Math.max(tip[0], x - 32), clamp(tip[1], y + 6, y + h + 34)); c.lineTo(x + 1.5, y + h - 11); } else { var tx = clamp(tip[0] + 14, x + 26, x + w - 26); c.moveTo(tx - 8, y + h - 1.5); c.lineTo(tx - 4, Math.min(tip[1], y + h + 22)); c.lineTo(tx + 8, y + h - 1.5); } c.fillStyle = '#FFFEFA'; c.fill(); c.stroke(); }
      text(c, ask, x + 12, y + 15, p1, col, 'left', 800); L.forEach(function(l, i){ text(c, l, x + 12, y + 31 + i * p2 * 1.24, p2, INK, 'left', 800); }); return y + h;
    }

    /* ---- the rows and the road */
    function panel(c){
      var st = S.st, W = G.W, y0 = G.py, i, r, a = Math.min(LAST, A.seen), nar = G.nar; c.fillStyle = '#FBF6EA'; c.fillRect(0, y0, W, G.ph); c.fillStyle = 'rgba(60,50,30,.2)'; c.fillRect(0, y0, W, 2);
      var top = y0 + 8, bot = top + G.rh * 3; c.fillStyle = 'rgba(62,76,90,.13)'; for(i = 0; i < 3; i++) c.fillRect(xi(X.HOURS + 6 + i * 12), top, xi(5) - xi(0), bot - top - 2);
      ROWS.forEach(function(q, n){ var yb = top + G.rh * (n + 1) - 2, hh = G.rh - 7; c.strokeStyle = 'rgba(60,50,30,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(G.px0, yb); c.lineTo(G.px1, yb); c.stroke();
        c.beginPath(); c.moveTo(xi(0), yb); for(i = 0; ; i = Math.min(a, i + 0.5)){ c.lineTo(xi(i), yb - hh * X.state(st.P, i)[q[0]] / 100); if(i >= a) break; } c.lineTo(xi(a), yb); c.closePath(); c.fillStyle = q[3]; c.fill(); c.beginPath(); for(i = 0; ; i = Math.min(a, i + 0.5)){ c.lineTo(xi(i), yb - hh * X.state(st.P, i)[q[0]] / 100); if(i >= a) break; } c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = q[2]; c.stroke();
        if(!nar) text(c, q[1], G.px0 - 12, yb - hh * 0.46, 13.5, q[2], 'right', 900); });
      if(nar) ROWS.forEach(function(q, n){ text(c, q[1], G.px0 + 4, top + G.rh * (n + 1) - 11, 12, q[2], 'left', 900, 'rgba(255,253,246,.85)'); });
      c.strokeStyle = 'rgba(62,76,90,.55)'; c.lineWidth = 1.5; c.setLineDash([3, 4]); [X.WEEKS, X.HOURS].forEach(function(m){ c.beginPath(); c.moveTo(xi(m), top); c.lineTo(xi(m), G.roadY - 16); c.stroke(); }); c.setLineDash([]);
      // the cursor through all rows
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(xi(st.i), top - 4); c.lineTo(xi(st.i), bot + 3); c.stroke(); ROWS.forEach(function(q, n){ var yb = top + G.rh * (n + 1) - 2, yy = yb - (G.rh - 7) * X.state(st.P, st.i)[q[0]] / 100; c.beginPath(); c.arc(xi(st.i), yy, 4.5, 0, 7); c.fillStyle = q[2]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); });
      // the road and its three paces
      [[0, X.WEEKS, '#D8CDB4', nar ? 'months' : 'month by month'], [X.WEEKS, X.HOURS, '#C7B893', nar ? 'weeks' : 'by week'], [X.HOURS, LAST, '#B0A078', nar ? 'last 3 days, by the hour' : 'the last three days, hour by hour']].forEach(function(p){ c.fillStyle = p[2]; c.fillRect(xi(p[0]), G.roadY - 7, xi(p[1]) - xi(p[0]), 14); text(c, p[3], (xi(p[0]) + xi(p[1])) / 2, G.roadY - (nar ? 17 : 16), nar ? 11.5 : 12.5, '#5A5038', 'center', 800, '#FBF6EA'); });
      var ty = G.roadY + (G.H < 400 && !nar ? 22 : 25), f = nar ? 11.5 : 13; text(c, nar ? '2 years' : '2 years ago', xi(0) - (nar ? 8 : 10), ty, f, '#4A4458', 'left', 800); if(G.side) text(c, '1 year', xi(12), ty, f, '#4A4458', 'center', 800); if(!nar) text(c, '3 months', xi(X.WEEKS), ty, f, '#4A4458', 'center', 800); [['Mon', 33], ['Tue', 45], ['Wed', 57]].forEach(function(d){ text(c, d[0], xi(d[1]), ty, f, '#4A4458', 'center', 800); }); text(c, 'now', xi(LAST) + (nar ? 8 : 12), ty, f, '#4A4458', 'right', 900);
    }

    /* ---- four beds on a night ward */
    function fourPaint(c){
      var q = S.q, N = q.p.four, W = G.W, H = G.H, two = W / 4 < H * 0.75, cw = two ? W / 2 : W / 4, ch = two ? H / 2 : H, i; N.forEach(function(o, b){ var x = (two ? b % 2 : b) * cw, y = two ? Math.floor(b / 2) * ch : 0, fl = y + ch - 26, h = Math.min(cw * 0.86, ch * 0.8); c.save(); c.beginPath(); c.rect(x, y, cw, ch); c.clip(); c.fillStyle = lin(c, y, y + ch, [[0, '#8FA9B8'], [0.7, '#7C98A8'], [0.72, '#A9B7BE'], [1, '#C2CCD1']]); c.fillRect(x, y, cw, ch);
        var g = c.createRadialGradient(x + cw * 0.36, y + ch * 0.3, 5, x + cw * 0.36, y + ch * 0.4, cw * 0.62); g.addColorStop(0, 'rgba(255,232,180,.75)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(x, y, cw, ch); c.fillStyle = b % 2 ? '#6F9FA6' : '#7FB0B4'; c.fillRect(x + cw - 16, y, 16, ch * 0.8); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + cw - 11, y, 3, ch * 0.8); c.fillRect(x + cw - 5, y, 3, ch * 0.8);
        var t = K.reduced() ? 0 : now0, v = o.k === 0 ? { lean: 0.86, nod: 0.3 + Math.max(0, Math.sin(t * 0.7)) * 0.07, lid: 0.8, arms: 0, fear: 0 } : o.k === 1 ? { lean: 0.16 + Math.sin(t * 2) * 0.03, nod: Math.sin(t * 1.6) * 0.06, lid: 0, arms: 1, fear: 0 } : o.k === 2 ? { lean: 0.42, nod: Math.sin(t * 0.8) * 0.05, lid: 0, arms: 0, fear: 0 } : { lean: 0.6, nod: 0.1, lid: 0.15, arms: 0, fear: 0 }; v.breath = Math.sin(t * 1.5 + b); var hx = x + cw * 0.36;
        bed(c, false, v, true, hx, fl, h); man(c, (q.p.look + b) % 6, hx, fl - 0.31 * h, h, v, false); bed(c, true, v, true, hx, fl, h, ['#9CC3D6', '#B7CFA8', '#D9C39A', '#C3B2D4'][b]); if(q.done && 'b' + b === q.p.answer){ c.lineWidth = 5; c.strokeStyle = NOW; round(c, x + 4, y + 4, cw - 8, ch - 8, 12); c.stroke(); } c.restore(); pill(c, o.who + ', ' + o.age, x + cw / 2, fl + 9, q.done && 'b' + b === q.p.answer ? NOW : SLATE, 'center', two ? 12.5 : 13.5); });
      c.fillStyle = '#EAF1F4'; if(two) c.fillRect(0, ch - 2, W, 4); for(i = 1; i < (two ? 2 : 4); i++) c.fillRect(i * cw - 1, 0, 2, H);
    }
    function paint(){ if(!G) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); if(G.four){ fourPaint(c); return; } scenePaint(c); panel(c); }
    onArt = function(){ PARTS = {}; paint(); };

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, x, a, t; if(q && q.p.four){ cv.setAttribute('aria-label', 'Four beds on a ward at night: ' + q.p.four.map(function(o){ return o.who + ', ' + o.age; }).join('; ') + '.'); return; }
      x = X.state(st.P, st.i); a = X.says(x); t = x.clock.text + ', ' + (x.place === 'ward' ? 'in the hospital' : 'at home') + '. He is ' + X.wears(x) + '. ' + (a ? 'Asked for the months backward: ' + a.att + ' Asked about Sunday: ' + a.mem : ''); cv.setAttribute('aria-label', t); if(q){ say(t); return; }
      cause.say(X.line(st.P, st.i)); say(t + ' ' + cause.text()); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [Math.max((r.left + r.width / 2 - z.left) / k, 128), (r.top - z.top) / k + 4]; }
    var cue = K.cue(layer, { key: 'dvp-sc-time', text: 'Drag through his two years', side: 'above', at: function(){ return at(knobEl(kT)); } });
    var tour = K.tour({ key: 'dvp-sc', label: 'Show me how', steps: [
      { id: 'road', text: 'Drag along the road. His daughter asks the same two questions at every visit.', target: function(){ return knobEl(kT); } },
      { id: 'days', text: 'The last three days are stretched. Compare noon with night.', target: function(){ return knobEl(kT); } },
      { id: 'case', text: 'Now see another way the same two years could have gone.', target: function(){ return pre.querySelector('[data-id="quiet"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ stop(); EX.id = 'slow'; EX.P = X.CASES.slow; EX.i = EX.seen = 0; A.seen = 0; sync(); words(); wake(); } tour.start(true); }
    var ref = el('div', 'sc-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">If it is real</h3><p><b>Sudden confusion needs medical care right away.</b> In the US call 911, or go to an emergency room. Until help comes, stay with the person, say who you are and where they are, use short sentences, and have a list of their medicines ready. A slow change over months is a reason to make an appointment.</p><p>This tool shows an invented man. It is not a test and cannot check you, a parent or a patient.</p><h3 class="ls-title-l">Three courses side by side</h3>' +
        T.dataTable(['', 'Delirium', 'Dementia', 'Depression'], [['Begins within', 'hours to days', 'months to years', 'weeks'], ['Within a day', 'swings, often worse at night', 'much the same', 'much the same, mornings may be harder'], ['Hit first', 'attention', 'recent memory', 'mood'], ['What to do', 'medical care now', 'an appointment soon', 'an appointment soon; it can be treated']], 'Typical courses. More than one can be there at once') +
        '<p>Delirium has a loud and a quiet form. The quiet one, with a drowsy, silent person, is missed most often. People who have dementia get delirium more easily, so a sudden change is new for them, too.</p>' +
        '<h3 class="ls-title-l">Exceptions</h3><ul><li>Dementia with Lewy bodies has good and bad hours from early on.</li><li>Vascular dementia can begin with a stroke, within a day.</li><li>Some people with dementia are more restless every evening. If it is new, it counts as delirium until a doctor has shown otherwise.</li><li>Delirium usually clears when its cause is treated, but it can last for weeks, and some people do not get back everything.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The three rows are drawn by hand to follow published descriptions. They have no numbers, since nobody measured them. Real courses are less smooth. The road is not to scale: two years take a third of it, the last three days a half.</p>' +
        '<h3 class="ls-title-l">Where it comes from</h3><ul><li>Merck Manual, Professional Edition, <i>Delirium</i> (reviewed 2025): attention, the swing within hours, worse at night, the quiet form in very old people.</li><li>StatPearls, <i>Delirium</i> (2026): hours to days, up to 60% not recognized.</li><li>NHS, <i>Sudden confusion</i> (reviewed 2024): emergency care, and what helps while you wait.</li><li>Toronto Best Practice in Long Term Care, <i>Recognizing delirium, depression and dementia</i> (2007), and a 2021 review of depression and thinking in later life: weeks, “I don’t know” answers.</li><li>Fick and others, 2007: 29 nurses, 41% recognized quiet delirium in a written case.</li></ul>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'sc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function stOf(p){ return p.four ? { four: true } : { P: p.P, i: p.start, look: p.look, seen: p.make ? p.start : p.start }; }
    function show(st){ stop(); S.st = st; if(!st.four){ A.v = target(st); A.seen = st.seen; } G = null; layout(true); words(); wake(); }
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, make = !!p.make; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'sc-form'), msg = el('div', 'sc-msg'), sol = el('ol', 'sc-sol'), act = el('div', 'sc-act'), ops = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', 'sc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'sc-op', '<input type="radio" name="sc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri sc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (make || p.free || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = q.done ? msg.innerHTML : ''; };
      function answer(){ if(make) return S.st.i; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make || p.free) seeTop();
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(!p.four){ if(make && shown) S.st.i = p.way; if(p.free && !make){ S.st.i = LAST; if(p.P.sudden) for(var h = X.HOURS; h <= LAST; h++) if(X.state(p.P, h).att < X.state(p.P, S.st.i).att) S.st.i = h; } // show a visit that proves the answer
          S.st.seen = LAST; kT.value(S.st.i); } q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? X.clock(S.st.i).text.replace(/^Now, /, '') + (p.id === 'worst' ? ' shows it' : ' is where it begins') : p.four ? p.four[+p.answer.slice(1)].who : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/<\/?b>/g, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + (/[.”]$/.test(ans) ? '' : '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'sc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('developmentalpsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(K.reduced()) fade(); sync(); wake(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(q.done){ Z.cur = null; }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; show(EX); cue.show(); }
      refHtml(); if(user) T.event('developmentalpsychology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'sc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) wake(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) wake(); });

    // read by the checks, never by the page
    window.__sc = { S: S, A: A, G: function(){ return G; }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, at: function(i){ kT.value(i); go2(i); } };
  });
})();
