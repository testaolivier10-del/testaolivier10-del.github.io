/* Twin Lab of Introductory Psychology (intropsychology/tools/twin-lab.html): docs/tools-v2-ips-twin-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: heritability is the genetic share of the differences in one group as it lives now. Change the homes and it moves, though no gene changes.

   Sky: twelve pairs of twins in balloons; the height of a basket is how outgoing somebody is. It is built from three lengths that can be seen: the hill
   (home), the rope (genes) and a gust (all else). Drag a hill: homes differ more or less. Fields: two sunflower fields, one gap, the same number inside both.
   A holds what is drawn on its way to what is set (S.st); likeness, shares, averages and gaps are counted from what is drawn.
   Model: IpsMath.twinLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.IpsTools, M = window.IpsMath, K = window.LevlKit2, X = M && M.twinLab;
  if(!T || !X) return;
  var SLUG = 'twin-lab', TOP = 90; // the sky ends at 90 points
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2230', GENE = '#C2410C', HOME = '#2C7A3F', ELSE = '#2F66A8', LIKE = '#5B2A86'; // genes, homes, all else, likeness: one color each, in the picture, on the bar and in the words
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); }
  function line(c, p, col, w, dash){ c.beginPath(); c.setLineDash(dash || []); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); }
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null;
  function pic(n){ var p = PIC[n]; if(!p){ p = PIC[n] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + n + '.webp'; } return p.complete && p.naturalWidth ? p : null; }
  // who rides: identical twins are the same person drawn twice, fraternal twins two people; the four stripes of a balloon stand for genes
  var WHO = { mz: [['female-cF', 'female-cF'], ['adult2-cC', 'adult2-cC'], ['adult-cB', 'adult-cB'], ['female2-cG', 'female2-cG'], ['adult3-cD', 'adult3-cD'], ['girl-cL', 'girl-cL']], dz: [['adult-cA', 'female-cH'], ['female2-cF', 'adult2-cJ'], ['girl-cL', 'child-cK'], ['adult3-cE', 'adult-cP'], ['adult2-cC', 'female2-cG'], ['female-cX', 'adult-cB']] };
  var STR = { mz: [['#E0503A', '#FFD23F', '#2F7FB8', '#FFF3DC'], ['#3F9B5B', '#FFF3DC', '#E98A2B', '#3F9B5B'], ['#7A4FA3', '#F4A7C0', '#FFF3DC', '#7A4FA3'], ['#1E8FA0', '#FFF3DC', '#E0503A', '#FFD23F'], ['#D8437A', '#FFF3DC', '#5BA7DC', '#D8437A'], ['#2F5FA8', '#FFD23F', '#FFF3DC', '#E98A2B']], dz: [[['#E0503A', '#FFF3DC', '#3F9B5B', '#FFD23F'], ['#E0503A', '#2F7FB8', '#3F9B5B', '#FFF3DC']], [['#7A4FA3', '#FFD23F', '#FFF3DC', '#E98A2B'], ['#7A4FA3', '#5BA7DC', '#FFF3DC', '#D8437A']], [['#1E8FA0', '#FFF3DC', '#D8437A', '#FFD23F'], ['#1E8FA0', '#E98A2B', '#D8437A', '#FFF3DC']], [['#2F5FA8', '#F4A7C0', '#FFF3DC', '#E0503A'], ['#2F5FA8', '#FFD23F', '#FFF3DC', '#3F9B5B']], [['#E98A2B', '#FFF3DC', '#7A4FA3', '#FFF3DC'], ['#E98A2B', '#3F9B5B', '#7A4FA3', '#FFD23F']], [['#D8437A', '#FFD23F', '#FFF3DC', '#2F7FB8'], ['#D8437A', '#FFF3DC', '#FFF3DC', '#1E8FA0']]] };
  function balloon(c, S, col, who){ // the floor of the basket is at (0, 0); S: width of the envelope
    var R = S / 2, cy = -S * 1.42, bw = S * 0.44, bh = S * 0.3, im = pic(who), i; c.lineWidth = Math.max(0.8, S * 0.022); c.strokeStyle = '#5A3A1C'; [-1, -0.35, 0.35, 1].forEach(function(t){ c.beginPath(); c.moveTo(t * bw * 0.46, -bh); c.lineTo(t * R * 0.5, cy + R * 0.86); c.stroke(); });
    if(im){ var ph = S * 1.32, pw = ph * im.naturalWidth / im.naturalHeight; c.save(); c.beginPath(); c.rect(-pw, -bh - S * 0.6, pw * 2, S * 0.62); c.clip(); c.drawImage(im, -pw / 2, -bh - S * 0.47, pw, ph); c.restore(); }
    rr(c, -bw / 2, -bh, bw, bh, S * 0.07, '#B5793F'); c.lineWidth = Math.max(0.7, S * 0.02); c.strokeStyle = 'rgba(80,42,12,.5)'; for(i = 1; i < 3; i++){ c.beginPath(); c.moveTo(-bw / 2, -bh * i / 3); c.lineTo(bw / 2, -bh * i / 3); c.stroke(); } rr(c, -bw / 2 - S * 0.02, -bh - S * 0.03, bw + S * 0.04, S * 0.075, S * 0.03, '#8A5426');
    function env(rx, f){ c.beginPath(); c.moveTo(0, cy + R * 1.02); c.bezierCurveTo(-rx * 0.62, cy + R * 0.86, -rx * 1.0, cy + R * 0.42, -rx, cy); c.bezierCurveTo(-rx, cy - R * 0.62, -rx * 0.56, cy - R, 0, cy - R); c.bezierCurveTo(rx * 0.56, cy - R, rx, cy - R * 0.62, rx, cy); c.bezierCurveTo(rx * 1.0, cy + R * 0.42, rx * 0.62, cy + R * 0.86, 0, cy + R * 1.02); c.fillStyle = f; c.fill(); }
    env(R, col[0]); env(R * 0.74, col[1]); env(R * 0.48, col[2]); env(R * 0.2, col[3]); rr(c, -R * 0.3, cy + R * 0.84, R * 0.6, R * 0.17, R * 0.06, '#5A3A1C');
    var g = c.createRadialGradient(-R * 0.36, cy - R * 0.42, R * 0.05, 0, cy, R * 1.15); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.4, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(30,10,40,.34)'); env(R, g);
  }
  function house(c, x, y, s, i){ var w = 13 * s, h = 9 * s; box(c, x - w / 2, y - h, w, h, ['#FFF3DC', '#F7DFC2', '#F3E9E0', '#FFE7B8'][i % 4]); poly(c, [x - w * 0.62, y - h, x, y - h - 8 * s, x + w * 0.62, y - h], ['#C4532F', '#8E4B32', '#A8402A', '#6D5A78'][i % 4]); box(c, x - w * 0.12, y - h * 0.6, w * 0.25, h * 0.6, '#6E4326'); box(c, x - w * 0.42, y - h * 0.75, w * 0.2, h * 0.3, '#FFD66B'); box(c, x + w * 0.22, y - h * 0.75, w * 0.2, h * 0.3, '#FFD66B'); }
  function flower(c, h, s, petal, sway){ // a sunflower h high, its foot at (0, 0)
    var tx = sway * h, i, a; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -h * 0.55, tx, -h); c.lineWidth = Math.max(1.6, 3.4 * s); c.strokeStyle = '#4C8B3A'; c.lineCap = 'round'; c.stroke(); [[0.3, 1], [0.44, -1], [0.6, 1]].forEach(function(q){ var ly = -h * q[0], lx = tx * q[0] * q[0]; c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx + q[1] * 11 * s, ly - 13 * s, lx + q[1] * 20 * s, ly - 3 * s); c.quadraticCurveTo(lx + q[1] * 10 * s, ly + 3 * s, lx, ly); c.fillStyle = q[1] > 0 ? '#5CA046' : '#478536'; c.fill(); });
    c.save(); c.translate(tx, -h); for(i = 0; i < 14; i++){ a = i * Math.PI / 7; c.beginPath(); c.ellipse(Math.cos(a) * 9.4 * s, Math.sin(a) * 9.4 * s, 5.6 * s, 2.7 * s, a, 0, 7); c.fillStyle = i % 2 ? petal[0] : petal[1]; c.fill(); } dot(c, 0, 0, 6.6 * s, null, '#5B3417'); dot(c, -1.2 * s, -1.4 * s, 3.8 * s, null, '#7D4C24'); c.restore();
  }
  var PET = [['#FFC62B', '#F2A413'], ['#FF9A4D', '#E8702A']];

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, st: null }, tab = 'sky', dpr = 1, font = 'sans-serif', bg = null;
    var EX = { sky: { mode: 'sky', v: 5, lift: 0, apart: 0, soil: 0, seeds: 0 }, fields: { mode: 'fields', v: 5, lift: 0, apart: 0, soil: 30, seeds: 0 } }; S.st = EX.sky;

    /* ---- the stage */
    var WHY = { sky: 'How much of the differences goes with genes?', fields: 'Two fields, one gap. Is it the seeds?' };
    var stage = el('div', 'tw-stage'), head = K.head({ purpose: WHY.sky, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'sky', items: [{ value: 'sky', label: 'Inside one group', short: 'Inside one group' }, { value: 'fields', label: 'Between two groups', short: 'Between groups' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'tw-row'), B = {};
    function btn0(k, t, fn, tog){ var b = el('button', 'tw-b', t); b.type = 'button'; if(tog != null) b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function(){ first(); fn(); T.event('intropsychology-tool-use', { tool: SLUG, what: k }); sync(); go2(); }); row.appendChild(b); B[k] = b; return b; }
    btn0('alike', 'Homes alike', function(){ S.st.v = 0; tour.did('hill'); }, 1); btn0('far', 'Homes very different', function(){ S.st.v = 10; tour.did('hill'); }, 1); btn0('lift', 'Every home livelier', function(){ S.st.lift = S.st.lift ? 0 : 1; tour.did('lift'); }, 1); btn0('apart', 'Raised apart', function(){ S.st.apart = S.st.apart ? 0 : 1; tour.did('apart'); }, 1);
    btn0('one', 'Seeds from one bag', function(){ S.st.seeds = 0; }, 1); btn0('two', 'Another bag for field 2', function(){ S.st.seeds = X.PL.bag; }, 1); btn0('test', 'Same soil for both', function(){ S.st.soil = 0; }, 1);
    btn0('reset', K.icon('again') + '<span>Start again</span>', function(){ Object.assign(S.st, tab === 'sky' ? { v: 5, lift: 0, apart: 0 } : { soil: 30, seeds: 0 }); }).classList.add('tw-again');
    var scene = el('div', 'tw-scene', '<svg class="tw-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="tw-cv" role="img"></canvas>'), svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'tw-below'); below.hidden = true; var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'tw-why'); why.appendChild(cause.el); var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }
    function first(){ cue.hide(true); cue2.hide(true); }
    var kH = K.drag(layer, { key: 'ips-tw-hill', label: 'How much homes differ', min: 0, max: 10, step: 0.5, value: 5, track: [0, 1, 0, 0], chip: false, valuetext: function(v){ return v === 0 ? 'all homes alike' : v === 10 ? 'homes very different' : 'homes differ, ' + v + ' of 10'; }, onInput: function(v){ S.st.v = v; first(); if(v <= 1 || v >= 8) tour.did('hill'); sync(); go2(); } });
    var kS = K.drag(layer, { key: 'ips-tw-soil', label: 'The soil of field 2, from poor to as good as field 1', min: 0, max: 40, step: 2, value: 10, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v === 40 ? 'as good as field 1' : 'costs the plants ' + (40 - v) + ' centimeters'; }, onInput: function(v){ S.st.soil = 40 - v; first(); sync(); go2(); } });
    kH.el.classList.add('is-hill'); kS.el.classList.add('is-soil');
    function sync(){ var o = S.st, q = !!S.q; kH.hide(q || o.mode !== 'sky'); kS.hide(q || o.mode !== 'fields'); if(q) return; kH.value(o.v); kS.value(40 - o.soil); ['alike', 'far', 'lift', 'apart'].forEach(function(k){ B[k].hidden = tab !== 'sky'; }); ['one', 'two', 'test'].forEach(function(k){ B[k].hidden = tab !== 'fields'; }); var P = { alike: o.v === 0, far: o.v === 10, lift: !!o.lift, apart: !!o.apart, one: !o.seeds, two: !!o.seeds, test: !o.soil }; Object.keys(P).forEach(function(k){ B[k].setAttribute('aria-pressed', P[k] ? 'true' : 'false'); }); }

    /* ================================================================ layout */
    var G = null, SPR = {}; LOADED = function(){ SPR = {}; bg = null; if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; }
    function md(){ return S.st.mode; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; scene.style.height = (S.q ? { sky: ph ? 520 : 600, four: ph ? 330 : 420, adopt: ph ? 290 : 380, inter: ph ? 330 : 420, fields: ph ? 340 : 440 }[md()] : tab === 'sky' ? clamp(vh - 230, ph ? 590 : 620, ph ? 660 : 760) : clamp(vh - 260, ph ? 430 : 520, ph ? 500 : 640)) + 'px'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var nar = W < 620, g = { W: W, H: H, nar: nar, ax: nar ? 27 : 40 }, stack = nar || S.q && W < 900 && H > 500; if(md() === 'sky'){ g.bar = nar ? 74 : 70; var h = H - g.bar, gap = nar ? 58 : 84; g.stack = stack; if(stack) g.P = [{ x: g.ax, y: 0, w: W - g.ax - gap, h: h / 2, k: 'mz' }, { x: g.ax, y: h / 2, w: W - g.ax - gap, h: h / 2, k: 'dz' }]; else { var w = (W - g.ax - gap - 10) / 2; g.P = [{ x: g.ax, y: 0, w: w, h: h, k: 'mz' }, { x: g.ax + w + gap, y: 0, w: w, h: h, k: 'dz' }]; }
        g.slot = g.P[0].w / X.N; g.S = Math.min(g.slot * 0.42, g.P[0].h * 0.12, 50); g.P.forEach(function(p){ p.y0 = p.y + p.h - 3; p.y1 = p.y + g.S * 1.98 + (nar ? 23 : 37); }); }
      G = g; bg = null; SPR = {}; place(); paint();
    }
    function pY(p, v){ return mix(p.y0, p.y1, v / TOP); }
    function tx(p, i, k){ return p.x + G.slot * (i + 0.5 + (k ? 0.225 : -0.225)); }
    function place(){ if(!G) return; if(md() === 'sky' && G.P){ var p = G.P[0], top = X.sky({ v: 10, lift: S.st.lift, apart: 0 }).mz[1][0].land, low = X.LAND + (S.st.lift ? X.LIFT : 0), x = p.x + G.slot * 1.5, d = G.nar ? 17 : 24; kH.place([x, pY(p, low) + d, x, pY(p, top) + d]); } if(md() === 'fields' && !S.q){ var f = fg(); kS.place([f.kx0, f.ky, f.kx1, f.ky]); } [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ what is drawn, on its way to what is set */
    var A = {}, raf = 0, last = 0, now0 = 0, seen = true, was = true, wordsAt = 0, SP = { v: 14, lift: 1.6, apart: 1.3, soil: 45, seeds: 24, t: 0.8 };
    function goal(){ var o = S.st; return { v: o.v, lift: o.lift, apart: o.apart, soil: o.soil, seeds: o.seeds, t: o.t || 0 }; }
    function snap(){ A = goal(); }
    function settled(){ var g = goal(); return Object.keys(g).every(function(k){ return A[k] === g[k]; }); }
    function go2(){ if(K.reduced()){ snap(); place(); paint(); words(); return; } was = false; place(); words(); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(v, t, d){ return v < t ? Math.min(t, v + d) : Math.max(t, v - d); }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ snap(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, g = goal(); last = t; now0 += dt; Object.keys(g).forEach(function(k){ A[k] = near(A[k], g[k], dt * SP[k]); }); paint(); var ok = settled(); if(ok !== was || !ok && now0 - wordsAt > 0.15){ was = ok; wordsAt = now0; words(); } if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    var memo = {};
    function now(){ // the pairs as they are drawn at this moment
      var id = [A.v, A.lift, A.apart].join(); if(memo.id === id) return memo.w; var a = X.sky({ v: A.v, lift: 0, apart: 0 }), b = A.apart ? X.sky({ v: A.v, lift: 0, apart: 1 }) : a, t = ease(A.apart), L = ease(A.lift) * X.LIFT, f = function(P, Q){ return P.map(function(p, i){ return p.map(function(u, k){ var land = mix(u.land, Q[i][k].land, t) + L; return { land: land, rope: u.rope, gust: u.gust, y: land + u.rope + u.gust }; }); }); }, w = { mz: f(a.mz, b.mz), dz: f(a.dz, b.dz) }, r1 = Math.round(X.corr(w.mz) * 100) / 100, r2 = Math.round(X.corr(w.dz) * 100) / 100, k = X.split(r1, r2); if(A.apart > 0.5) k = { h: r1, c: null, e: Math.round((1 - r1) * 100) / 100 };
      w.rMZ = r1; w.rDZ = r2; w.h = k.h; w.c = k.c; w.e = k.e; var m = 0; w.mz.concat(w.dz).forEach(function(p){ m += p[0].y + p[1].y; }); w.mean = m / (4 * X.N); memo = { id: id, w: w }; return w;
    }

    /* ---- words: a verdict only once everything has come to rest */
    function words(){
      var o = S.st, ok = settled(), t; if(o.mode === 'sky'){ var w = now(); t = 'Twelve pairs of twins in balloons over hills. Identical twins are alike by ' + X.f2(w.rMZ) + ', fraternal twins by ' + X.f2(w.rDZ) + '. Average ' + Math.round(w.mean) + ' points.'; } else t = o.mode === 'fields' ? 'Two fields of sunflowers. Average heights ' + fm().map(function(v){ return X.num(v); }).join(' and ') + ' centimeters.' : 'A picture of the numbers in the problem.';
      cv.setAttribute('aria-label', t); if(S.q) return; cause.say(ok ? X.sentence(Object.assign({ tab: tab }, o)) : tab === 'sky' ? 'The genes stay as they are. Only the homes change.' : 'The plants grow into their new soil.'); if(ok) say(cause.el.textContent);
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, px, col, side, solid){ var w = wid(c, t, px) + px * 1.1, h = px * 1.66, x0 = clamp(side > 0 ? x : side < 0 ? x - w : x - w / 2, 2, G.W - w - 2); rr(c, x0, y - h / 2, w, h, h / 2, solid ? col : '#FFFDF6'); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); text(c, t, x0 + px * 0.55, y + 0.7, px, solid ? '#fff' : col); return [x0, x0 + w]; }
    function bob(i, k){ return K.reduced() ? 0 : Math.sin(now0 * (0.8 + rnd(i, 4) * 0.4) + i * 2 + k * 0.4) * (G.nar ? 0.6 : 1.1); }
    function sprite(id, S, col, who){ if(SPR[id]) return SPR[id]; var w = S * 1.1 + 4, h = S * 2 + 6, c0 = document.createElement('canvas'), c = c0.getContext('2d'); c0.width = Math.ceil(w * dpr); c0.height = Math.ceil(h * dpr); c.scale(dpr, dpr); c.translate(w / 2, h - 3); balloon(c, S, col, who); return (SPR[id] = { c: c0, w: w, h: h }); }
    function drawSky(c, W, y0, H, warm){ var g = c.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, '#7DBEE6'); g.addColorStop(0.65, '#CDE9F2'); g.addColorStop(1, warm || '#F5EBCB'); c.fillStyle = g; c.fillRect(0, y0, W, H); }
    function clouds(c, x, y, w, h, n){ var f = window.LevlFx && window.LevlFx.puff ? window.LevlFx.puff('#ffffff') : null; if(!f) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for(var i = 0; i < n; i++){ var r = 26 + rnd(i, 3) * 26, cx0 = x + ((rnd(i, 1) * (w + 200) + (K.reduced() ? 0 : now0 * (3 + rnd(i, 2) * 4))) % (w + 200)) - 100, cy0 = y + h * (0.08 + rnd(i, 5) * 0.5); c.globalAlpha = 0.75; c.drawImage(f, cx0 - r * 1.6, cy0 - r * 0.6, r * 3.2, r * 1.2); } c.restore(); }
    function paint(){
      if(!G) return; var c = cx, m = md(); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(m === 'sky') paintSky(c); else if(m === 'fields') paintFields(c); else if(m === 'four') paintFour(c); else if(m === 'adopt') paintAdopt(c); else if(m === 'inter') paintInter(c);
    }
    function ground(c, p, L, n){ // the hills of one panel: L holds the height of the land under each twin
      var pts = [], i, k, x, xs = [], ys = []; L.forEach(function(q, i){ [0, 1].forEach(function(k){ xs.push(tx(p, i, k)); ys.push(pY(p, q[k].land)); }); }); var x0 = n && !G.stack ? p.x : 0, x1 = p.x + p.w + (G.stack ? G.W - p.x - p.w : n ? 10 : 84); xs.unshift(x0 - 30); ys.unshift(ys[0] + 8); xs.push(p.x + p.w + G.slot * 0.55); ys.push(ys[ys.length - 1] + 12); xs.push(x1 + 40); ys.push(ys[ys.length - 1] + 2);
      for(x = x0; x <= x1; x += 3){ for(i = 0; i < xs.length - 2 && x > xs[i + 1]; i++); var u = clamp((x - xs[i]) / (xs[i + 1] - xs[i]), 0, 1); pts.push(x, mix(ys[i], ys[i + 1], ease(u))); }
      c.beginPath(); c.moveTo(x0, p.y0 + 4); for(i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineTo(pts[pts.length - 2], p.y0 + 4); c.closePath(); var g = c.createLinearGradient(0, pY(p, 38), 0, p.y0); g.addColorStop(0, '#8CC46A'); g.addColorStop(0.5, '#6FAF57'); g.addColorStop(1, '#4F8F48'); c.fillStyle = g; c.fill(); c.save(); c.clip(); for(k = 1; k < 7; k++){ c.beginPath(); for(i = 0; i < pts.length; i += 2){ var yy = pts[i + 1] + k * (G.nar ? 9 : 15); if(i) c.lineTo(pts[i], yy); else c.moveTo(pts[i], yy); } c.lineWidth = 1.4; c.strokeStyle = 'rgba(30,80,30,.16)'; c.stroke(); } for(i = 0; i < p.w / 11; i++){ var gx = p.x + rnd(i, 2 + n) * (x1 - x0), gi = clamp(Math.round((gx - x0) / 3) * 2, 0, pts.length - 2), gy = pts[gi + 1] + 5 + rnd(i, 3) * 40; line(c, [gx - 2, gy - 4, gx, gy, gx + 2, gy - 4], 'rgba(30,85,30,.34)', 1.1); if(i % 4 === 0) dot(c, gx + 6, gy - 2, 1.6, null, ['#FFF7D6', '#F2A7C3', '#FFD84D'][i / 4 % 3 | 0]); } c.restore();
      c.beginPath(); for(i = 0; i < pts.length; i += 2) if(i) c.lineTo(pts[i], pts[i + 1]); else c.moveTo(pts[i], pts[i + 1]); c.lineWidth = G.nar ? 2.5 : 4; c.strokeStyle = HOME; c.stroke();
    }
    function paintSky(c){
      var W = G.W, H = G.H, nar = G.nar, w = now(), n = 0; G.P.forEach(function(p, z){ if(!G.stack && z) return; drawSky(c, W, p.y, G.stack ? p.h : p.h); clouds(c, 0, p.y, W, p.h * 0.7, nar ? 3 : 6); });
      G.P.forEach(function(p, z){
        var L = w[p.k], i, k, S0 = G.S, right = p.x + p.w; [20, 40, 60, 80].forEach(function(v){ var y = pY(p, v); line(c, [p.x - (z && !G.stack ? 0 : 6), y, right + (G.stack ? 0 : -4), y], 'rgba(40,80,120,.17)', 1.2); });
        ground(c, p, L, z); if(!z || G.stack) [20, 40, 60, 80].forEach(function(v){ text(c, String(v), G.ax - (nar ? 5 : 9), pY(p, v), nar ? 10.5 : 12.5, '#38506A', 'right', 'rgba(230,243,250,.9)'); }); var ym = pY(p, w.mean); line(c, [p.x, ym, right, ym], 'rgba(255,255,255,.95)', 3.4, [2, 8]); line(c, [p.x, ym, right, ym], 'rgba(27,34,48,.7)', 1.6, [2, 8]);
        for(i = 0; i < X.N; i++){ var ap = ease(A.apart), hs = nar ? 0.72 : 1.15; if(!(i === 1 && z === 0 && !S.q)){ if(ap < 0.5) house(c, p.x + G.slot * (i + 0.5), pY(p, L[i][0].land) + 1, hs * (1 - ap), i + z * 2); } if(ap > 0.02) [0, 1].forEach(function(k){ house(c, tx(p, i, k) + G.slot * (k ? 0.12 : -0.12), pY(p, L[i][k].land) + 1, hs * 0.8 * ap, i + k + z * 2); }); }
        var hidden = p.k; for(i = 0; i < X.N; i++) for(k = 0; k < 2; k++){ var u = L[i][k], x = tx(p, i, k), yl = pY(p, u.land), yr = pY(p, u.land + u.rope), y = pY(p, u.y) + bob(i + z * 7, k), up = u.gust > 0, lw = nar ? 2.2 : 3.6; line(c, [x, yl, x, yr], '#FFE3C4', lw + 1.6); line(c, [x, yl, x, yr], GENE, lw); dot(c, x, yl, lw, lw * 0.7, '#7A3A12'); if(Math.abs(y - yr) > 3){ line(c, [x, yr, x, y + (up ? 6 : -6)], '#fff', lw + 1.4); line(c, [x, yr, x, y + (up ? 6 : -6)], ELSE, lw); var hh = Math.min(nar ? 5 : 8, Math.abs(y - yr)); poly(c, [x, y + (up ? 1 : -1), x - hh * 0.8, y + (up ? hh : -hh), x + hh * 0.8, y + (up ? hh : -hh)], ELSE); } dot(c, x, yr, lw * 1.05, null, '#FFF6E4'); dot(c, x, yr, lw * 0.62, null, GENE); }
        for(i = 0; i < X.N; i++){ var a = [tx(p, i, 0), pY(p, L[i][0].y) + bob(i + z * 7, 0) - S0 * 0.14], b = [tx(p, i, 1), pY(p, L[i][1].y) + bob(i + z * 7, 1) - S0 * 0.14]; [0, 1].forEach(function(k){ var q = k ? b : a, A0 = sprite(p.k + i + k, S0, z ? STR.dz[i][k] : STR.mz[i], WHO[p.k][i][k]); c.drawImage(A0.c, q[0] - A0.w / 2, q[1] + S0 * 0.14 - A0.h + 3, A0.w, A0.h); }); line(c, [a[0] + S0 * 0.22, a[1], b[0] - S0 * 0.22, b[1]], '#fff', nar ? 4 : 5.4); line(c, [a[0] + S0 * 0.22, a[1], b[0] - S0 * 0.22, b[1]], LIKE, nar ? 2.2 : 3.2); }
        if(!z){ var u1 = L[5][1], xx = tx(p, 5, 1) + (nar ? 9 : 16), px = nar ? 10.5 : 13.5, y3 = pY(p, u1.y), y2 = pY(p, u1.land + u1.rope), yg = Math.max(y2, y3) + (Math.abs(y2 - y3) < 1 ? 0 : 0), yA = (y2 + y3) / 2, yB = pY(p, u1.land + u1.rope / 2), hh2 = px * 1.9; if(Math.abs(yA - yB) < hh2) yB = yA + hh2; pill(c, 'all else', xx, yA, px, ELSE, 1, true); pill(c, 'genes', xx, yB, px, GENE, 1, true); pill(c, 'home', xx, Math.min(p.y0 - px, Math.max(yB + hh2, pY(p, u1.land) + 12)), px, HOME, 1, true); }
        var lab = (z ? 'Fraternal twins' : 'Identical twins') + (nar ? ': ' : ' are alike by ') + X.f2(z ? w.rDZ : w.rMZ), lp = nar ? 12.5 : 16; pill(c, lab, p.x + (nar ? 2 : 8), p.y + (nar ? 13 : 18), lp, LIKE, 1, true);
      });
      if(!nar) text(c, S.q ? 'score' : 'how outgoing', 8, pY(G.P[0], 86), 12, '#38506A', 'left', 'rgba(220,238,248,.9)'); if(A.lift > 0.02 || S.q) { var p0 = G.P[0], ue = w.mz[5][1], ye = (pY(p0, ue.y) + pY(p0, ue.land + ue.rope)) / 2; pill(c, 'average ' + Math.round(w.mean), nar ? W - 4 : p0.x + p0.w + 46, Math.min(pY(p0, w.mean), ye - (nar ? 21 : 26)), nar ? 11 : 13.5, INK, nar ? -1 : 0); }
      paintBar(c, w);
    }
    function paintBar(c, w){ // one bar for all the differences in the group
      var y = G.H - G.bar, W = G.W, nar = G.nar, px = nar ? 12.5 : 15; box(c, 0, y, W, G.bar, '#FBF5E8'); box(c, 0, y, W, 3, '#8C6F52'); var t = A.apart > 0.5 ? 'Genes: just the ' + X.f2(w.rMZ) : 'Genes: 2 × (' + X.f2(w.rMZ) + ' − ' + X.f2(w.rDZ) + ') = ' + X.f2(w.h), x0 = nar ? 10 : 300, x1 = W - (nar ? 10 : S.q ? 60 : 20), h = nar ? 30 : 36, yb = nar ? y + 36 : y + 18, x = x0, L = [['genes', w.h, GENE], ['homes', w.c, HOME], ['all else', w.e, ELSE]]; if(w.c == null) L = [['genes', w.h, GENE], ['homes and all else', w.e, '#4A5A6E']];
      if(!nar && wid(c, t, px) > 268) px *= 268 / wid(c, t, px); text(c, t, nar ? 12 : 20, nar ? y + 19 : y + 37, px, GENE); if(nar) text(c, 'of the differences', W - 10, y + 19, 11.5, '#5A5F69', 'right'); c.save(); c.beginPath(); c.roundRect(x0, yb, x1 - x0, h, 9); c.clip(); L.forEach(function(q){ var ww = (x1 - x0) * q[1], s1 = X.cap(q[0]) + ' ' + X.pc(q[1]), s2 = X.pc(q[1]), p2 = nar ? 12 : 15.5; box(c, x, yb, ww + 1, h, q[2]); if(wid(c, s1, p2) < ww - 10) text(c, s1, x + ww / 2, yb + h / 2 + 1, p2, '#fff', 'center'); else if(wid(c, s2, p2) < ww - 4) text(c, s2, x + ww / 2, yb + h / 2 + 1, p2, '#fff', 'center'); if(x > x0) box(c, x - 1, yb, 2, h, '#FBF5E8'); x += ww; }); c.restore();
    }

    /* ---- the fields: a cut through two pieces of land */
    function fg(){ var W = G.W, H = G.H, nar = G.nar, soil = nar ? 92 : 112, y0 = H - soil, y1 = nar ? 50 : 58, gap = nar ? 34 : 92, ax = nar ? 30 : 44, w = (W - ax - gap - 8) / 2; return { y0: y0, k: (y0 - y1) / 205, x: [ax, ax + w + gap], w: w, gap: gap, soil: soil, kx0: ax + w + gap + (nar ? 24 : 82), kx1: W - (nar ? 34 : 100), ky: y0 + soil * (nar ? 0.62 : 0.6) }; }
    function fm(){ var p = S.q && S.q.p.pic; if(p && p.m) return [p.m[0], mix(p.m[1], p.same[1], ease(A.t))]; return X.fields({ soil: A.soil, seeds: A.seeds }).m; }
    function soilBand(c, x, w, y, h, good, n){ var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hex('#D9BE8C', '#6B4528', good)); g.addColorStop(1, hex('#C4A26A', '#452A15', good)); c.fillStyle = g; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for(var i = 0; i < w * h / 420; i++){ var X0 = x + rnd(i, 1 + n) * w, Y0 = y + 8 + rnd(i, 2 + n) * h, q = rnd(i, 3); dot(c, X0, Y0, 1.5 + q * 3.4, 1.2 + q * 2, q > good ? 'rgba(245,232,200,.55)' : 'rgba(25,12,4,.35)'); } for(i = 0; i < Math.round(good * w / 95); i++){ X0 = x + rnd(i, 7 + n) * w; Y0 = y + h * (0.25 + rnd(i, 8) * 0.6); if(Math.abs(Y0 - y - h * 0.6) < 17 && Math.abs(X0 + 12 - x - w / 2) < 95) continue; /* not under the words */ var wv = K.reduced() ? 0 : Math.sin(now0 * 1.4 + i) * 2.4; c.beginPath(); c.moveTo(X0, Y0); c.quadraticCurveTo(X0 + 6, Y0 - 6 + wv, X0 + 12, Y0); c.quadraticCurveTo(X0 + 18, Y0 + 6 - wv, X0 + 24, Y0); c.lineWidth = 3.6; c.strokeStyle = '#E59A8C'; c.lineCap = 'round'; c.stroke(); } c.restore(); box(c, x, y - 3, w, 6, hex('#B9B26A', '#5E9A45', good)); }
    function bed(c, x, w, y, k, hs, pet, n, sc){ var N0 = hs.length, i; for(i = 0; i < N0; i++){ var fx = x + w * (i + 0.5) / N0, sw = K.reduced() ? 0.01 : Math.sin(now0 * 1.1 + i * 0.7 + n) * 0.016; c.save(); c.translate(fx, y); flower(c, hs[i] * k, sc, pet, sw); c.restore(); } }
    function cm(c, x, y0, k, top, nar){ for(var v = 0; v <= top; v += 50){ var y = y0 - v * k; line(c, [x - 6, y, x, y], '#38506A', 1.8); text(c, String(v), x - 8, y, nar ? 10.5 : 12.5, '#38506A', 'right'); } text(c, 'cm', nar ? 5 : 10, y0 - top * k - (nar ? 13 : 16), nar ? 10.5 : 12.5, '#38506A'); }
    function meanLine(c, x0, x1, y){ line(c, [x0, y, x1, y], '#fff', 4); line(c, [x0, y, x1, y], INK, 2.2, [7, 5]); }
    function paintFields(c){
      var f = fg(), nar = G.nar, W = G.W, m = fm(), p = S.q && S.q.p.pic, q = X.fields({ soil: 0, seeds: 0 }), base = X.PL.mean, h = p ? p.h : Math.round(q.h * 100), other = p ? S.q.p.k !== 'bag' : A.seeds > X.PL.bag / 2, good = p ? clamp(1 - (S.q.p.nums.f1 - S.q.p.nums.f2 - S.q.p.nums.sd) / 40 * (1 - ease(A.t)), 0, 1) : 1 - A.soil / 40; drawSky(c, W, 0, f.y0, '#E9F2D8'); clouds(c, 0, 0, W, f.y0 * 0.7, nar ? 3 : 6); for(var i = 0; i < 14; i++) dot(c, W * i / 13, f.y0 + 6, W / 15, 22 + rnd(i, 2) * 22, 'rgba(110,160,105,.45)');
      [0, 1].forEach(function(z){ var gd = z ? good : 1, x = f.x[z]; soilBand(c, x - (z ? f.gap / 2 : f.x[0]), f.w + (z ? f.gap / 2 + 8 : f.gap / 2 + f.x[0]), f.y0, f.soil, gd, z * 9); bed(c, x, f.w, f.y0, f.k, q.plants[z].map(function(v){ return v - base + m[z]; }), PET[z && other ? 1 : 0], z * 5, nar ? 0.62 : clamp(f.w / 13 / 38, 0.75, 1.15)); meanLine(c, x, x + f.w, f.y0 - m[z] * f.k); });
      box(c, f.x[1] - f.gap / 2 - 2, f.y0 - 4, 4, f.soil + 4, 'rgba(40,22,8,.5)'); cm(c, f.x[0] - 2, f.y0, f.k, 200, nar); var px = nar ? 11.5 : 15, xm = f.x[1] - f.gap / 2, ya = f.y0 - m[0] * f.k, yb = f.y0 - m[1] * f.k, gp = m[0] - m[1];
      [0, 1].forEach(function(z){ pill(c, 'Field ' + (z + 1) + ': genes ' + h + '%', f.x[z] + f.w / 2, nar ? 17 : 24, px, GENE, 0, true); pill(c, 'average ' + X.num(m[z]), z ? f.x[1] + f.w : f.x[0] + 2, f.y0 - m[z] * f.k + (nar ? 14 : 17), nar ? 11 : 13.5, INK, z ? -1 : 1); });
      if(gp > 0.6){ line(c, [xm - 6, ya, xm + 6, ya], LIKE, 3); line(c, [xm - 6, yb, xm + 6, yb], LIKE, 3); line(c, [xm, ya, xm, yb], LIKE, 3); } pill(c, 'gap ' + X.num(gp) + (nar ? '' : ' cm'), xm, Math.min(yb + (nar ? 32 : 24), f.y0 - 16), nar ? 11.5 : 16, LIKE, 0, true);
      var halo = good > 0.5 ? hex('#8A6238', '#4A2C16', good) : '#DCC394'; text(c, 'good soil', f.x[0] + f.w / 2, f.ky, nar ? 12.5 : 16, '#FFF3DC', 'center', '#4A2C16'); if(!S.q){ line(c, [f.kx0, f.ky, f.kx1, f.ky], 'rgba(255,248,230,.9)', 5); text(c, 'poor', f.kx0 - (nar ? 0 : 28), f.ky + (nar ? 24 : 0), nar ? 12 : 15, good > 0.5 ? '#FFF3DC' : '#3A2208', nar ? 'left' : 'right', halo); text(c, nar ? 'as field 1' : 'like 1', f.kx1 + (nar ? 24 : 28), f.ky + (nar ? 24 : 0), nar ? 12 : 15, good > 0.5 ? '#FFF3DC' : '#3A2208', nar ? 'right' : 'left', halo); text(c, 'soil of field 2', (f.kx0 + f.kx1) / 2, f.ky - (nar ? 27 : 32), nar ? 12 : 15, good > 0.5 ? '#FFF3DC' : '#3A2208', 'center', halo); }
      else text(c, good > 0.97 ? S.q.p.k === 'bag' ? 'its own soil' : 'the soil of field 1' : 'its own soil', f.x[1] + f.w / 2, f.ky, nar ? 12.5 : 16, good > 0.5 ? '#FFF3DC' : '#3A2208', 'center', halo);
      if(!S.q && nar); else if(!S.q || S.q.p.k !== 'bag') text(c, other ? 'seeds: another bag' : 'seeds: same bag', f.x[1] + f.w / 2, f.y0 + f.soil - (nar ? 10 : 14), nar ? 11.5 : 13.5, good > 0.5 ? '#FFDFA8' : '#5A3208', 'center', halo); else text(c, 'seeds: one mixed bag', f.x[1] + f.w / 2, f.y0 + f.soil - 14, nar ? 11.5 : 13.5, good > 0.5 ? '#FFDFA8' : '#5A3208', 'center', halo);
    }

    /* ---- pictures of the other problems */
    function paintFour(c){ // two traits, each with an identical and a fraternal pair at the height of its likeness
      var p = S.q.p.pic, W = G.W, H = G.H, nar = G.nar, y0 = H - (nar ? 50 : 60), S0 = nar ? 25 : Math.min(48, H * 0.09), y1 = S0 * 2 + (nar ? 12 : 18), Y = function(r){ return mix(y0, y1, r); }, ax = nar ? 30 : 46, i, z; drawSky(c, W, 0, H); clouds(c, 0, 0, W, H * 0.6, 5); [0, 0.25, 0.5, 0.75, 1].forEach(function(v){ line(c, [ax, Y(v), W - 6, Y(v)], v ? 'rgba(40,80,120,.2)' : INK, v ? 1.2 : 2.5); text(c, v === 0 || v === 1 ? String(v) : M.fixed(v, 2).replace('0.', '.'), ax - 6, Y(v), nar ? 10.5 : 13, '#38506A', 'right'); });
      box(c, 0, y0 + 2, W, H - y0, '#6FAF57'); text(c, 'alike', nar ? 4 : 8, 13, nar ? 11 : 13, '#38506A'); var wG = (W - ax) / 2; p.sets.forEach(function(q, z){ var x0 = ax + wG * z, xa = x0 + wG * 0.27, xb = x0 + wG * 0.72; if(z) line(c, [x0, 8, x0, y0], 'rgba(40,60,90,.28)', 2, [3, 7]); [[xa, q[0], 'mz'], [xb, q[1], 'dz']].forEach(function(u, n){ var y = Y(u[1]) + bob(n + z * 3, 0), d = S0 * 0.62; [0, 1].forEach(function(k){ var A0 = sprite('f' + u[2] + z + k, S0, n ? STR.dz[z * 3][k] : STR.mz[z * 3], WHO[u[2]][z * 3][k]); c.drawImage(A0.c, u[0] + (k ? d : -d) - A0.w / 2, y - A0.h + 3, A0.w, A0.h); }); line(c, [u[0] - d * 0.7, y - S0 * 0.14, u[0] + d * 0.7, y - S0 * 0.14], LIKE, 3); pill(c, X.f2(u[1]), u[0], y + (nar ? 12 : 16), nar ? 12 : 16, LIKE, 0, true); text(c, n ? 'fraternal' : 'identical', u[0], y0 + (nar ? 13 : 17), nar ? 11.5 : 15, '#12310F', 'center'); });
        var t = z ? 'Second' : 'First'; text(c, t, x0 + wG / 2, y0 + (nar ? 33 : 41), nar ? 13 : 17, '#fff', 'center'); if(S.q.done){ var xm = x0 + wG * 0.495, g = ease(A.t); line(c, [xm, Y(q[0]), xm, Y(q[1])], GENE, nar ? 4 : 6); c.globalAlpha = g; pill(c, '2 × ' + X.f2(q[0] - q[1]) + ' = ' + X.f2(2 * (q[0] - q[1])), x0 + wG / 2, Math.min(y0 - 14, Y(q[1]) + (nar ? 36 : 50)), nar ? 11 : 15, GENE, 0, true); c.globalAlpha = 1; } });
    }
    function paintAdopt(c){ // a child between two mothers: one shares genes, the other the home
      var p = S.q.p.pic, W = G.W, H = G.H, nar = G.nar, y0 = H * 0.86, h = Math.min(H * 0.52, nar ? 140 : 300), xs = [W * 0.17, W * 0.5, W * 0.83], hs = h / (nar ? 26 : 26), i; drawSky(c, W, 0, H); clouds(c, 0, 0, W, H * 0.5, 5); c.beginPath(); c.moveTo(0, y0 - h * 0.18); c.quadraticCurveTo(W * 0.5, y0 - h * 0.42, W, y0 - h * 0.16); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = '#7DB862'; c.fill(); for(i = 0; i < 60; i++) line(c, [rnd(i, 1) * W, y0 + (rnd(i, 2) - 0.3) * (H - y0), rnd(i, 1) * W + 2, y0 + (rnd(i, 2) - 0.3) * (H - y0) - 5], 'rgba(30,85,30,.3)', 1.2);
      house(c, W * 0.7, y0 - h * 0.1, hs * 1.25, 0); [['female-cH', 1], ['child-cK', 0.72], ['female2-cF', 1]].forEach(function(q, k){ var im = pic(q[0]), hh = h * q[1]; dot(c, xs[k], y0, hh * 0.18, hh * 0.035, 'rgba(20,50,20,.35)'); if(im) c.drawImage(im, xs[k] - hh * 0.2, y0 - hh, hh * 0.4, hh); });
      [[0, p.birth, GENE, 'shares genes'], [2, p.adoptive, HOME, 'shares the home']].forEach(function(q){ var xa = xs[q[0]] + (q[0] ? -1 : 1) * h * 0.13, xb = xs[1] + (q[0] ? 1 : -1) * h * 0.11, ya = y0 - h * 0.56, yb = y0 - h * 0.42, w = 1.5 + q[1] * (nar ? 26 : 44), on = q[1] >= 0.08, xm = (xa + xb) / 2, ym = (ya + yb) / 2; c.globalAlpha = S.q.done && !on ? 0.4 : 1; c.beginPath(); c.moveTo(xa, ya); c.quadraticCurveTo(xm, ym + h * 0.16, xb, yb); c.lineWidth = w + 3; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); c.lineWidth = w; c.strokeStyle = q[2]; c.stroke(); c.globalAlpha = 1; pill(c, X.f2(q[1]), xm, ym - h * 0.02 - (nar ? 12 : 22), nar ? 14 : 20, q[2], 0, true); pill(c, q[3], xs[q[0]], y0 - h - (nar ? 34 : 50), nar ? 11.5 : 15, q[2], 0); text(c, q[0] ? 'raised the child' : 'birth mother', xs[q[0]], y0 - h - (nar ? 13 : 20), nar ? 12 : 15.5, INK, 'center', 'rgba(255,255,255,.75)'); }); text(c, 'child', xs[1], y0 - h * 0.72 - (nar ? 11 : 16), nar ? 12 : 15.5, INK, 'center', 'rgba(255,255,255,.75)');
    }
    function paintInter(c){ // two kinds of sunflower, first in plain soil, then with compost
      var p = S.q.p.pic, f = fg(), nar = G.nar, W = G.W, t = ease(A.t); f.soil = nar ? 60 : 78; f.y0 = G.H - f.soil; f.k = (f.y0 - (nar ? 54 : 66)) / 215; drawSky(c, W, 0, f.y0, '#E9F2D8'); clouds(c, 0, 0, W, f.y0 * 0.7, 5); for(var i = 0; i < 14; i++) dot(c, W * i / 13, f.y0 + 6, W / 15, 22 + rnd(i, 2) * 22, 'rgba(110,160,105,.45)'); soilBand(c, 0, W, f.y0, f.soil, 0.25 + 0.75 * t, 3); cm(c, f.x[0] - 2, f.y0, f.k, 200, nar);
      var D = [6, -5, 2, -7, 4], y = []; [0, 1].forEach(function(z){ var m = mix(p.from[z], p.to[z], t), x = f.x[z]; bed(c, x, f.w, f.y0, f.k, D.map(function(d){ return m + d; }), PET[z], z * 5, nar ? 0.8 : 1.35); if(t > 0) line(c, [x, f.y0 - p.from[z] * f.k, x + f.w, f.y0 - p.from[z] * f.k], 'rgba(27,34,48,.55)', 1.8, [3, 6]); y[z] = f.y0 - m * f.k; meanLine(c, x, x + f.w, y[z]); pill(c, p.names[z], x + f.w / 2, nar ? 17 : 24, nar ? 13 : 17, z ? '#A8470F' : '#8A5F00', 0, true); pill(c, X.num(m) + ' cm', x + f.w / 2, y[z] + (nar ? 16 : 20), nar ? 12 : 15.5, INK, 0); });
      var xm = f.x[1] - f.gap / 2; line(c, [xm, y[0], xm, y[1]], LIKE, 3); [0, 1].forEach(function(z){ line(c, [xm - 6, y[z], xm + 6, y[z]], LIKE, 3); }); text(c, t > 0.5 ? 'with compost' : 'plain soil', W / 2, f.y0 + f.soil / 2 + 3, nar ? 14 : 18, t > 0.4 ? '#FFF3DC' : '#3A2208', 'center');
    }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'ips-tw-hill', text: 'Drag the hill: make homes differ', side: 'below', at: function(){ return at(knobEl(kH)); } });
    var cue2 = K.cue(layer, { key: 'ips-tw-soil', text: 'Drag: give field 2 better soil', side: 'above', at: function(){ var q = at(knobEl(kS)); return [q[0], q[1] - 34]; } });
    var tour = K.tour({ key: 'ips-tw', label: 'Show me how', steps: [
      { id: 'hill', text: 'Drag this hill all the way down. Now all homes are alike. Watch the orange part of the bar.', target: function(){ return knobEl(kH); } },
      { id: 'lift', text: 'Make every home livelier. Everybody rises. Does the bar move?', target: function(){ return B.lift; } },
      { id: 'fields', text: 'Then look at two groups. A number from inside a group cannot explain the gap between them.', target: function(){ return tabs.el.querySelector('[data-v="fields"]') || tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ Object.assign(EX.sky, { v: 5, lift: 0, apart: 0 }); if(tab !== 'sky'){ tabs.value('sky'); tab = 'sky'; } S.st = EX.sky; show(); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); if(v === 'fields') tour.did('fields'); S.st = EX[v]; show(); (v === 'fields' ? cue2 : cue).show(); T.event('intropsychology-tool-mode', { tool: SLUG, mode: v }); }
    function show(){ head.purpose(WHY[tab]); sync(); snap(); was = true; G = null; layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'tw-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Reading the sky</h3><p>The height of a basket is how outgoing somebody is, from 0 to 100. The <b>hill</b> is what the home adds, the <b>rope</b> what the genes add, and the <b>gust</b> is all else: friends, illness, chance, errors in measuring. The stripes stand for genes. Identical twins have the same ones, fraternal twins share half of them.</p>' +
        '<h3 class="ls-title-l">From twins to a number</h3><p>Identical twins share their home and all their genes, fraternal twins their home and about half of the genes that vary. So the gap between the two correlations is half of what genes do. Double it, and you have a rough <b>heritability</b>: the share of the differences in this group that goes along with genetic differences.</p><p>What is left of the likeness is the shared home. What even identical twins do not share is all else.</p>' +
        '<h3 class="ls-title-l">What the number cannot do</h3><p>It says nothing about one person: nobody is 48% genes. It does not say that nothing can be changed. It holds for this group and the way it lives now. And it says nothing about why two groups differ.</p><p>The two fields go back to an example by the geneticist Richard Lewontin (1970): seeds from one mixed bag, sown in rich and in poor soil.</p>' +
        '<h3 class="ls-title-l">Real numbers</h3><p>A review of studies on personality with more than 100,000 people found a heritability of about 40%. Twin studies alone gave 47%, family and adoption studies 22% (Vukasović and Bratko, 2015). So the method matters too.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All people, plants and scores here are invented, and the parts simply add up. In life genes and surroundings act on each other: a talkative child gets more talk back. The method also assumes that identical twins are not treated more alike than fraternal twins. Where they are, the number comes out too high.</p><p>The pairs were chosen so that these twelve show what a large study would. Real groups this small would jump around.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'tw-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = Object.assign({ mode: p.pic.mode, v: 5, lift: 0, apart: 0, soil: 0, seeds: 0, t: 0 }, p.pic.st || {}); S.st = q.st; var typed = p.key != null, num = null, inp = null; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; sync(); snap(); was = true; G = null; layout(true); words(); refHtml(); run();
      var form = el('form', 'tw-form'), msg = el('div', 'tw-msg'), sol = el('ol', 'tw-sol'), act = el('div', 'tw-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'tw-num', '<span class="tw-lab">Your answer</span><span class="tw-in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'tw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'tw-op', '<input type="radio" name="tw-op" value="' + o.key + '"><span>' + X.cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); form.addEventListener('change', clear); }
      var chk = el('button', 'tk2-btn tk2-btn-pri tw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(typed){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (typed ? X.num(p.key) + ' ' + p.unit : X.cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t)) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'tw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('intropsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); Object.assign(q.st, p.pic.to || {}, { t: p.type === 'seeds' && p.k === 'bag' ? 0 : 1 }); go2(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX[tab]; show(); (tab === 'fields' ? cue2 : cue).show(); }
      if(user) T.event('intropsychology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tw-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__tw = { S: S, A: function(){ return A; }, G: function(){ return G; }, now: now, fm: fm, settled: settled, tab: function(){ return tab; } };
  });
})();
