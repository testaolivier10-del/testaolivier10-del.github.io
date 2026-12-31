/* Random Walk Lab (generalbiology/tools/random-walk-lab.html): docs/tools-v2-random-walk-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: no molecule aims anywhere; the crowd spreads because each one wanders. Two tabs: Two sides, a tank with a porous
   wall where every crossing is counted, and How far, one molecule on roads from a bacterium to a tree trunk.

   The tank IS the model (GbiMath.randomWalkLab.sim): each drawn molecule is one of its molecules, and every count, arrow, line on
   the paper and sentence is read from it. Counts and sentence are read together, four times a second (S.now), so they agree.
   Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.randomWalkLab;
  if(!T || !X) return;
  var SLUG = 'random-walk-lab', COURSE = 'generalbiology', esc = T.esc, PI = Math.PI, HH = X.H, STOPS = X.STOPS;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; t = clamp(t, 0, 1); for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea, in both themes: indigo the left side and what leaves it, orange the right side and what leaves it, gold the marked one
  var INK = '#1B2A33', LEFT = '#3A4BB0', RIGHT = '#B0480F', GOLD = '#FFC93C', PAPER = '#FFFCF1', TIME = '#0B6E63', DYE = ['#C2185B', '#0E8A83', '#6A4FC0'];

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function tank(groups, pore, id){ return { view: 'tank', id: id || null, groups: groups.map(function(g){ return { left: g.left, right: g.right }; }), pore: pore || 'wide' }; }
    var EXT = tank(X.PRESETS[0].groups, 'wide', 'all'), EXF = { view: 'far', um: 20, was: 0 }, S = { mode: 'explore', tab: 'tank', q: null, st: EXT, sim: null, now: null, hist: [], tag: 0 }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = { z: Math.log10(EXF.um) };

    /* ---- the stage */
    var PUR = { tank: 'See why a crowd spreads', far: 'See how long wandering takes' };
    var stage = el('div', 'rw-stage'), head = K.head({ purpose: PUR.tank, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', items: [{ value: 'tank', label: 'Two sides' }, { value: 'far', label: 'How far' }], value: 'tank', onChange: function(v){ setTab(v); } });
    var row = el('div', 'rw-row'), pre = el('div', 'rw-pre'), bar = el('div', 'rw-bar'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Starts to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'rw-p', '<span class="rw-long">' + p.label + '</span><span class="rw-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    var bAgain = el('button', 'rw-b is-main', K.icon('again') + '<span>Start again</span>'), bHold = el('button', 'rw-b is-hold'), bTag = el('button', 'rw-b', '<i class="rw-gold"></i><span>Mark another</span>'); [bAgain, bHold, bTag].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    row.appendChild(tabs.el); row.appendChild(pre); row.appendChild(bar);
    var scene = el('div', 'rw-scene', '<svg class="rw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="rw-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'rw-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the molecules do' }), why = el('div', 'rw-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0, said = ''; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ if(t !== said){ said = t; live.textContent = t; } }, 500); }

    /* ---- controls on the picture */
    function total(){ return S.st.groups.reduce(function(a, g){ return a + g.left + g.right; }, 0); }
    function startText(v){ return (total() - v) + ' left, ' + v + ' right'; } // the knob's value is the number on the right, so it moves the way the crowd moves
    var oS = { key: 'gbi-rw-start', label: 'Start: molecules on the right', min: 0, max: 24, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: startText, tag: function(v){ return (G && G.nar ? '' : 'Start: ') + startText(v); }, onInput: function(v){ first(); setStart(total() - v); tour.did('start'); } }, kS = K.drag(layer, oS);
    kS.el.classList.add('is-start');
    var kF = K.drag(layer, { key: 'gbi-rw-far', label: 'Distance', min: 0, max: STOPS.length - 1, step: 1, value: STOPS.indexOf(EXF.um), track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.dist(STOPS[v]) + ', ' + X.say(X.time(STOPS[v])); }, tag: function(v){ return (G && G.nar ? '' : 'Distance: ') + X.dist(STOPS[v]); }, onInput: function(v){ var st = S.st; if(st.view !== 'far') return; first(); if(!st.from) st.from = st.um; st.was = st.from; st.um = STOPS[v]; trip.t = 0; words(); tour.did('far'); run(); }, onEnd: function(){ S.st.from = 0; } });
    kF.el.classList.add('is-far');
    var seg = el('div', 'rw-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Pore in the wall'); seg.innerHTML = '<span aria-hidden="true">Pore</span>'; ['shut', 'narrow', 'wide'].forEach(function(v){ var b = el('button', 'rw-s', v); b.type = 'button'; b.dataset.v = v; b.setAttribute('aria-label', 'Pore ' + v); b.addEventListener('click', function(){ first(); S.st.pore = v; S.sim.pore(X.PORE[v]); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'pore-' + v }); sync(); look(true); run(); }); seg.appendChild(b); }); layer.el.appendChild(seg);
    bAgain.addEventListener('click', function(){ first(); if(K.reduced()){ ahead(5); return; } restart(); });
    bHold.addEventListener('click', function(){ hold = !hold; sync(); run(); });
    bTag.addEventListener('click', function(){ first(); tour.did('tag'); mark((S.tag + 1 + Math.floor(Math.random() * (S.sim.P.length - 1))) % S.sim.P.length); });
    scene.addEventListener('click', function(e){ if(S.q || !G || !G.tk || S.st.view === 'far' || e.target.closest('button,input,.tk2-drag')) return; var r = cv.getBoundingClientRect(), z = r.width / G.W, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, best = -1, bd = 26; S.sim.P.forEach(function(p){ var d = Math.hypot(sx(p.x) - x, sy(p.y) - y); if(d < bd){ bd = d; best = p.id; } }); if(best >= 0) mark(best); });
    var hold = false;
    function mark(i){ S.tag = i; S.trail = []; S.sim.P[i].n = 0; run(); if(K.reduced()) paint(); }
    function first(){ cue.hide(true); }
    function sync(){
      var st = S.st, far = st.view === 'far', q = S.q, set = q && q.p.type === 'set' && !q.done, ex = !q; tabs.value(S.tab); kS.hide(!(ex && !far && st.groups.length === 1 || set)); kF.hide(!(ex && far)); if(far) kF.value(STOPS.indexOf(st.um));
      if(!far && st.groups.length === 1){ var n = total(), inp = kS.input; if(+inp.max !== n) setMax(n); kS.value(st.groups[0].right); }
      seg.hidden = far || !ex; [].forEach.call(seg.querySelectorAll('button'), function(b){ var on = b.dataset.v === st.pore; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      pre.hidden = far; bar.hidden = far; [].forEach.call(pre.children, function(b){ var on = EXT.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      bAgain.querySelector('span').textContent = K.reduced() ? 'Next 5 seconds' : 'Start again'; bHold.hidden = K.reduced(); bHold.innerHTML = K.icon(hold ? 'play' : 'pause') + '<span>' + (hold ? 'Go on' : 'Pause') + '</span>'; bHold.setAttribute('aria-pressed', hold ? 'true' : 'false');
    }

    /* ---- the tank's state */
    var seedN = Math.floor(Math.random() * 1e9);
    function fresh(){ S.sim = X.sim(M.rng(++seedN), { groups: S.st.groups, pore: openPore() }); S.hist = []; S.trail = []; if(S.tag >= S.sim.P.length) S.tag = 0; look(true); }
    function openPore(){ var q = S.q; if(q) return q.done || q.p.run ? X.PORE.wide : 0; return X.PORE[S.st.pore]; }
    function restart(){ fresh(); if(K.reduced()) fade(); run(); if(K.reduced()) paint(); }
    function setStart(v){ // the crowd is moved by hand: some molecules are carried to the other side, and the clock starts anew
      var g = S.st.groups[0], n = g.left + g.right, old = S.sim.P.map(function(p){ return { x: p.x, y: p.y, s: p.s }; }); g.left = v; g.right = n - v; S.st.id = null; S.sim = X.sim(M.rng(++seedN), { groups: S.st.groups, pore: openPore() }); S.hist = []; S.trail = [];
      var L = [], R = []; old.forEach(function(p){ (p.s < 0 ? L : R).push(p); }); S.sim.P.forEach(function(p){ var a = p.s < 0 ? L : R, src = a.length ? a.pop() : null; if(src){ p.x = src.x; p.y = src.y; } else p.away = true; }); var rest = L.concat(R); S.sim.P.forEach(function(p){ if(!p.away) return; p.away = false; var src = rest.pop(); if(src){ p.ox = src.x - p.x; p.oy = src.y - p.y; } });
      wait = 0.7; if(S.q) S.q.touched(); look(true); syncPre0(); run(); if(K.reduced()) paint();
    }
    function syncPre0(){ [].forEach.call(pre.children, function(b){ b.classList.toggle('is-on', EXT.id === b.dataset.id); b.setAttribute('aria-pressed', EXT.id === b.dataset.id ? 'true' : 'false'); }); }
    function setMax(n){ oS.max = n; kS.input.max = n; }
    var wait = 0, lookT = 0;
    /* one look at the tank: every number shown comes from here */
    function look(now){ var sm = S.sim; if(!sm) return; S.now = { left: sm.at(null, -1), right: sm.at(null, 1), win: sm.win(), t: sm.time(), by: S.st.groups.map(function(g, k){ return [sm.at(k, -1), sm.at(k, 1)]; }), n: sm.P[S.tag] ? sm.P[S.tag].n : 0 }; if(!S.q && S.st.view === 'tank') words(now); }
    function ahead(sec){ var i; for(i = 0; i < sec * 50; i++){ S.sim.step(0.02); if(i % 5 === 0) trail(); if(i % 25 === 0) record(); } look(true); fade(); paint(); }
    function record(){ S.hist.push([S.sim.time()].concat(S.st.groups.map(function(g, k){ return S.sim.at(k, -1); }))); if(S.hist.length > 400) S.hist.shift(); }
    function trail(){ var p = S.sim.P[S.tag]; if(!p) return; S.trail.push([p.x, p.y]); if(S.trail.length > 150) S.trail.shift(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ var v = S.st.view; scene.style.height = (land ? 320 : ph ? (v === 'far' ? 300 : 270) : 420) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - (ph ? 90 : 96)), land ? 320 : ph ? 448 : 600, land ? 340 : ph ? 620 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var q = S.q, far = S.st.view === 'far', nar = W < 620, side = !q && W >= 780, g = { W: W, H: H, nar: nar, side: side }, knob = !q || q.p.type === 'set' && !q.done, strip = !q && !side ? (nar ? 126 : 200) : 0, m = nar ? 6 : 18; G = g; // the panel beside or under the picture: the paper, and the lens or the clock
      g.w = side ? W * 0.67 : W; g.h = H - strip;
      if(side){ var x0 = g.w + 8, w0 = W - x0 - m; g.p1 = { x: x0, y: 16, w: w0, h: (H - 44) * 0.52 }; g.p2 = { x: x0, y: 16 + (H - 44) * 0.52 + 12, w: w0, h: (H - 44) * 0.48 }; }
      else if(strip){ var hw = (W - 18) * 0.56; g.p1 = { x: 6, y: g.h + 2, w: hw, h: strip - 8 }; g.p2 = { x: 12 + hw, y: g.h + 2, w: W - hw - 18, h: strip - 8 }; }
      var seg0 = q || far ? 0 : 44; 
      if(!far){
        var top = knob ? 98 : nar ? 40 : 46, bot = 22 + seg0, tx = nar ? 10 : 26; g.tk = { x: tx, w: g.w - 2 * tx, y: top, h: g.h - top - bot }; g.r = clamp(Math.sqrt(g.tk.w * g.tk.h) / 46, 6.5, 12.5); g.wall = clamp(g.tk.w * 0.022, 9, 20); g.bench = g.tk.y + g.tk.h + 6;
        if(knob) kS.place([g.tk.x + (nar ? 46 : 90), 57, g.tk.x + g.tk.w - (nar ? 46 : 90), 57]); seg.style.left = (g.tk.x + g.tk.w / 2) + 'px'; seg.style.top = (g.h - 46) + 'px';
      } else {
        var y1 = g.h - (nar ? 62 : 84), rw = Math.min(g.w - (nar ? 60 : 130), (y1 - 104) / 0.72); g.rd = { w: rw, x: (g.w - rw) / 2, y: y1, h: nar ? 40 : 54, top: knob ? 98 : 24 }; if(knob) kF.place([g.w / 2 - Math.min(g.w * 0.40, 330), 57, g.w / 2 + Math.min(g.w * 0.40, 330), 57]);
      }
      bg = null; sync(); paint(); if(cue.active()) cue.place();
    }
    function sx(x){ var k = G.tk; return x < 0 ? k.x + (x + 1) * (k.w - G.wall) / 2 : k.x + (k.w + G.wall) / 2 + x * (k.w - G.wall) / 2; }
    function sy(y){ return G.tk.y + G.tk.h * y / HH; }

    /* ================================================================ motion */
    var raf = 0, last = 0, clock = 0, seen = true, trip = { t: 0 }, runs = 0;
    function run(){ if(K.reduced()){ V.z = Math.log10(S.st.um || 1); if(S.sim) S.sim.P.forEach(function(p){ p.ox = p.oy = 0; }); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function pin(){ var q = S.q; if(!q || q.done || !q.p.tag) return; var m = S.sim.P[0]; if(!q.pin) q.pin = [m.x, m.y]; m.x = clamp(m.x, q.pin[0] - 0.09, q.pin[0] + 0.09); m.y = clamp(m.y, q.pin[1] - 0.12, q.pin[1] + 0.12); } // until it is answered, the marked one stays where the question puts it
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ run(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      if(S.st.view === 'far'){ clock += dt; var z = Math.log10(S.st.um); V.z += (z - V.z) * (1 - Math.exp(-dt * 9)); var mv = V.z !== z; if(Math.abs(V.z - z) < 1e-3) V.z = z; if(mv && !S.q) words(); trip.t += dt; if(trip.t > 7.4) trip.t = 0; }
      else if(!hold || S.q){ clock += dt; if(wait > 0){ wait -= dt; } else { S.sim.step(dt); pin(); runs += dt; if(runs > 0.06){ runs = 0; trail(); } lookT += dt; if(lookT > 0.25){ lookT = 0; record(); look(); } } S.sim.P.forEach(function(p){ if(p.ox){ var k = Math.exp(-dt * 11); p.ox *= k; p.oy *= k; if(Math.abs(p.ox) < 0.004) p.ox = p.oy = 0; } }); }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function preset(id){ first(); var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; EXT = tank(p.groups, 'wide', id); S.st = EXT; hold = false; S.tag = 0; tour.did('preset'); fresh(); sync(); if(G) layout(true); run(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function setTab(v){ if(S.q || S.tab === v) return; first(); S.tab = v; S.st = v === 'far' ? EXF : EXT; head.purpose(PUR[v]); tour.stop && tour.stop(); tour.did('tab'); trip.t = 0; V.z = Math.log10(EXF.um); lastLine = ''; G = null; layout(true); if(v === 'tank') look(true); else words(true); refHtml(); run(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'tab-' + v }); }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, col, al, px, ink){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 4, G.W - w - 4); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = ink || '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return w; }
    function card(c, x, y, w, h, r, col){ c.save(); c.shadowColor = 'rgba(8,16,24,.4)'; c.shadowBlur = 13 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }
    function lg(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(v, i){ g.addColorStop(i / (a.length - 1), v); }); return g; }
    function ball(c, x, y, r, col){ var g = c.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.08, x, y, r); g.addColorStop(0, hex(col, '#FFFFFF', 0.78)); g.addColorStop(0.45, col); g.addColorStop(1, hex(col, '#0A1420', 0.42)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    var MO = {}; function mol(col, r){ // a dye molecule: five joined balls, kept as a bitmap
      var k = col + Math.round(r * 4) + dpr; if(MO[k]) return MO[k]; var S0 = Math.ceil(r * 2.6 + 4), o = document.createElement('canvas'), c = o.getContext('2d'); o.width = o.height = S0 * dpr; c.scale(dpr, dpr); c.translate(S0 / 2, S0 / 2); [[-0.5, 0.34, 0.5], [0.52, 0.36, 0.48], [0.02, -0.56, 0.5], [0, 0.06, 0.62]].forEach(function(q){ ball(c, q[0] * r, q[1] * r, q[2] * r, col); }); o.s = S0; return (MO[k] = o); }
    function put(c, col, x, y, r, rot){ var o = mol(col, r); c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(o, -o.s / 2, -o.s / 2, o.s, o.s); c.restore(); }
    function water(c, x, y, r, rot, al){ c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot); c.fillStyle = '#F2FAFF'; c.beginPath(); c.arc(-r * 0.75, r * 0.6, r * 0.55, 0, 7); c.arc(r * 0.75, r * 0.6, r * 0.55, 0, 7); c.fill(); c.fillStyle = '#6FB2DE'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); }

    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, x; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      if(S.st.view === 'far') return v;
      c.fillStyle = lg(c, 0, 0, 0, H, ['#D8E6EC', '#C3D6DD', '#B4CAD2']); c.fillRect(0, 0, W, H); // a lab: tiled wall, shelf line, bench
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for(x = 0; x < W; x += 74){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, G.bench); c.stroke(); } for(i = 0; i < G.bench; i += 50){ c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
      c.fillStyle = lg(c, 0, G.bench - 4, 0, H, ['#7C8B94', '#56656E', '#3F4C54']); c.fillRect(0, G.bench - 4, W, H - G.bench + 4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, G.bench - 4, W, 2.5);
      var k = G.tk; c.fillStyle = 'rgba(20,34,44,.28)'; c.beginPath(); c.ellipse(k.x + k.w / 2, G.bench + 3, k.w * 0.52, 8, 0, 0, 7); c.fill();
      round(c, k.x - 6, k.y - 14, k.w + 12, k.h + 20, 10); c.fillStyle = 'rgba(240,250,252,.6)'; c.fill(); c.save(); round(c, k.x, k.y, k.w, k.h, 5); c.clip(); c.fillStyle = lg(c, 0, k.y, 0, k.y + k.h, ['#DDF2FB', '#B9E0F2', '#93CBE6']); c.fillRect(k.x, k.y, k.w, k.h); c.fillStyle = 'rgba(255,255,255,.22)'; for(i = 0; i < 4; i++){ var a = k.x + k.w * (0.1 + i * 0.25); c.beginPath(); c.moveTo(a, k.y); c.lineTo(a + k.w * 0.05, k.y); c.lineTo(a - k.w * 0.05, k.y + k.h); c.lineTo(a - k.w * 0.12, k.y + k.h); c.closePath(); c.fill(); } c.restore();
      return v;
    }
    function tankOf(c){
      var k = G.tk, st = S.st, q = S.q, i, x, y, now = S.now, sm = S.sim, pore = sm.pore(), mid = k.x + k.w / 2, w = G.wall, ph = pore / HH * k.h, cy = k.y + k.h / 2, t = K.reduced() ? 1 : clock;
      c.save(); round(c, k.x, k.y, k.w, k.h, 5); c.clip(); // water: it moves all the time and is what knocks the others about
      for(i = 0; i < (G.nar ? 70 : 170); i++){ var f1 = 1.3 + rnd(i, 4) * 1.7, a = 7 + rnd(i, 5) * 8; x = k.x + rnd(i, 1) * k.w + Math.sin(t * f1 + i * 2.1) * a + Math.sin(t * f1 * 2.3 + i) * a * 0.5; y = k.y + rnd(i, 2) * k.h + Math.cos(t * f1 * 1.1 + i * 1.7) * a + Math.sin(t * f1 * 1.9 + i * 3) * a * 0.5; if(Math.abs(x - mid) < w / 2 + 4) continue; water(c, x, y, G.nar ? 2.3 : 3.2, t * (rnd(i, 6) - 0.5) * 3 + i, 0.6); }
      c.restore();
      // the porous wall, cut open at the pore
      [[k.y - 14, cy - ph / 2], [cy + ph / 2, k.y + k.h]].forEach(function(s0){ if(s0[1] - s0[0] < 1) return; round(c, mid - w / 2, s0[0], w, s0[1] - s0[0], 3); c.fillStyle = lg(c, mid - w / 2, 0, mid + w / 2, 0, ['#8C7A62', '#D9C7A6', '#EADBBF', '#B7A17D', '#7A694F']); c.fill(); c.strokeStyle = '#5E4F39'; c.lineWidth = 1.2; c.stroke(); }); if(!pore && !q){ round(c, mid - w / 2 - 3, cy - k.h * 0.12, w + 6, k.h * 0.24, 4); c.fillStyle = lg(c, mid - w / 2, 0, mid + w / 2, 0, ['#4E5B63', '#A9B6BD', '#4E5B63']); c.fill(); c.strokeStyle = '#2C373D'; c.stroke(); }
      if(pore) [cy - ph / 2, cy + ph / 2].forEach(function(yy){ c.fillStyle = '#5E4F39'; round(c, mid - w / 2 - 3, yy - 3, w + 6, 6, 3); c.fill(); });
      var ex = !q, one = st.groups.length === 1, tg = q ? (/next|back|path/.test(q.p.id || '') ? 0 : -1) : S.tag; if(S.trail.length > 1 && tg >= 0 && !q){ c.lineCap = c.lineJoin = 'round'; [['#8A5A00', G.nar ? 3.6 : 5], [GOLD, G.nar ? 1.8 : 2.6]].forEach(function(z){ for(i = 1; i < S.trail.length; i++){ var A = S.trail[i - 1], B = S.trail[i]; c.globalAlpha = (0.12 + 0.88 * i / S.trail.length) * (z[0] === GOLD ? 1 : 0.8); c.strokeStyle = z[0]; c.lineWidth = z[1]; c.beginPath(); c.moveTo(sx(A[0]), sy(A[1])); c.lineTo(sx(B[0]), sy(B[1])); c.stroke(); } }); c.globalAlpha = 1; }
      sm.P.forEach(function(p){ if(p.id === tg) return; put(c, DYE[p.k], sx(p.x) + (p.ox || 0) * k.w / 2, sy(p.y) + (p.oy || 0) * k.h / HH, G.r, t * (rnd(p.id, 8) - 0.5) * 2.4 + p.id); });
      if(tg >= 0 && sm.P[tg]){ var p = sm.P[tg]; x = sx(p.x) + (p.ox || 0) * k.w / 2; y = sy(p.y) + (p.oy || 0) * k.h / HH; c.strokeStyle = '#8A5A00'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, G.r * 1.55, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,214,90,.35)'; c.fill(); put(c, '#F0A81C', x, y, G.r * 1.1, t); }
      // rims of the tank and the light on the glass
      round(c, k.x - 6, k.y - 14, k.w + 12, k.h + 20, 10); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(60,90,110,.6)'; c.stroke(); c.beginPath(); for(x = 0; x <= k.w; x += 8) c[x ? 'lineTo' : 'moveTo'](k.x + x, k.y + 1 + Math.sin(x * 0.045 + t * 1.4) * 1.6); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.5; c.stroke();
      if(q && q.p.view === 'mix'){ var e = G.nar ? 13 : 16; pill(c, 'outside', k.x + 10, k.y + 18, INK, 'left', e); pill(c, 'inside', k.x + k.w - 10, k.y + 18, INK, 'right', e); y = k.y - (G.nar ? 24 : 27); var tw = G.nar ? 11.5 : 14.5, xx = k.x + 4; q.p.names.forEach(function(nm, i){ put(c, DYE[i], xx + 8, y, 8, i); var tx = nm + '  ' + q.p.vals[i][0] + ' | ' + q.p.vals[i][1]; text(c, tx, xx + 21, y, tw, INK, 'left', 900); xx += k.w / 3; }); }
      else {
        var e2 = G.nar ? 13.5 : 17, nums = ex || /next|back|chance/.test(q.p.id || '') || q.p.type === 'set'; if(nums && one){ pill(c, now.left + ' left', k.x + 10, k.y + k.h - (G.nar ? 17 : 22), LEFT, 'left', e2); pill(c, now.right + ' right', k.x + k.w - 10, k.y + k.h - (G.nar ? 17 : 22), RIGHT, 'right', e2); }
        else if(ex){ [0, 1].forEach(function(d){ var X0 = d ? k.x + k.w - 10 : k.x + 10; now.by.forEach(function(b, i){ var pw = G.nar ? 48 : 60; pill(c, String(b[d]), d ? X0 - i * pw : X0 + i * pw, k.y + k.h - (G.nar ? 17 : 22), DYE[i], d ? 'right' : 'left', e2); }); }); }
      }
      arrows(c, mid, cy, ph, now);
    }
    function arrow(c, x0, x1, y, th, col){ var d = x1 > x0 ? 1 : -1, hd = th * 1.15 + 7; c.beginPath(); c.moveTo(x0, y - th / 2); c.lineTo(x1 - d * hd, y - th / 2); c.lineTo(x1 - d * hd, y - th / 2 - 5); c.lineTo(x1, y); c.lineTo(x1 - d * hd, y + th / 2 + 5); c.lineTo(x1 - d * hd, y + th / 2); c.lineTo(x0, y + th / 2); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }
    var AW = { r: 0, l: 0 };
    function arrows(c, mid, cy, ph, now){ // how many crossed each way in the last ten seconds
      var q = S.q, w = now.win, n = G.nar, a, b, la, lb, cap = 'crossed in 10 s'; if(q){ if(!q.done) return; var p = q.p; if(p.type === 'set'){ a = p.way / p.c; b = (p.N - p.way) / p.c; cap = 'from this start, in 10 s'; } else if(p.type === 'net' && p.c && p.ask !== 'end'){ a = p.L / p.c; b = p.R / p.c; cap = 'on average in 1 min'; } else return; la = String(Math.round(a * 100) / 100); lb = String(Math.round(b * 100) / 100); } else { if(!S.st.pore || S.st.pore === 'shut') return; a = w.r; b = w.l; la = String(a); lb = String(b); }
      var mx = Math.max(a, b, 6), k = K.reduced() ? 1 : 0.12, y1 = cy - Math.max(ph / 2, 24) - (n ? 24 : 34), y2 = cy + Math.max(ph / 2, 24) + (n ? 24 : 34), L = n ? 42 : 66; AW.r += (a / mx - AW.r) * k; AW.l += (b / mx - AW.l) * k;
      if(a > 0 || AW.r > 0.05) arrow(c, mid - L, mid + L, y1, 4 + AW.r * (n ? 13 : 19), LEFT); if(b > 0 || AW.l > 0.05) arrow(c, mid + L, mid - L, y2, 4 + AW.l * (n ? 13 : 19), RIGHT); var px = n ? 13 : 16; pill(c, la, mid, y1, LEFT, 'center', px); pill(c, lb, mid, y2, RIGHT, 'center', px); pill(c, cap, mid, y1 - (n ? 28 : 36), INK, 'center', n ? 11 : 12.5);
    }

    /* the paper beside the tank: how many are on each side, second by second */
    function counts(c){
      var q = G.p1, n = G.nar, px = n ? 11 : 13, two = S.st.groups.length > 1, H0 = S.hist, t1 = Math.max(60, S.now.t), t0 = t1 - 60, N = two ? Math.max.apply(null, S.st.groups.map(function(g){ return g.left + g.right; })) : total(), x = q.x + (n ? 28 : 40), w = q.w - (n ? 40 : 62), y = q.y + (n ? 26 : 38), h = q.h - (n ? 44 : 66), i;
      card(c, q.x, q.y, q.w, q.h, 7, PAPER); text(c, two ? (n ? 'On the left' : 'How many of each dye are on the left') : n ? 'On each side' : 'How many are on each side', q.x + (n ? 8 : 14), q.y + (n ? 13 : 19), n ? 12 : 15, INK, 'left', 900); function X1(t){ return x + w * (t - t0) / 60; } function Y1(v){ return y + h * (1 - v / N); }
      var step = N <= 8 ? 2 : N <= 16 ? 4 : 6; for(i = 0; i <= N; i += step){ c.strokeStyle = i ? 'rgba(60,90,110,.15)' : 'rgba(40,60,75,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y1(i)); c.lineTo(x + w, Y1(i)); c.stroke(); text(c, String(i), x - 6, Y1(i), px, '#4A5B66', 'right', 700); }
      c.setLineDash([5, 5]); c.strokeStyle = '#7B8A94'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, Y1(N / 2)); c.lineTo(x + w, Y1(N / 2)); c.stroke(); c.setLineDash([]); text(c, n ? 'last 60 s' : 'the last 60 seconds', x + w / 2, y + h + (n ? 10 : 15), px, '#4A5B66', 'center', 700);
      function curve(f, col, lb){ c.beginPath(); var a = 0, X9 = 0, Y9 = 0; H0.forEach(function(p){ if(p[0] < t0) return; X9 = X1(p[0]); Y9 = Y1(f(p)); if(a++){ c.lineTo(X9, Y0); c.lineTo(X9, Y9); } else c.moveTo(X9, Y9); Y0 = Y9; }); if(!a) return; c.lineJoin = 'round'; c.lineWidth = n ? 2 : 2.8; c.strokeStyle = col; c.stroke(); ball(c, X9, Y9, n ? 3.5 : 5, col); return [X9, Y9]; } var Y0 = 0;
      if(two) S.st.groups.forEach(function(g, k){ curve(function(p){ return p[k + 1]; }, DYE[k]); }); else { curve(function(p){ return p[1]; }, LEFT); curve(function(p){ return N - p[1]; }, RIGHT); }
    }
    /* the lens: why it wanders. Water molecules knock the marked one from all sides */
    function lens(c){
      var q = G.p2, n = G.nar, t = K.reduced() ? 1 : clock, tt = n ? 13 : 24, R = Math.min(q.w * 0.42, (q.h - (n ? 48 : 74)) / 2), x = q.x + q.w / 2, y = q.y + (n ? 24 : 40) + R, p = S.sim.P[S.tag], i; card(c, q.x, q.y, q.w, q.h, n ? 7 : 9, 'rgba(23,40,52,.92)'); text(c, 'The marked one', x, q.y + (n ? 12 : 20), n ? 12 : 15, '#fff', 'center', 900);
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = lg(c, 0, y - R, 0, y + R, ['#CDEAF7', '#8FC6E2']); c.fill(); c.clip(); var a0 = p ? Math.atan2(p.vy, p.vx) : 0, r = R * 0.3; for(i = 0; i < 26; i++){ var a = i * 2.4 + Math.sin(t * (1.5 + rnd(i, 1)) + i) * 0.5, d = R * (0.5 + 0.5 * rnd(i, 2)) + Math.sin(t * (3 + rnd(i, 3) * 4) + i * 1.7) * R * 0.1; water(c, x + Math.cos(a) * d, y + Math.sin(a) * d, R * 0.085, t * 2 * (rnd(i, 4) - 0.5) + i, 0.95); }
      var hit = p ? clamp(p.t * X.TURN, 0, 1) : 1, hx = x - Math.cos(a0) * (r * 1.25 + (1 - hit) * R * 0.3), hy = y - Math.sin(a0) * (r * 1.25 + (1 - hit) * R * 0.3); water(c, hx, hy, R * 0.105, t * 3, 1); put(c, '#F0A81C', x + Math.cos(a0) * 2, y + Math.sin(a0) * 2, r, a0); c.restore(); c.lineWidth = n ? 3 : 5; c.strokeStyle = '#E9DDBE'; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
      c.save(); c.translate(x, y); c.rotate(a0); arrow(c, r * 1.1, R * 0.88, 0, n ? 3 : 5, INK); c.restore();
      var k = S.now.n; text(c, n ? 'crossed ' + k + '×' : 'has crossed ' + k + (k === 1 ? ' time' : ' times'), x, q.y + q.h - (n ? 11 : 17), n ? 11.5 : 14, '#FFE28A', 'center', 900);
    }

    /* ================================================================ how far */
    var DRAW = {
      bact: function(c, w){ var h = w * 0.40, x; c.strokeStyle = '#3E7D5C'; c.lineWidth = Math.max(1, w * 0.012); c.lineCap = 'round'; for(var i = 0; i < 4; i++){ c.beginPath(); for(x = 0; x <= 20; x++) c[x ? 'lineTo' : 'moveTo'](w * (0.93 + x * 0.018), -h * (0.3 + i * 0.13) + Math.sin(x * 0.7 + i + clock * 5) * h * 0.09); c.stroke(); } round(c, 0, -h, w, h, h / 2); c.fillStyle = lg(c, 0, -h, 0, 0, ['#BFE8B5', '#6FB77C', '#2F7A55']); c.fill(); c.strokeStyle = '#1F5A3C'; c.lineWidth = Math.max(1.5, w * 0.012); c.stroke(); c.strokeStyle = 'rgba(20,70,50,.55)'; c.lineWidth = Math.max(1, w * 0.01); c.beginPath(); for(x = 0; x <= 200; x++) c[x ? 'lineTo' : 'moveTo'](w * (0.25 + x * 0.0025), -h * 0.5 + Math.sin(x * 0.22) * h * 0.18); c.stroke(); return h; },
      cell: function(c, w){ var h = w * 0.72, i; c.beginPath(); for(i = 0; i <= 140; i++){ var a = i / 140 * 2 * PI, k = 1 + 0.03 * Math.sin(a * 5 + clock); c[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * w * 0.485 * k, -h / 2 + Math.sin(a) * h * 0.485 * k); } c.closePath(); var g = c.createRadialGradient(w * 0.4, -h * 0.6, w * 0.05, w / 2, -h / 2, w * 0.55); g.addColorStop(0, '#FFF0F2'); g.addColorStop(0.7, '#F3C3CF'); g.addColorStop(1, '#D98DA4'); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, w * 0.013); c.strokeStyle = '#A34E6C'; c.stroke(); for(i = 0; i < 9; i++){ c.save(); c.translate(w * (0.18 + rnd(i, 1) * 0.64), -h * (0.2 + rnd(i, 2) * 0.6)); c.rotate(rnd(i, 3) * 3); c.beginPath(); c.ellipse(0, 0, w * 0.045, w * 0.02, 0, 0, 7); c.fillStyle = '#E59A55'; c.fill(); c.strokeStyle = '#A9612A'; c.lineWidth = 1; c.stroke(); c.restore(); } ball(c, w * 0.53, -h * 0.5, w * 0.14, '#8A6BC4'); ball(c, w * 0.56, -h * 0.47, w * 0.045, '#5A3D96'); return h; },
      para: function(c, w){ var h = w * 0.36, i; function sh(){ c.beginPath(); c.moveTo(0, -h * 0.42); c.bezierCurveTo(w * 0.05, -h * 1.02, w * 0.5, -h * 0.92, w * 0.75, -h * 0.98); c.bezierCurveTo(w * 1.02, -h * 0.92, w * 1.03, -h * 0.2, w * 0.8, -h * 0.05); c.bezierCurveTo(w * 0.5, h * 0.05, w * 0.35, -h * 0.28, w * 0.2, -h * 0.12); c.bezierCurveTo(w * 0.05, 0, -w * 0.02, -h * 0.2, 0, -h * 0.42); c.closePath(); } c.strokeStyle = '#7E9A5A'; c.lineWidth = Math.max(1, w * 0.004); for(i = 0; i < 46; i++){ var a = i / 46 * 2 * PI, x = w * 0.5 + Math.cos(a) * w * 0.5, y = -h * 0.5 + Math.sin(a) * h * 0.46; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + 0.5 * Math.sin(clock * 6 + i * 0.6)) * w * 0.035, y + Math.sin(a + 0.5 * Math.sin(clock * 6 + i * 0.6)) * w * 0.035); c.stroke(); } sh(); c.fillStyle = lg(c, 0, -h, 0, 0, ['#F0F6CF', '#C9DD92', '#97B65E']); c.fill(); c.strokeStyle = '#5C7A35'; c.lineWidth = Math.max(1.5, w * 0.008); c.stroke(); ball(c, w * 0.52, -h * 0.55, h * 0.17, '#7D9BC4'); for(i = 0; i < 6; i++) ball(c, w * (0.2 + rnd(i, 1) * 0.6), -h * (0.3 + rnd(i, 2) * 0.45), h * 0.06, '#D49A4A'); return h; },
      ant: function(c, w){ var h = w * 0.42, i, g = Math.sin(clock * 7); c.strokeStyle = '#3A1C10'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = Math.max(1.3, w * 0.016); for(i = 0; i < 3; i++) [-1, 1].forEach(function(s){ var x = w * (0.44 + i * 0.07), k = g * s * (i % 2 ? 1 : -1) * w * 0.02; c.globalAlpha = s > 0 ? 1 : 0.65; c.beginPath(); c.moveTo(x, -h * 0.42); c.lineTo(x + (i - 1) * w * 0.12 + s * w * 0.02, -h * 0.68); c.lineTo(x + (i - 1) * w * 0.2 + s * w * 0.03 + k, 0); c.stroke(); }); c.globalAlpha = 1; c.beginPath(); c.moveTo(w * 0.8, -h * 0.68); c.quadraticCurveTo(w * 0.88, -h * 1.05, w * 0.98, -h * 0.78); c.moveTo(w * 0.8, -h * 0.68); c.quadraticCurveTo(w * 0.84, -h * 1.15, w * 0.93, -h * 1.0); c.stroke(); [[0.19, 0.50, 0.19, 0.25], [0.41, 0.46, 0.045, 0.09], [0.54, 0.48, 0.11, 0.15], [0.77, 0.52, 0.115, 0.21]].forEach(function(e){ c.save(); c.translate(e[0] * w, -e[1] * h); c.scale(e[2] * w, e[3] * h); ball(c, 0, 0, 1, '#8A3E1E'); c.restore(); }); c.fillStyle = '#120804'; c.beginPath(); c.arc(w * 0.81, -h * 0.58, w * 0.016, 0, 7); c.fill(); return h; },
      apple: function(c, w){ var h = w * 0.88; c.beginPath(); c.moveTo(w * 0.5, -h * 0.90); c.bezierCurveTo(w * 0.3, -h * 1.05, -w * 0.02, -h * 0.95, 0, -h * 0.55); c.bezierCurveTo(w * 0.02, -h * 0.15, w * 0.26, h * 0.02, w * 0.42, -h * 0.01); c.quadraticCurveTo(w * 0.5, -h * 0.05, w * 0.58, -h * 0.01); c.bezierCurveTo(w * 0.74, h * 0.02, w * 0.98, -h * 0.15, w, -h * 0.55); c.bezierCurveTo(w * 1.02, -h * 0.95, w * 0.7, -h * 1.05, w * 0.5, -h * 0.90); c.closePath(); var g = c.createRadialGradient(w * 0.32, -h * 0.68, w * 0.04, w * 0.5, -h * 0.5, w * 0.62); g.addColorStop(0, '#FFC9B0'); g.addColorStop(0.35, '#E2503E'); g.addColorStop(1, '#8E1B22'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6C1219'; c.lineWidth = Math.max(1.2, w * 0.007); c.stroke(); c.strokeStyle = '#5B3A1E'; c.lineWidth = Math.max(2, w * 0.025); c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.5, -h * 0.88); c.quadraticCurveTo(w * 0.52, -h * 1.02, w * 0.57, -h * 1.09); c.stroke(); c.beginPath(); c.moveTo(w * 0.53, -h * 0.98); c.quadraticCurveTo(w * 0.66, -h * 1.17, w * 0.8, -h * 1.04); c.quadraticCurveTo(w * 0.68, -h * 0.93, w * 0.53, -h * 0.98); c.fillStyle = '#4F9A48'; c.fill(); return h * 1.1; },
      trunk: function(c, w){ var h = w * 0.72, i; c.save(); c.translate(w / 2, -h / 2); c.scale(1, h / w); c.beginPath(); for(i = 0; i <= 60; i++){ var a = i / 60 * 2 * PI, k = 0.49 + 0.012 * Math.sin(a * 13) + 0.008 * Math.sin(a * 29); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * w * k, Math.sin(a) * w * k); } c.closePath(); c.fillStyle = '#5B4029'; c.fill(); c.beginPath(); c.arc(0, 0, w * 0.452, 0, 7); var g = c.createRadialGradient(0, 0, w * 0.02, 0, 0, w * 0.46); g.addColorStop(0, '#B07B45'); g.addColorStop(0.6, '#D9AE74'); g.addColorStop(1, '#EDD3A4'); c.fillStyle = g; c.fill(); for(i = 1; i < 17; i++){ c.beginPath(); c.ellipse(Math.sin(i) * w * 0.004, Math.cos(i * 2) * w * 0.004, w * 0.0265 * i, w * 0.026 * i, i, 0, 7); c.strokeStyle = i % 4 ? 'rgba(120,76,34,.4)' : 'rgba(104,62,24,.75)'; c.lineWidth = Math.max(0.8, w * 0.004); c.stroke(); } c.strokeStyle = 'rgba(80,46,18,.7)'; c.lineWidth = Math.max(1, w * 0.005); c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.3, w * 0.16); c.stroke(); c.restore(); return h; }
    };
    var PATHS = {};
    function pathFor(i){ // a random walk that starts at the left post and ends at the right one; the farther, the more turns
      if(PATHS[i]) return PATHS[i]; var n = Math.round(50 + i * 34), r = M.rng(500 + i), x = 0, y = 0, a = [[0, 0]], j; for(j = 0; j < n; j++){ x += (r() - 0.5) * 2; y += (r() - 0.5) * 2; a.push([x, y]); } var ex = x, ey = y, sc = 1.5 / Math.sqrt(n), out = a.map(function(p, k){ var t = k / n; return [t + (p[0] - ex * t) * sc * 0.13, (p[1] - ey * t) * sc * 1.5]; });
      function fold(v, lo, hi){ var w = hi - lo; v = ((v - lo) % (2 * w) + 2 * w) % (2 * w); return lo + (v > w ? 2 * w - v : v); } return (PATHS[i] = out.map(function(p){ return [fold(p[0], 0, 1), fold(p[1], -0.42, 0.42)]; }));
    }
    function farOf(c){
      var R = G.rd, W = G.w, um = Math.pow(10, V.z), lv = V.z / 6, q = S.q, open = q && !q.done, n = G.nar, st = S.st, i, x, y;
      c.save(); c.beginPath(); c.rect(0, 0, G.W, G.H); c.clip(); c.fillStyle = lg(c, 0, 0, 0, G.h, [hex('#2C3F78', '#9FCDEB', lv), hex('#5C78B4', '#CFE8F3', lv), hex('#9FB6DD', '#E8EFD6', lv)]); c.fillRect(0, 0, G.W, G.H); // from the glow of a microscope to daylight
      for(i = 0; i < 26; i++){ var z = 20 + rnd(i, 3) * 60; c.fillStyle = 'rgba(255,255,255,' + (0.10 * (1 - lv) + 0.02) + ')'; c.beginPath(); c.arc(rnd(i, 1) * G.W + Math.sin(clock * 0.2 + i) * 12, rnd(i, 2) * G.h, z, 0, 7); c.fill(); }
      c.fillStyle = lg(c, 0, R.y, 0, G.H, [hex('#3E5496', '#8FB072', lv), hex('#26366B', '#54783F', lv)]); c.fillRect(0, R.y - 5, G.W, G.H - R.y + 5); c.restore();
      // the things, at their true size on this road
      c.save(); c.beginPath(); c.rect(0, R.top - 10, G.side ? G.w : G.W, R.y - R.top + 10); c.clip(); var grow = q && q.p.ask === 'times' ? q.p.k : 0; if(grow){ [[1, 0.42], [1 / grow, 1]].forEach(function(o){ c.save(); c.globalAlpha = o[1]; c.translate(R.x, R.y - 3); var hh = DRAW.cell(c, R.w * o[0]); c.restore(); tags.push({ t: { name: o[0] === 1 ? 'after' : 'before' }, x: o[0] === 1 ? R.x + R.w * 0.62 : R.x, w: R.w * o[0] * (o[0] === 1 ? 0.3 : 1), h: hh, f: 1, plain: 1 }); }); }
      (grow ? [] : X.THINGS).map(function(t){ return { t: t, f: t.um / um }; }).filter(function(o){ return o.f > 0.045 && o.f < 2.75; }).sort(function(a, b){ return b.f - a.f; }).forEach(function(o, k, all){ var w = o.f * R.w, a = clamp((o.f - 0.045) / 0.03, 0, 1) * clamp((2.75 - o.f) / 0.4, 0, 1), bigger = k > 0; x = bigger ? R.x + R.w - w - 30 : R.x; c.save(); c.globalAlpha = a; c.translate(x, R.y - 3); c.fillStyle = 'rgba(10,20,30,.22)'; c.beginPath(); c.ellipse(w / 2, 1, w * 0.5, Math.min(9, w * 0.05), 0, 0, 7); c.fill(); o.h = DRAW[o.t.id](c, w); c.restore(); o.x = x; o.w = w; o.a = a; if(a > 0.5) tags.push(o); });
      c.restore(); 
      // the road: a channel of water with a post at each end
      c.fillStyle = 'rgba(10,24,40,.35)'; round(c, R.x - 14, R.y + 4, R.w + 28, R.h, R.h / 2); c.fill(); round(c, R.x - 14, R.y, R.w + 28, R.h, R.h / 2); c.fillStyle = lg(c, 0, R.y, 0, R.y + R.h, ['#8CCBEA', '#C9EAF8']); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke();
      var id = STOPS.reduce(function(b, v, k){ return Math.abs(Math.log10(v) - V.z) < Math.abs(Math.log10(STOPS[b]) - V.z) ? k : b; }, 0), P = pathFor(id), f = K.reduced() ? 1 : clamp(trip.t / 5.6, 0, 1), m = f * (P.length - 1), cy = R.y + R.h / 2, k = Math.floor(m);
      function at(p){ return [R.x + p[0] * R.w, cy + p[1] * R.h * 0.9]; } c.save(); round(c, R.x - 14, R.y, R.w + 28, R.h, R.h / 2); c.clip(); c.lineJoin = c.lineCap = 'round'; c.beginPath(); for(i = 0; i <= k; i++){ var a = at(P[i]); c[i ? 'lineTo' : 'moveTo'](a[0], a[1]); } var e = at(P[k]), e2 = at(P[Math.min(k + 1, P.length - 1)]), hd = [mix(e[0], e2[0], m - k), mix(e[1], e2[1], m - k)]; c.lineTo(hd[0], hd[1]); c.strokeStyle = 'rgba(122,80,0,.85)'; c.lineWidth = n ? 1.6 : 2.2; c.stroke(); c.restore();
      [[R.x, '#fff'], [R.x + R.w, TIME]].forEach(function(p, i){ c.strokeStyle = '#1B2A33'; c.lineWidth = 3; c.beginPath(); c.moveTo(p[0], R.y - (i ? 26 : 8)); c.lineTo(p[0], R.y + R.h); c.stroke(); if(i){ c.fillStyle = TIME; c.beginPath(); c.moveTo(p[0], R.y - 26); c.lineTo(p[0] + 22, R.y - 19); c.lineTo(p[0], R.y - 11); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); } }); put(c, '#F0A81C', hd[0], hd[1], n ? 8 : 10.5, clock * 2);
      y = R.y + R.h + (n ? 11 : 15); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(R.x, y - 6); c.lineTo(R.x, y + 6); c.moveTo(R.x, y); c.lineTo(R.x + R.w, y); c.moveTo(R.x + R.w, y - 6); c.lineTo(R.x + R.w, y + 6); c.stroke(); pill(c, grow ? grow + ' times as wide' : X.dist(+um.toPrecision(2)), R.x + R.w / 2, y, INK, 'center', n ? 13 : 16);
      var px = n ? 12 : 14.5; tags.forEach(function(o){ var yy = Math.max(R.top + (q && q.done ? 48 : 14), R.y - o.h - (n ? 14 : 18)), xx = o.f > 1 ? R.x + R.w * 0.5 : o.x + o.w / 2; pill(c, o.plain ? o.t.name : o.t.name + ', ' + X.dist(o.t.um), xx, yy, 'rgba(27,42,51,.88)', 'center', px); }); tags = [];
      if(q){ if(q.done) pill(c, farAnswer(q.p), R.x + R.w / 2, R.top + 6, TIME, 'center', n ? 14 : 18); } else { watch(c, f, um); ladder(c, um); }
    }
    var tags = [];
    function farAnswer(p){ return p.ask === 'times' ? p.key + ' times as long' : p.ask === 'back' ? X.dist(p.key) : 'about ' + String(+p.key.toPrecision(3)) + ' ' + p.unit; }
    function watch(c, f, um){ // the time that has passed for this one trip
      var q = G.p1, n = G.nar, T0 = X.time(um), t = T0 * f; card(c, q.x, q.y, q.w, q.h, 7, PAPER); var R = Math.min(q.h * 0.36, q.w * (n ? 0.24 : 0.23)), x = n ? q.x + R + 14 : q.x + R + 30, y = q.y + q.h / 2 + (n ? 4 : 6), i, tx = x + R + (n ? 12 : 26);
      c.fillStyle = '#54656F'; round(c, x - R * 0.12, y - R * 1.27, R * 0.24, R * 0.24, 3); c.fill(); c.beginPath(); c.arc(x, y, R * 1.08, 0, 7); c.fillStyle = lg(c, x - R, y - R, x + R, y + R, ['#E6EDF0', '#8B9AA3']); c.fill(); c.beginPath(); c.arc(x, y, R * 0.94, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(x, y); c.arc(x, y, R * 0.94, -PI / 2, -PI / 2 + f * 2 * PI); c.closePath(); c.fillStyle = 'rgba(11,110,99,.22)'; c.fill(); for(i = 0; i < 12; i++){ var a = i * PI / 6; c.strokeStyle = INK; c.lineWidth = i % 3 ? 1.2 : 2.4; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.88, y + Math.sin(a) * R * 0.88); c.lineTo(x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.75); c.stroke(); }
      var h = -PI / 2 + f * 2 * PI; c.strokeStyle = TIME; c.lineCap = 'round'; c.lineWidth = n ? 2.5 : 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(h) * R * 0.8, y + Math.sin(h) * R * 0.8); c.stroke(); ball(c, x, y, n ? 3 : 5, TIME); text(c, 'Typical time', tx, y - (n ? 30 : 44), n ? 11.5 : 14, '#4A5B66', 'left', 800); var big = X.say(T0).split(' '); text(c, big[0], tx, y - (n ? 7 : 7), n ? 23 : 38, TIME, 'left', 900); text(c, big[1], tx, y + (n ? 15 : 26), n ? 15 : 20, TIME, 'left', 900); if(!n) text(c, X.like(T0), tx, y + 54, 14, '#4A5B66', 'left', 800); else text(c, X.like(T0), tx, y + 34, 10.5, '#4A5B66', 'left', 800);
    }
    function ladder(c, um){ // both on scales where each step is ten times more
      var q = G.p2, n = G.nar, px = n ? 10.5 : 13, x = q.x + (n ? 42 : 66), w = q.w - (n ? 54 : 88), y = q.y + (n ? 24 : 38), h = q.h - (n ? 42 : 68), lo = -3.2, hi = 9.1, i; card(c, q.x, q.y, q.w, q.h, 7, PAPER); text(c, n ? 'Time' : q.w < 330 ? 'Ten times as far, 100 times as long' : 'Ten times as far, a hundred times as long', q.x + (n ? 8 : 14), q.y + (n ? 12 : 19), n ? 11.5 : q.w < 330 ? 12.5 : 14, INK, 'left', 900); function X2(z){ return x + w * z / 6; } function Y2(lt){ return y + h * (1 - (lt - lo) / (hi - lo)); }
      [[1e-3, '1 ms'], [1, '1 s'], [3600, '1 hour'], [31557600, '1 year']].forEach(function(t){ var yy = Y2(Math.log10(t[0])); c.strokeStyle = 'rgba(60,90,110,.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); text(c, t[1], x - 6, yy, px, '#4A5B66', 'right', 700); }); for(i = 0; i <= 6; i++){ c.strokeStyle = 'rgba(60,90,110,.12)'; c.beginPath(); c.moveTo(X2(i), y); c.lineTo(X2(i), y + h); c.stroke(); if(i % 3 === 0) text(c, ['1 µm', '', '', '1 mm', '', '', '1 m'][i], clamp(X2(i), x + 8, x + w - 6), y + h + (n ? 10 : 14), px, '#4A5B66', 'center', 700); }
      c.strokeStyle = TIME; c.lineWidth = n ? 2.4 : 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(X2(0), Y2(Math.log10(X.time(1)))); c.lineTo(X2(6), Y2(Math.log10(X.time(1e6)))); c.stroke(); var X9 = X2(Math.log10(um)), Y9 = Y2(Math.log10(X.time(um))); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(11,110,99,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X9, y + h); c.lineTo(X9, Y9); c.lineTo(x, Y9); c.stroke(); c.setLineDash([]); ball(c, X9, Y9, n ? 5 : 8, TIME);
    }

    function paint(){
      if(!G) return; var c = cx; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(S.st.view === 'far'){ farOf(c); return; } if(!G.tk) return; tankOf(c); if(G.p1){ counts(c); lens(c); }
    }

    /* ---- words */
    var lastLine = '', lastKind = '';
    function words(now){
      var st = S.st, q = S.q, t; if(q){ cv.setAttribute('aria-label', q.p.view === 'far' ? 'A molecule wanders along a road of ' + X.dist(q.p.um) + '.' : q.p.view === 'mix' ? 'A membrane with three substances. ' + q.p.names.map(function(m, i){ return m + ': ' + q.p.vals[i][0] + ' outside, ' + q.p.vals[i][1] + ' inside'; }).join('. ') + '.' : 'A tank with molecules on both sides of a wall.'); return; }
      if(st.view === 'far'){ var mv = !K.reduced() && V.z !== Math.log10(st.um); t = X.farLine(mv ? { um: Math.pow(10, V.z), was: 0 } : st); cause.say(t); if(mv) return; /* while the road still zooms, the line reads the road as drawn */ cv.setAttribute('aria-label', 'A road of ' + X.dist(st.um) + ' for one wandering molecule. Typical time: ' + X.say(X.time(st.um)) + '.'); say(cause.text()); refLater(); return; }
      var a = S.now; t = X.line({ left: a.left, right: a.right, win: a.win, pore: X.PORE[st.pore], t: a.t, two: st.groups.length > 1, from: [st.groups[0].left, st.groups[0].right] }); if(t !== lastLine){ lastLine = t; cause.say(t); } var kind = t.replace(/\d+|none/g, '#'); if(kind !== lastKind || now){ lastKind = kind; say(cause.text()); }
      cv.setAttribute('aria-label', 'A tank of water with a wall and a pore. ' + (st.groups.length > 1 ? 'Two dyes: ' + a.by.map(function(b, i){ return ['pink', 'green'][i] + ' ' + b[0] + ' left, ' + b[1] + ' right'; }).join('; ') : a.left + ' molecules on the left, ' + a.right + ' on the right') + '. In the last 10 seconds ' + a.win.r + ' crossed to the right and ' + a.win.l + ' to the left.');
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-rw-start', text: 'Drag the start', side: 'below', at: function(){ if(!G || !G.tk) return [0, 0]; var g = S.st.groups[0], n = G.nar ? 46 : 90; return [mix(G.tk.x + n, G.tk.x + G.tk.w - n, g.right / Math.max(1, total())), 74]; } });
    var tour = K.tour({ key: 'gbi-rw', label: 'Show me how', steps: [
      { id: 'start', text: 'Drag this to set how many start on the left. Then watch the two arrows at the pore.', target: function(){ return kS.el.querySelector('.tk2-knob'); } },
      { id: 'tag', text: 'Mark another molecule. Does it know where the empty side is?', target: function(){ return bTag; } },
      { id: 'tab', text: 'Now open “How far” and make the road longer.', target: function(){ return tabs.el.querySelector('[data-v="far"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ if(S.tab !== 'tank') setTab('tank'); preset('all'); } tour.start(true); }
    var ref = el('div', 'rw-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var o = S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(!S.q && S.tab === 'far') o += '<h3 class="ls-title-l">Distance and time</h3>' + T.dataTable(['Distance', 'Typical time', 'As long as', 'About as big as'], [2, 20, 200, 5000, 1e5, 1e6].map(function(u, i){ return [X.dist(u), X.say(X.time(u)), X.like(X.time(u)), X.THINGS[i].a]; }), 'Sugar in water');
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Diffusion:</b> the net movement of a substance from high to low concentration that comes from random motion alone.</p><p><b>Net movement:</b> the crossings one way minus the crossings the other way.</p><p><b>Dynamic equilibrium:</b> as many cross one way as the other. The molecules go on moving.</p>' +
        '<h3 class="ls-title-l">How the tank works</h3><p>Every molecule runs straight for a moment, then gets a new direction drawn at random. The rule knows nothing about the other molecules or the sides. Whatever the crowd does comes out of that.</p><p>So the average number that leaves a side goes with the number on it. With 24 molecules the count at equilibrium is usually within 2 or 3 of 12.</p>' +
        '<h3 class="ls-title-l">How far</h3><p>In one direction the typical distance x takes t = x² ÷ (2D). For glucose in water D is about 600 µm² per second (BioNumbers 104089). Ten times as far takes a hundred times as long.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The molecules are drawn far too large, too few and very slow. One shape stands for every substance. Real ones are knocked about billions of times a second. Dissolved molecules here pass through each other, since in thin solutions they hardly meet. The drawn water does not steer them: it stands for the knocks. The lens shows one knock at a time.</p><p>The time is for still water. Inside a cell, crowding makes it longer. In a cup or in blood, flow carries things much faster than wandering. The path on the road is drawn to end at the flag. Real ones end anywhere, and x is only their typical distance.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'rw-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|µg|cm|kg|hours?|days?)\b)/g, '$1\u00A0'); }
    function stOf(p){ if(p.view === 'far') return { view: 'far', um: p.um, was: 0 }; return { view: 'tank', groups: p.groups.map(function(g){ return { left: g.left, right: g.right }; }), pore: 'wide' }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; hold = false; wait = 0; trip.t = 0; if(st.view === 'far') V.z = Math.log10(st.um); else { S.tag = tagOf(st); fresh(); if(S.q && S.q.p.tag) place1(S.q.p); } G = null; bg = null; layout(true); words(true); run(); }
    function tagOf(st){ var q = S.q; if(q) return 0; return Math.min(S.tag, st.groups.reduce(function(a, g){ return a + g.left + g.right; }, 0) - 1); }
    function place1(p){ var m = S.sim.P[0]; if(p.tag > 0){ var o = S.sim.P[p.groups[0].left]; var x = m.x; m.x = o.x; o.x = x; m.s = 1; o.s = -1; } else m.x = /far from/.test(p.text) ? -0.85 : -0.14; m.y = HH * 0.46; }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'rw-form'), msg = el('div', 'rw-msg'), sol = el('ol', 'rw-sol'), act = el('div', 'rw-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'rw-num', '<span class="rw-lab">Your answer</span><span class="rw-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'rw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'rw-op', '<input type="radio" name="rw-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri rw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done || p.view === 'far'), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(set) return S.st.groups[0].left; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.options || set ? '' : M.fixed(p.key, Math.abs(p.key - Math.round(p.key)) < 0.005 ? 0 : 3).replace(/0+$/, '').replace(/\.$/, '');
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown){ setStart(p.way); wait = 0; } Z.n++; if(q.first && !shown) Z.right++;
        var ans = set ? (shown ? p.way + ' on the left and ' + (p.N - p.way) + ' on the right' : 'your start does it') : inp ? kv + (p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'rw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event(COURSE + '-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(S.sim && S.st.view === 'tank') S.sim.pore(X.PORE.wide); trip.t = 0; layout(true); fade(); run(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){} Z.cur = null;
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(S.tab === 'far' ? EXF : EXT); if(S.tab === 'tank') cue.show(); }
      refHtml(); if(user) T.event(COURSE + '-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'rw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EXT); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__rw = { S: S, G: function(){ return G; }, V: V, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, tab: setTab, start: setStart, ahead: function(n){ for(var i = 0; i < n * 50; i++){ S.sim.step(0.02); if(i % 4 === 0) trail(); if(i % 12 === 0) record(); } look(true); } };
  });
})();
