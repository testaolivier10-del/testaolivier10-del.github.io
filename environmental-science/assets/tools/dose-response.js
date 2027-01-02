/* Dose and response trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T4). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.doseResponse (environmental-science/assets/tools/math/dose-response.js), the
   content environmental-science/data/tools/dose-response.json (served filtered as
   assets/tool-data/dose-response.json). The frame is ApEnvTools.modes
   (Explore, then Test yourself) on the Tool Studio.

   Explore (tools v2, docs/tools-v2-apenv-dose-response-brief.md; kit assets/course/tool-kit2.js): three tabs, Dose
   (a cage of 100 mice beside the curves on a clipboard), Food chain (water to osprey in a lake) and One fish (one
   trout over its life), kept apart on purpose. See explore() below.
   Test yourself: ApEnvTools.drill over the model's generate(), with a stage
   figure from the problem's own numbers that reveals a value only after its
   step is answered. */
(function(){
  'use strict';
  var T = window.ApEnvTools, M = window.ApEnvMath, P = window.ApEnvPlot;
  if(!T || !M || !M.doseResponse) return;
  var D = M.doseResponse, esc = T.esc;
  function F(x, d){ return T.F(x, d == null ? 0 : d); }
  function big(x){ return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function ppm(x){ return D.dec(x) + ' ppm'; }
  var VIEWS = [{ v: 'dose', label: 'Dose' }, { v: 'chain', label: 'Food chain' }, { v: 'fish', label: 'One fish' }];
  /* Label placement. Each label tries its candidate spots in order and takes
     the first that clears the lines drawn (rays, curves), the boxes already
     taken (labels, art), the picture's edges, an optional area it must stay
     in, and the Enlarge button's corner (bottom right, 52 x 48). A label with
     no clear spot is counted; the scene writes the count to the svg's
     data-clash, which the browser sweep checks at every slider extreme. */
  var MEAS = null;
  function textW(t, size, weight){
    try{
      if(!MEAS) MEAS = document.createElement('canvas').getContext('2d');
      MEAS.font = (weight || 800) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif');
      return MEAS.measureText(String(t)).width;
    }catch(e){ return String(t).length * size * 0.58; }
  }
  function boxOf(x, y, w, size, a){ var x0 = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; return { x0: x0 - 3, x1: x0 + w + 3, y0: y - size * 0.82 - 2, y1: y + size * 0.24 + 2 }; }
  function layout(W, H, o){
    o = o || {};
    var lines = [], rects = [], clash = 0, misses = [], ENL = o.enl === false ? null : { x0: W - 52, y0: H - 48, x1: W, y1: H };
    function over(a, b){ return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }
    function hit(b, ax, ay, bx, by, pad){
      var x0 = b.x0 - pad, x1 = b.x1 + pad, y0 = b.y0 - pad, y1 = b.y1 + pad, dx = bx - ax, dy = by - ay, t0 = 0, t1 = 1;
      var p = [-dx, dx, -dy, dy], q = [ax - x0, x1 - ax, ay - y0, y1 - ay];
      for(var i = 0; i < 4; i++){
        if(p[i] === 0){ if(q[i] < 0) return false; }
        else { var r = q[i] / p[i]; if(p[i] < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } }
      }
      return true;
    }
    function ok(b, within){
      var A = within || { x0: 1, y0: 1, x1: W - 1, y1: H - 1 };
      if(b.x0 < A.x0 || b.y0 < A.y0 || b.x1 > A.x1 || b.y1 > A.y1) return false;
      if(ENL && over(b, ENL)) return false;
      for(var i = 0; i < rects.length; i++) if(over(b, rects[i])) return false;
      for(var j = 0; j < lines.length; j++){ var L = lines[j]; for(var k = 1; k < L.p.length; k++) if(hit(b, L.p[k - 1][0], L.p[k - 1][1], L.p[k][0], L.p[k][1], L.pad)) return false; }
      return true;
    }
    return {
      line: function(pts, pad){ if(pts && pts.length > 1) lines.push({ p: pts, pad: pad == null ? 2 : pad }); },
      rect: function(x0, y0, x1, y1){ rects.push({ x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) }); },
      place: function(text, size, weight, cands, opt){
        opt = opt || {};
        var w = textW(text, size, weight), pick = null;
        for(var i = 0; i < cands.length; i++){ var c = cands[i], b = boxOf(c[0], c[1], w, size, c[2]); if(ok(b, opt.within)){ pick = { x: c[0], y: c[1], a: c[2] || 'start', b: b }; break; } }
        if(!pick){ if(opt.optional) return null; clash++; misses.push(text); var c0 = cands[0]; pick = { x: c0[0], y: c0[1], a: c0[2] || 'start', b: boxOf(c0[0], c0[1], w, size, c0[2]) }; }
        rects.push(pick.b); pick.w = w; return pick;
      },
      box: function(w, h, cands, opt){
        opt = opt || {};
        for(var i = 0; i < cands.length; i++){ var b = { x0: cands[i][0], y0: cands[i][1], x1: cands[i][0] + w, y1: cands[i][1] + h }; if(ok(b, opt.within)){ rects.push(b); return b; } }
        clash++; var f = { x0: cands[0][0], y0: cands[0][1], x1: cands[0][0] + w, y1: cands[0][1] + h }; rects.push(f); return f;
      },
      clash: function(){ return clash; }, misses: function(){ return misses; }
    };
  }
  /* Candidate spots on a grid, nearest a point first. */
  function grid(xs, ys, near, a){
    var out = [];
    ys.forEach(function(y){ xs.forEach(function(x){ out.push([x, y, a || 'middle']); }); });
    if(near) out.sort(function(p, q){ return Math.hypot(p[0] - near[0], p[1] - near[1]) - Math.hypot(q[0] - near[0], q[1] - near[1]); });
    return out;
  }
  function steps(a, b, n){ var out = []; for(var i = 0; i <= n; i++) out.push(a + (b - a) * i / n); return out; }
  function at(p){ return 'x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" text-anchor="' + p.a + '"'; }
  function bgr(p, cls){ return '<rect class="' + cls + '" x="' + p.b.x0.toFixed(1) + '" y="' + p.b.y0.toFixed(1) + '" width="' + (p.b.x1 - p.b.x0).toFixed(1) + '" height="' + (p.b.y1 - p.b.y0).toFixed(1) + '" rx="4"/>'; }

  T.mount('dose-response', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'dose-response',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ------------------------------------------------------------ explore (tools v2)
     docs/tools-v2-apenv-dose-response-brief.md; kit assets/course/tool-kit2.js. Three tabs, one idea each, kept apart on
     purpose (the exam's trap: bioaccumulation and biomagnification are different):
       Dose: a lab bench with a cage of 100 mice and three bottles, the dose-response curves on a clipboard; drag the
         dose along the chosen curve: the mice that the curve says die at that dose lie still and turn grey (the count
         is read off the drawn mice), the LD50 is marked once the knob passes 50%.
       Food chain: a lake in cross section, water to osprey; drag up the chain: at each step the predator eats many of
         the prey (drawn swimming in) and their chemical adds up in its body. The dots are exact place value (a small
         dot = the water's level, then 10, 100, 1,000 and 10,000 times it), so 625 is 6 + 2 + 5 dots.
       One fish: a single trout; drag its age: it takes in mercury faster than it gets rid of it, so the dots in its
         body pile up year by year while the water stays the same. */
  var DCH = [{ id: 'x', name: 'Insecticide X', short: 'X' }, { id: 'y', name: 'Herbicide Y', short: 'Y' }, { id: 'z', name: 'Solvent Z', short: 'Z' }];
  var FACTORS = [2, 3, 5, 10];
  var UNITS = [1, 10, 100, 1000, 10000];
  var FISH_MAX = 0.5, FISH_DOT = 0.02, AGE_MAX = 12;
  function placeDigits(n){ var out = [], u = UNITS.length - 1; n = Math.round(n); for(; u >= 0; u--){ var k = Math.floor(n / UNITS[u]); n -= k * UNITS[u]; for(var i = 0; i < k; i++) out.push(u); } return out; }

  function explore(host, data){
    var K = window.LevlKit2, EX = data.explore || {};
    var st = { tab: 'dose', chem: 'x', dose: 30, lv: 0, fi: 3, age: 0, mode: 'explore', take: false, seenLD: {} };
    var LS = null, G = null, lastW = 0, lastH = 0, tour = null, raf = 0, anim = null;
    var C0 = EX.c0 || 0.00002;
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'dose' || q0 === 'chain' || q0 === 'fish') st.tab = q0; }catch(e){}
    var stage = document.createElement('div'); stage.className = 'drv';
    var tabs = K.tabs({ label: 'Dose and response', value: st.tab, big: true, items: [{ value: 'dose', label: 'Dose' }, { value: 'chain', label: 'Food chain' }, { value: 'fish', label: 'One fish' }], onChange: function(v){ hideCue(false); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { dose: 'How the dose decides how many in a test group die', chain: 'How a lasting chemical concentrates up a food chain', fish: 'How one animal builds up a chemical over its life' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'drv-scene';
    sceneBox.innerHTML = '<svg class="drv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="drv-bg"></g><g class="drv-mid"></g><g class="drv-top"></g></svg><div class="drv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    if(window.LevlFx) window.LevlFx.live(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.drv-bg'), gMid = svg.querySelector('.drv-mid'), gTop = svg.querySelector('.drv-top'), fade = sceneBox.querySelector('.drv-fade');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'drv-lines';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'drv-ref';

    function chem(){ return D.CHEMICALS.filter(function(c){ return c.id === st.chem; })[0]; }
    function nameOf(id){ return DCH.filter(function(c){ return c.id === id; })[0].name; }
    var LD = {}; D.CHEMICALS.forEach(function(c){ LD[c.id] = D.ld50(c.points); });
    var DMAX = D.CHEMICALS[0].points[D.CHEMICALS[0].points.length - 1][0];

    /* ---------------------------------------------------- geometry */
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 96 : 84;
      if(phone) return clamp(window.innerHeight - lh - 40, 500, 640);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 400, 820);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 900 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 12.5 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      // Dose: the bench (bottles and cage) and the clipboard
      if(g.wide){ g.bench = { x: 0, y: 0, w: Math.round(W * 0.48), h: H }; g.clip = { x: g.bench.w, y: 0, w: W - g.bench.w, h: H }; }
      else { var ch = Math.round(H * 0.5); g.clip = { x: 0, y: 0, w: W, h: ch }; g.bench = { x: 0, y: ch, w: W, h: H - ch }; }
      var Cb = g.clip, pad = g.phone ? 14 : 22;
      g.board = { x: Cb.x + pad, y: Cb.y + pad + 6, w: Cb.w - 2 * pad, h: Cb.h - 2 * pad - 6 };
      var Bd = g.board;
      g.pl = { L: Bd.x + (g.phone ? 44 : 58), R: Bd.x + Bd.w - (g.phone ? 14 : 22), T: Bd.y + (g.phone ? 50 : 62), B: Bd.y + Bd.h - (g.phone ? 50 : 56) };
      var P = g.pl;
      g.X = function(d){ return P.L + (P.R - P.L) * d / DMAX; };
      g.Y = function(v){ return P.B - (P.B - P.T) * v / 100; };
      // the bench: three bottles on a shelf, the cage under them
      var Bn = g.bench, shelfH = g.phone ? 74 : 104;
      g.shelf = { x: Bn.x + 10, y: Bn.y + (g.wide ? 18 : 8), w: Bn.w - 20, h: shelfH };
      var cy0 = g.shelf.y + shelfH + (g.phone ? 8 : 18), cyb = Bn.y + Bn.h - (g.phone ? 10 : 22);
      var cell = Math.min((Bn.w - (g.phone ? 24 : 60)) / 10, (cyb - cy0 - 28) / 10);
      g.cage = { x: Bn.x + (Bn.w - cell * 10) / 2, y: cy0 + 24, cell: cell };
      g.bottles = DCH.map(function(c, i){ var bw = Math.min(g.phone ? 74 : 96, (g.shelf.w - 20) / 3 - 10), gx = g.shelf.x + (g.shelf.w - 3 * bw - 2 * 16) / 2 + i * (bw + 16); return { x: gx, y: g.shelf.y + 4, w: bw, h: shelfH - 8 }; });
      // Food chain: water to osprey up a diagonal of the lake
      g.sky = Math.round(H * (g.phone ? 0.2 : 0.24));
      var x0 = W * (g.phone ? 0.13 : 0.1), x1 = W * (g.phone ? 0.84 : 0.86), y0 = H * 0.8, fs0 = g.phone ? 11.5 : 12.5, y1 = Math.min(g.sky - 8, Math.max(g.sky * 0.62, (g.phone ? 42 : 60) * 0.66 + 2 * (fs0 + 11) + 16));   // room above the osprey for its name and number
      g.lvXY = [0, 1, 2, 3, 4].map(function(i){ var t = i / 4; return [x0 + (x1 - x0) * t, i === 4 ? y1 : y0 + (H * 0.36 - y0) * (i / 3)]; });
      g.lvR = g.phone ? [22, 22, 30, 44, 42] : [28, 28, 40, 64, 60];
      // the climb knob rides a line under the chain (water to under the osprey); names and numbers sit above each one
      var off = g.phone ? 46 : 64, yl = function(k){ return y0 + (H * 0.36 - y0) * (k / 3); };
      g.chainTrack = [x0, yl(0) + off, x1, yl(4) + off];
      // the dot key and the factor knob sit in the lake's empty lower right corner (the chain climbs from the lower left)
      g.keyAt = [W - (g.phone ? 10 : 18), H - (g.phone ? 112 : 104)];
      g.ftrack = [W - (g.phone ? 170 : 240), H - (g.phone ? 30 : 34), W - (g.phone ? 36 : 50), H - (g.phone ? 30 : 34)];
      // One fish
      g.fish = { x: W * (g.wide ? 0.42 : 0.46), y: g.sky + (H - g.sky) * 0.44 };
      g.atrack = [W * 0.12, H - (g.phone ? 28 : 34), W * (g.wide ? 0.7 : 0.88), H - (g.phone ? 28 : 34)];
      return g;
    }

    /* ---------------------------------------------------- helpers */
    var NS = 'http://www.w3.org/2000/svg';
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.W - w - 4); return '<g class="drv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function hash(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
    function grp(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML =
        '<linearGradient id="drv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="drv-sky0"/><stop offset="1" class="drv-sky1"/></linearGradient>' +
        '<linearGradient id="drv-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="drv-lake0"/><stop offset="1" class="drv-lake1"/></linearGradient>' +
        '<linearGradient id="drv-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="drv-wood0"/><stop offset="1" class="drv-wood1"/></linearGradient>' +
        // a mouse (side view, facing right, about 22 x 12, feet at 0)
        '<g id="drv-mouse"><path class="drv-m-tail" d="M-8 -4 C-13 -3 -14 -8 -18 -7"/><ellipse class="drv-m-b" cx="0" cy="-4.5" rx="8.5" ry="4.6"/><circle class="drv-m-b" cx="8" cy="-6" r="3.4"/><circle class="drv-m-ear" cx="6.8" cy="-9" r="2.1"/><circle class="drv-m-e" cx="9.6" cy="-6.6" r="0.75"/><path class="drv-m-l" d="M-4 -0.5 L-4.5 0.6 M3 -0.5 L3.4 0.6"/></g>' +
        // a water flea (Daphnia): the clear shell with its gut and eggs, one dark eye, branched antennae that beat, a tail spine
        '<g id="drv-zoo"><g class="fx-fin"><path d="M-3 -8C-9 -12 -13 -16 -15 -21M-9 -13l-7 -1M-12 -17l-6 1" fill="none" stroke="#7FA08A" stroke-width="1.3" stroke-linecap="round"/><path d="M3 -8C9 -12 12 -17 13 -22M8 -13l7 -2M11 -17l6 0" fill="none" stroke="#7FA08A" stroke-width="1.3" stroke-linecap="round"/></g><path d="M0 -12C7 -12 9 -4 8 2C7 8 3 11 1 12L0 18L-1.5 12C-6 10 -9 5 -8.5 0C-8 -7 -5 -12 0 -12Z" fill="#CFE6CF" fill-opacity=".88" stroke="#6F9079" stroke-width="1.1"/><path d="M1 -7C6 -2 4 6 0 9" fill="none" stroke="#6B8E3A" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="-4" cy="2" r="1.6" fill="#E5B45C"/><circle cx="-4.500" cy="5.5" r="1.500" fill="#E5B45C"/><circle cx="1.500" cy="-9" r="1.700" fill="#1D2226"/><circle cx="1" cy="-9.500" r=".5" fill="#fff"/></g>' +
        '<g id="drv-minnow"><path class="drv-mn-b" d="M-14 0 Q-2 -9 12 0 Q-2 9 -14 0 Z M-14 0 L-22 -6 L-22 6 Z"/><circle class="drv-eye" cx="7" cy="-1.6" r="1.4"/></g>' +
        '<g id="drv-trout"><path class="drv-tr-b" d="M-46 0 C-30 -17 10 -21 40 -6 C46 -3 48 2 40 6 C10 21 -30 17 -46 0 Z"/><path class="drv-tr-t" d="M-44 0 L-62 -15 L-58 0 L-62 15 Z"/><path class="drv-tr-f" d="M-6 -15 L4 -24 L12 -14 Z M-4 14 L6 21 L10 13 Z"/><path class="drv-tr-s" d="M-30 1 C-12 6 18 6 38 1"/><circle class="drv-eye" cx="33" cy="-3" r="2.4"/></g>' +
        // an osprey from the front, wings beating: dark wings with paler flight feathers, white breast, the dark eye stripe, talons
        '<g id="drv-osprey"><g class="fx-wing" style="--fx-d:1.6s"><path d="M-6 -6C-18 -26 -40 -34 -68 -24C-64 -20 -62 -18 -60 -15C-55 -15 -53 -13 -50 -9C-45 -10 -42 -7 -40 -3C-34 -5 -30 -2 -28 2C-22 0 -15 2 -8 6Z" fill="#5C4636"/><path d="M-10 -4C-24 -18 -40 -24 -58 -20C-44 -16 -28 -8 -10 3Z" fill="#8B7059"/><path d="M-60 -15L-46 -19M-50 -9L-38 -15M-40 -3L-29 -10M-28 2L-19 -4" stroke="#3E2E24" stroke-width="1.2" fill="none"/></g><g transform="scale(-1 1)"><g class="fx-wing" style="--fx-d:1.6s"><path d="M-6 -6C-18 -26 -40 -34 -68 -24C-64 -20 -62 -18 -60 -15C-55 -15 -53 -13 -50 -9C-45 -10 -42 -7 -40 -3C-34 -5 -30 -2 -28 2C-22 0 -15 2 -8 6Z" fill="#5C4636"/><path d="M-10 -4C-24 -18 -40 -24 -58 -20C-44 -16 -28 -8 -10 3Z" fill="#8B7059"/><path d="M-60 -15L-46 -19M-50 -9L-38 -15M-40 -3L-29 -10M-28 2L-19 -4" stroke="#3E2E24" stroke-width="1.2" fill="none"/></g></g>' +
        '<path d="M-6 13L-9 27H9L6 13Z" fill="#6B5241"/><path d="M-4 26v-9M0 27v-10M4 26v-9" stroke="#3E2E24" stroke-width="1"/><path d="M0 -15C9 -15 11 -4 10 4C9 13 4 18 0 18C-4 18 -9 13 -10 4C-11 -4 -9 -15 0 -15Z" fill="#F7F3EA" stroke="#B9AA94" stroke-width="1"/><path d="M-6 -2q6 4 12 0" stroke="#B89B78" stroke-width="2" fill="none" opacity=".7"/><path d="M-4 17l-2 6M-4 17l1 7M4 17l-1 7M4 17l2 6" stroke="#5E564B" stroke-width="1.8" stroke-linecap="round"/>' +
        '<circle cx="0" cy="-17" r="8" fill="#FBF8F1" stroke="#B9AA94" stroke-width="1"/><path d="M-8 -18Q-4 -20 -2 -17L-7 -12ZM8 -18Q4 -20 2 -17L7 -12Z" fill="#4A372B"/><circle cx="-3.400" cy="-17.500" r="1.600" fill="#F2C230"/><circle cx="3.400" cy="-17.500" r="1.600" fill="#F2C230"/><circle cx="-3.400" cy="-17.500" r=".8" fill="#14100D"/><circle cx="3.400" cy="-17.500" r=".8" fill="#14100D"/><path d="M-2 -15.500Q0 -17 2 -15.500Q1.5 -11 0 -9.500Q-1.5 -11 -2 -15.500Z" fill="#33383D"/></g>';
    }

    /* ---------------------------------------------------- controls on the picture */
    var LEVEL_NAMES = ['Water', 'Zooplankton', 'Small fish', 'Trout', 'Osprey'];
    function curveAt(d){ return D.responseAt(chem().points, d); }
    var knob = K.handle(layer, { key: 'apenv-dose-knob', label: 'Dose: drag along the dose-response curve (mg per kg of body mass)', value: st.dose, min: 0, max: DMAX, step: 5,
      at: function(v){ return G ? [G.X(v), G.Y(curveAt(v))] : [0, 0]; },
      pick: function(x){ if(!G) return null; return clamp(Math.round((x - G.pl.L) / (G.pl.R - G.pl.L) * DMAX / 5) * 5, 0, DMAX); },
      dir: function(v){ if(!G) return 0; var a = [G.X(Math.max(0, v - 5)), G.Y(curveAt(Math.max(0, v - 5)))], b = [G.X(Math.min(DMAX, v + 5)), G.Y(curveAt(Math.min(DMAX, v + 5)))]; return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      valuetext: function(v){ return v + ' mg/kg: ' + Math.round(curveAt(v)) + ' of 100 mice die'; },
      tag: function(v){ return v + ' mg/kg'; }, tagSide: function(v){ return curveAt(v) > 70 ? 'down' : 'up'; },
      bounds: function(){ return G ? [G.board.x, G.board.y, G.board.x + G.board.w, G.board.y + G.board.h] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('dose'); st.dose = v; st.take = false; paint(); },
      onEnd: function(){ if(st.dose >= LD[st.chem]){ st.seenLD[st.chem] = true; st.take = true; paint(); } } });
    var bottleTaps = DCH.map(function(c){ return K.tap(layer, { label: c.name + ': test this chemical (invented for practice)', box: [0, 0, 10, 10], pressed: c.id === st.chem, chip: false,
      onClick: function(){ hideCue(true); tourDid('bottle'); st.chem = c.id; st.take = false; bottleTaps.forEach(function(t, i){ t.pressed(DCH[i].id === c.id); }); knob.value(st.dose); paint(); } }); });
    var climb = K.drag(layer, { key: 'apenv-dose-chain', label: 'Up the food chain: drag from the water to the osprey', min: 0, max: 4, step: 1, value: st.lv, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return LEVEL_NAMES[Math.round(v)] + ': ' + grp(Math.pow(FACTORS[st.fi], Math.round(v))) + ' times the water'; },
      tag: function(v){ return LEVEL_NAMES[Math.round(v)]; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('climb'); stepTo(Math.round(v)); } });
    var fKnob = K.drag(layer, { label: 'How many times the concentration grows at each step up', min: 0, max: FACTORS.length - 1, step: 1, value: st.fi, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return 'times ' + FACTORS[Math.round(v)] + ' each step'; }, tag: function(v){ return '×' + FACTORS[Math.round(v)] + ' each step'; }, tagSide: 'left',
      onInput: function(v){ hideCue(true); st.fi = Math.round(v); stopAnim(); st.take = false; paint(); } });
    var ageKnob = K.drag(layer, { key: 'apenv-dose-age', label: 'The trout\'s age: drag it older', min: 0, max: AGE_MAX, step: 1, value: st.age, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return Math.round(v) + ' years old: ' + fishC(v).toFixed(2) + ' ppm of mercury'; }, tag: function(v){ return 'Age ' + Math.round(v); }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('age'); var a = Math.round(v), was = st.age; st.age = a; st.take = false; if(a > was) eat(a - was); paint(); },
      onEnd: function(){ if(st.age >= AGE_MAX){ st.take = true; paint(); } } });
    var cue = K.cue(layer, { key: 'apenv-dose-knob', text: 'Drag the dose', side: 'right', at: function(){ return G ? cueAt() : [0, 0]; } });
    function cueAt(){ if(st.tab === 'dose') return [G.X(st.dose) + 6, G.Y(curveAt(st.dose))]; if(st.tab === 'chain') return [G.chainTrack[0] + 20, G.chainTrack[1] - 44]; return [G.atrack[0] + 20, G.atrack[1] - 44]; }
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    /* ---------------------------------------------------- tabs */
    function setTab(v){
      stopAll(); st.tab = v; st.take = false; hideCue(false);
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function stopAll(){ stopAnim(); }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; if(anim && anim.done) anim.done(); anim = null; }

    /* ---------------------------------------------------- Dose */
    var ORDER = (function(){ var a = []; for(var i = 0; i < 100; i++) a.push(i); a.sort(function(p, q){ return hash(p, 41) - hash(q, 41); }); var rank = []; a.forEach(function(m, k){ rank[m] = k; }); return rank; })();
    function drawDoseStatic(){
      var B = G.bench, Cb = G.clip, Bd = G.board, P = G.pl, f = G.f, out = [];
      out.push('<rect x="0" y="0" width="' + G.W + '" height="' + G.H + '" class="drv-wall"/>');
      // the bench top under everything on the left
      out.push('<rect class="drv-bench" x="' + B.x + '" y="' + r1(B.y + B.h - (G.phone ? 8 : 16)) + '" width="' + B.w + '" height="' + (G.phone ? 8 : 16) + '"/>');
      // the shelf
      var S0 = G.shelf; out.push('<rect class="drv-shelf" x="' + r1(S0.x) + '" y="' + r1(S0.y + S0.h - 6) + '" width="' + r1(S0.w) + '" height="7" rx="2"/>');
      // the cage: a tray with bars
      var cg = G.cage, cw = cg.cell * 10;
      out.push('<rect class="drv-tray" x="' + r1(cg.x - 8) + '" y="' + r1(cg.y - 10) + '" width="' + r1(cw + 16) + '" height="' + r1(cw + 18) + '" rx="8"/>');
      out.push('<rect class="drv-bedding" x="' + r1(cg.x - 4) + '" y="' + r1(cg.y - 6) + '" width="' + r1(cw + 8) + '" height="' + r1(cw + 10) + '" rx="6"/>');
      // the clipboard
      out.push('<rect class="drv-clipb" x="' + r1(Bd.x - 6) + '" y="' + r1(Bd.y - 6) + '" width="' + r1(Bd.w + 12) + '" height="' + r1(Bd.h + 12) + '" rx="10"/><rect class="drv-paper" x="' + r1(Bd.x) + '" y="' + r1(Bd.y) + '" width="' + r1(Bd.w) + '" height="' + r1(Bd.h) + '" rx="4"/>');
      out.push('<rect class="drv-clip" x="' + r1(Bd.x + Bd.w / 2 - 34) + '" y="' + r1(Bd.y - 12) + '" width="68" height="18" rx="5"/>');
      // the plot: grid, ticks, axis names
      [0, 25, 50, 75, 100].forEach(function(v){ out.push('<line class="drv-grid' + (v === 50 ? ' is-50' : '') + '" x1="' + P.L + '" x2="' + P.R + '" y1="' + r1(G.Y(v)) + '" y2="' + r1(G.Y(v)) + '"/>' + T_(P.L - 7, G.Y(v) + 4, v + '%', 'drv-tk', 'end', f.small)); });
      for(var d = G.phone ? 60 : 40; d <= DMAX; d += G.phone ? 60 : 40){ out.push('<line class="drv-tick" x1="' + r1(G.X(d)) + '" x2="' + r1(G.X(d)) + '" y1="' + P.B + '" y2="' + (P.B + 4) + '"/>' + T_(G.X(d), P.B + f.small + 5, String(d), 'drv-tk', 'middle', f.small)); }
      out.push('<line class="drv-axis" x1="' + P.L + '" x2="' + P.R + '" y1="' + P.B + '" y2="' + P.B + '"/><line class="drv-axis" x1="' + P.L + '" x2="' + P.L + '" y1="' + P.T + '" y2="' + P.B + '"/>');
      out.push(T_(P.L - (G.phone ? 34 : 44), P.T - 22, 'Mice that died (of 100)', 'drv-axl', 'start', f.small));
      out.push(T_((P.L + P.R) / 2, P.B + f.small * 2 + 20, 'Dose (mg per kg of body mass)', 'drv-axl', 'middle', f.small));
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.curves = mk('g'); gMid.appendChild(E.curves);
      E.ld = mk('g'); gMid.appendChild(E.ld);
      E.bot = mk('g'); gMid.appendChild(E.bot);
      // 100 mice, one element each; a mouse that dies only changes its class
      E.mice = mk('g', 'drv-mice'); gMid.appendChild(E.mice);
      var s = cg.cell / 19;
      E.m = [];
      for(var i = 0; i < 100; i++){ var row = Math.floor(i / 10), col = i % 10, mx = cg.x + (col + 0.5) * cg.cell + (hash(i, 3) - 0.5) * cg.cell * 0.18, my = cg.y + (row + 0.72) * cg.cell;
        var g = mk('g', 'drv-mo', { transform: 'translate(' + r1(mx) + ' ' + r1(my) + ') scale(' + (hash(i, 5) < 0.5 ? -s : s).toFixed(3) + ' ' + s.toFixed(3) + ')' });
        var inner = mk('use', 'drv-mu'); inner.setAttribute('href', '#drv-mouse'); g.appendChild(inner); E.mice.appendChild(g); E.m.push(g); }
      E.pills = mk('g'); gTop.appendChild(E.pills);
    }
    var E = {};
    function paintDose(){
      var P = G.pl, f = G.f, ch = chem(), d = st.dose, resp = curveAt(d), dead = Math.round(resp), L = LD[st.chem];
      // curves: the chosen one bold, the other two faint for comparison, each named at its right end
      var cv = [], chemChanged = E.chemDrawn !== st.chem;
      if(chemChanged){ E.chemDrawn = st.chem;
      D.CHEMICALS.forEach(function(c){ if(c.id === st.chem) return; cv.push('<polyline class="drv-curve is-' + c.id + ' is-faint" points="' + c.points.map(function(q){ return r1(G.X(q[0])) + ',' + r1(G.Y(q[1])); }).join(' ') + '"/>'); });
      cv.push('<polyline class="drv-curve is-' + ch.id + '" points="' + ch.points.map(function(q){ return r1(G.X(q[0])) + ',' + r1(G.Y(q[1])); }).join(' ') + '"/>');
      ch.points.forEach(function(q){ cv.push('<circle class="drv-pt is-' + ch.id + '" cx="' + r1(G.X(q[0])) + '" cy="' + r1(G.Y(q[1])) + '" r="2.6"/>'); });
      // curve names: at the 50% crossing, beside the line
      var placed = [];
      D.CHEMICALS.forEach(function(c){ var x = G.X(LD[c.id]), y = G.Y(50), t = c.id === st.chem ? nameOf(c.id) : nameOf(c.id).split(' ')[1];
        var ly = c.id === 'x' ? y - 22 : c.id === 'y' ? y - 22 : y - 22, lx = x - 8;
        if(c.id === st.chem) return;   // the chosen curve is named by its bottle and the cause line
        placed.push([lx, ly]);
        cv.push(T_(lx, ly, t, 'drv-cn is-' + c.id + ' is-faint', 'end', f.small)); });
      E.curves.innerHTML = cv.join(''); }
      // the LD50: drawn once the knob has reached 50% on this curve
      var ldh = [];
      if(d >= L){ ldh.push('<path class="drv-guide" d="M' + P.L + ' ' + r1(G.Y(50)) + ' H' + r1(G.X(L)) + ' V' + P.B + '"/><circle class="drv-ld" cx="' + r1(G.X(L)) + '" cy="' + r1(G.Y(50)) + '" r="5"/>'); ldh.push(pill(G.X(L) + 8, G.Y(50) + 22, 'LD50 = ' + L + ' mg/kg', 'is-ld', f.small, 'start')); }
      E.ld.innerHTML = ldh.join('');
      // bottles
      var bo = [];
      if(chemChanged) G.bottles.forEach(function(b, i){ var c = DCH[i], on = c.id === st.chem, nx = b.x + b.w / 2, bw = b.w * 0.42, bh = b.h * 0.62, by = b.y + b.h - 4 - bh;
        bo.push('<g class="drv-bottle is-' + c.id + (on ? ' is-on' : '') + '"><rect class="drv-bt-g" x="' + r1(nx - bw / 2) + '" y="' + r1(by) + '" width="' + r1(bw) + '" height="' + r1(bh) + '" rx="' + r1(bw * 0.22) + '"/><rect class="drv-bt-n" x="' + r1(nx - bw * 0.22) + '" y="' + r1(by - bh * 0.18) + '" width="' + r1(bw * 0.44) + '" height="' + r1(bh * 0.2) + '" rx="2"/><rect class="drv-bt-l" x="' + r1(nx - bw / 2 + 3) + '" y="' + r1(by + bh * 0.32) + '" width="' + r1(bw - 6) + '" height="' + r1(bh * 0.4) + '" rx="2"/>' +
          T_(nx, by + bh * 0.32 + bh * 0.2 + f.small * 0.36, c.short, 'drv-bt-t', 'middle', f.small) + T_(nx, b.y + f.small - 2, G.phone ? c.name.split(' ')[0] : c.name, 'drv-bt-name' + (on ? ' is-on' : ''), 'middle', f.small) + '</g>'); });
      if(chemChanged) E.bot.innerHTML = bo.join('');
      // mice: the ones the curve says die at this dose lie still (by a fixed order of sensitivity)
      var n = 0;
      E.m.forEach(function(m, i){ var down = ORDER[i] < dead; if(m._d !== down){ m._d = down; m.classList.toggle('is-down', down); } if(down) n++; });
      G.deadDrawn = n;
      var cg = G.cage, pt = [];
      pt.push(pill(cg.x + cg.cell * 5, cg.y - 10 - (G.phone ? 12 : 14), n + ' of 100 died', 'drv-count', f.pill));
      if(dead === 0) pt.push(pill(G.X(d) + 6, G.Y(0) - 18, d === 0 ? 'No dose' : 'No deaths yet', 'is-quiet', f.small, 'start'));
      E.pills.innerHTML = pt.join('');
      // cause line (from the drawn mice)
      var rel = d < L ? 'below its LD50 (' + L + ')' : d === L ? 'at its LD50' : 'above its LD50 (' + L + ')';
      if(st.take) cause.take('Lower LD50, more toxic: ' + nameOf(st.chem) + ' kills half the mice at ' + L + ' mg/kg' + (st.chem === 'x' ? '; Solvent Z needs 160.' : st.chem === 'z' ? '; Insecticide X needs only 40.' : '; Insecticide X needs only 40, Solvent Z 160.'));
      else cause.set([{ t: nameOf(st.chem) + ', ' + d + ' mg/kg', role: 'ch-' + st.chem }, { t: n + ' of 100 died', role: 'dead' }, { t: rel, role: 'ld' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- Food chain */
    function lvC(k){ return C0 * Math.pow(FACTORS[st.fi], k); }
    function ppmTxt(v){ return D.dec(v) + ' ppm'; }
    function drawChainStatic(){
      var W = G.W, H = G.H, sk = G.sky, out = [];
      out.push('<rect x="0" y="0" width="' + W + '" height="' + (sk + 2) + '" fill="url(#drv-sky)"/>');
      var A = window.LevlFx.art, C = window.LevlFx, lake = H - sk, y1 = r1(sk + 1), n;
      out.push(A.sun(W * 0.2, sk * 0.4, Math.min(17, sk * 0.24)));
      out.push(A.cloud(W * 0.36, sk * 0.5, Math.min(120, W * 0.2), { i: 0 }) + A.cloud(W * 0.66, sk * 0.36, Math.min(84, W * 0.16), { i: 2, op: 0.85 }));
      out.push('<path d="' + A.ridge(0, W, sk, Math.min(46, sk * 0.62), 9, 4, sk + 2) + '" fill="#9DB9C9"/><path d="' + A.ridge(0, W, sk, Math.min(24, sk * 0.34), 7, 9, sk + 2, true) + '" fill="#6E9F72"/>');
      for(n = 0; n < Math.round(W / 34); n++){ var tx = (n + 0.2 + hash(n, 41) * 0.6) * 34; if(tx > W * 0.4 && tx < W * 0.52 || hash(n, 43) < 0.28) continue; out.push(A.tree(tx, sk + 1, Math.min(sk * 0.62, 26 + hash(n, 42) * 20), hash(n, 44) < 0.75 ? 'pine' : 'birch', 1, n)); }
      out.push('<path d="M0 ' + r1(sk - 3) + ' Q' + r1(W * 0.25) + ' ' + r1(sk - 7) + ' ' + r1(W * 0.5) + ' ' + r1(sk - 3) + ' T' + W + ' ' + r1(sk - 4) + ' V' + r1(sk + 3) + ' H0Z" fill="#8FA35B"/>');
      // the water: light at the top, shafts of it slanting down, a bed of sand, stones and plants
      out.push('<rect x="0" y="' + y1 + '" width="' + W + '" height="' + r1(lake) + '" fill="url(#drv-lake)"/>');
      out.push('<defs>' + A.grad('drv-shaft', [[0, '#E9FBFF', 0.34], [1, '#E9FBFF', 0]]) + '</defs>');
      for(n = 0; n < 5; n++){ var sx = W * (0.08 + n * 0.2 + hash(n, 51) * 0.06), sw = W * (0.03 + hash(n, 52) * 0.04), sl = lake * (0.6 + hash(n, 53) * 0.3); out.push('<g opacity=".55"><path class="fx-sway" style="--fx-d:' + (7 + n) + 's" d="M' + r1(sx) + ' ' + y1 + 'h' + r1(sw) + 'l' + r1(-lake * 0.22 + sw) + ' ' + r1(sl) + 'h' + r1(-sw * 2.4) + 'z" fill="url(#drv-shaft)"/></g>'); }
      out.push('<path class="drv-far" d="' + A.ridge(0, W, H - 14, lake * 0.16, 6, 21, H, true) + '"/>');
      out.push('<path d="M0 ' + r1(H - 13) + ' C' + r1(W * 0.3) + ' ' + r1(H - 24) + ' ' + r1(W * 0.6) + ' ' + r1(H - 9) + ' ' + W + ' ' + r1(H - 18) + ' V' + H + ' H0Z" fill="#C9B27F"/><path d="M0 ' + r1(H - 6) + ' C' + r1(W * 0.3) + ' ' + r1(H - 14) + ' ' + r1(W * 0.7) + ' ' + r1(H - 3) + ' ' + W + ' ' + r1(H - 9) + ' V' + H + ' H0Z" fill="#A98F5E"/>');
      for(n = 0; n < 16; n++){ var qx = hash(n, 61) * W, qr = 3 + hash(n, 62) * 7; out.push('<ellipse cx="' + r1(qx) + '" cy="' + r1(H - 9 + hash(n, 63) * 5) + '" rx="' + r1(qr) + '" ry="' + r1(qr * 0.55) + '" fill="' + ['#8C8577', '#A39B8A', '#757063'][n % 3] + '"/><ellipse cx="' + r1(qx - qr * 0.25) + '" cy="' + r1(H - 11 + hash(n, 63) * 5) + '" rx="' + r1(qr * 0.5) + '" ry="' + r1(qr * 0.2) + '" fill="#fff" opacity=".25"/>'); }
      for(n = 0; n < 9; n++) out.push(A.weed(hash(n, 8) * W, H - 10, Math.min(lake * 0.3, 34 + hash(n, 9) * 40), n));
      out.push(A.wave(0, W, sk + 1, 1.8, 34, sk + 5, 'fill="#CDEFF8" opacity=".7"'));
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      E.links = mk('g'); gMid.appendChild(E.links);
      E.orgs = mk('g'); gMid.appendChild(E.orgs);
      E.prey = mk('g'); gMid.appendChild(E.prey);
      E.dots = mk('g'); gMid.appendChild(E.dots);
      E.pills = mk('g'); gTop.appendChild(E.pills);
      E.key = mk('g'); gTop.appendChild(E.key);
    }
    var DOT_R = [2.3, 3.6, 5.2, 7, 9];
    /* place-value dots for n units inside an ellipse (cx, cy, rx, ry), biggest first, never overlapping */
    function dotsIn(n, cx, cy, rx, ry, seed){
      var ds = placeDigits(n), out = [], cand = [];
      for(var i = 0; i < 260; i++){ var a = hash(i, seed) * Math.PI * 2, rr = Math.sqrt(hash(i, seed + 1)); cand.push([cx + Math.cos(a) * rr * rx, cy + Math.sin(a) * rr * ry, rr]); }
      cand.sort(function(p, q){ return p[2] - q[2]; });
      ds.forEach(function(u){ var r = DOT_R[u];
        for(var j = 0; j < cand.length; j++){ var c = cand[j], ex = (c[0] - cx) / Math.max(1, rx - r), ey = (c[1] - cy) / Math.max(1, ry - r); if(ex * ex + ey * ey > 1) continue;
          if(out.every(function(o){ return Math.hypot(o[0] - c[0], o[1] - c[1]) >= o[2] + r + 1; })){ out.push([c[0], c[1], r, u]); return; } }
        out.push([cx, cy, r, u]); });
      return out;
    }
    function orgSvg(i, x, y, r, reached){
      var cls = 'drv-org' + (reached ? '' : ' is-ahead'), s;
      if(i === 0) return '<g class="' + cls + '"><circle class="drv-sample" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"/></g>';
      if(i === 1){ s = r / 14; return '<g class="' + cls + '" transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + s.toFixed(3) + ')"><use href="#drv-zoo"/></g>'; }
      if(i === 2){ s = r / 18; return '<g class="' + cls + '" transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + s.toFixed(3) + ')">' + trout('silver', 36, i) + '</g>'; }
      if(i === 3){ s = r / 50; return '<g class="' + cls + '" transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + s.toFixed(3) + ')">' + trout('trout', 108, i) + '</g>'; }
      s = r / 56; return '<g class="' + cls + '" transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + s.toFixed(3) + ')"><use href="#drv-osprey"/></g>';
    }
    /* a fish swimming to the right, holding its place against the water, its tail beating */
    function trout(kind, len, i){ return '<g class="fx-bob" style="--fx-d:' + (3.2 + i * 0.7) + 's;--fx-x:2px"><g transform="scale(-1 1)">' + window.LevlFx.art.fish(kind, len, { plain: 1 }) + '</g></g>'; }
    /* where an organism's dots go (its body) */
    function bodyOf(i){ var p = G.lvXY[i], r = G.lvR[i]; if(i === 0) return [p[0], p[1], r * 0.8, r * 0.8]; if(i === 1) return [p[0], p[1], r * 0.42, r * 0.62]; if(i === 2) return [p[0] - r * 0.12, p[1], r * 0.52, r * 0.28]; if(i === 3) return [p[0] - r * 0.1, p[1], r * 0.62, r * 0.24]; return [p[0], p[1] + r * 0.06, r * 0.17, r * 0.26]; }
    var shownLv = 0;
    var TOPS = [1.05, 1.95, 0.7, 0.62, 0.66];   // how far above its centre each drawn organism reaches, in units of its size
    function paintChain(){
      var f = G.f, F = FACTORS[st.fi], k = st.lv, lv = anim && anim.kind === 'eat' ? anim.from : shownLv;
      var o = [], links = [];
      for(var i = 0; i < 5; i++){ var p = G.lvXY[i]; o.push(orgSvg(i, p[0], p[1], G.lvR[i], i <= lv)); if(i < 4){ var q = G.lvXY[i + 1]; links.push('<path class="drv-link' + (i < lv ? ' is-on' : '') + '" d="M' + r1(p[0] + G.lvR[i] * 0.7) + ' ' + r1(p[1] - G.lvR[i] * 0.4) + ' L' + r1(q[0] - G.lvR[i + 1] * 0.8) + ' ' + r1(q[1] + G.lvR[i + 1] * 0.3) + '"/>'); } }
      E.orgs.innerHTML = o.join(''); E.links.innerHTML = links.join('');
      // the dots: only in what has been reached
      var dots = [], counts = [];
      for(i = 0; i <= lv; i++){ var b = bodyOf(i), n = Math.round(Math.pow(F, i)), ds = dotsIn(n, b[0], b[1], b[2], b[3], 7 + i * 13); counts.push(ds.reduce(function(a, d){ return a + UNITS[d[3]]; }, 0)); ds.forEach(function(d){ dots.push('<circle class="drv-dot u' + d[3] + '" cx="' + r1(d[0]) + '" cy="' + r1(d[1]) + '" r="' + d[2] + '"/>'); }); }
      E.dots.innerHTML = dots.join('');
      G.dotUnits = counts;
      // names and numbers under each reached organism; "?" ahead
      var pl = [];
      for(i = 0; i < 5; i++){ var p2 = G.lvXY[i], r = G.lvR[i], above = p2[1] - r * TOPS[i];
        var times = Math.round(Math.pow(F, i)), t1 = LEVEL_NAMES[i], t2 = i <= lv ? (i === 0 ? ppmTxt(C0) : '×' + grp(times) + ' · ' + ppmTxt(lvC(i))) : '?';
        if(G.phone && i <= lv && i > 0) t2 = '×' + grp(times);
        if(above - (f.small + 11) - 10 - f.small < 4){   // no room above (the osprey on a short stage): name and number at its left
          var lx = p2[0] - r * 1.2;
          pl.push(pill(lx, p2[1] + 8, t2, i <= lv ? 'drv-conc' : 'is-quiet', f.small, 'end'));
          pl.push(T_(lx - 4, p2[1] - (f.small + 11) / 2 - 2, t1, 'drv-oname' + (i <= lv ? '' : ' is-ahead'), 'end', f.small)); continue; }
        pl.push(pill(p2[0], above - (f.small + 11) / 2 - 4, t2, i <= lv ? 'drv-conc' : 'is-quiet', f.small));
        pl.push(T_(p2[0], above - (f.small + 11) - 10, t1, 'drv-oname' + (i <= lv ? '' : ' is-ahead'), 'middle', f.small)); }
      E.pills.innerHTML = pl.join('');
      // the dot key (lower right): one row, or two on a phone
      var ky = [], maxU = placeDigits(Math.pow(F, 4)).reduce(function(a, u){ return Math.max(a, u); }, 0), used = [];
      for(var u = 0; u <= maxU; u++) used.push(u);
      var item = function(u){ var lt = u ? grp(UNITS[u]) + '×' : '1×'; return { u: u, t: lt, w: DOT_R[u] * 2 + 4 + tw(lt, f.small, 800) + 10 }; };
      var its = used.map(item), head0 = G.phone ? 'Dots:' : 'Dots, times the water:', hw = tw(head0, f.small, 800) + 10;
      var rowsK = [], cur = [], cw0 = hw, maxW = G.phone ? 220 : 9999;
      its.forEach(function(it){ if(cw0 + it.w > maxW && cur.length){ rowsK.push(cur); cur = []; cw0 = 0; } cur.push(it); cw0 += it.w; });
      rowsK.push(cur);
      var rh = f.small + 12, kw = Math.max.apply(null, rowsK.map(function(r, i){ return r.reduce(function(a, it){ return a + it.w; }, i ? 0 : hw); })) + 12, kh = rh * rowsK.length + 4;
      var kx = G.keyAt[0] - kw, kyy = G.keyAt[1] - kh;
      ky.push('<rect class="drv-keybox" x="' + r1(kx) + '" y="' + r1(kyy) + '" width="' + r1(kw) + '" height="' + r1(kh) + '" rx="8"/>');
      rowsK.forEach(function(r, ri){ var cx = kx + 8, cy = kyy + 2 + ri * rh + rh / 2;
        if(!ri){ ky.push(T_(cx, cy + f.small * 0.36, head0, 'drv-keyt', 'start', f.small)); cx += hw; }
        r.forEach(function(it){ ky.push('<circle class="drv-dot u' + it.u + '" cx="' + r1(cx + DOT_R[it.u]) + '" cy="' + r1(cy) + '" r="' + DOT_R[it.u] + '"/>'); cx += DOT_R[it.u] * 2 + 4; ky.push(T_(cx, cy + f.small * 0.36, it.t, 'drv-keyt', 'start', f.small)); cx += it.w - DOT_R[it.u] * 2 - 4; }); });
      E.key.innerHTML = ky.join('');
      G.keyBox = [kx, kyy, kx + kw, kyy + kh];
      // cause line (from the drawn dots)
      var kk = lv, drawnTimes = counts[kk] || 1;
      if(st.take) cause.take('Biomagnification: each predator eats many prey, so a chemical it cannot get rid of becomes more concentrated at every step up.');
      else if(kk === 0) cause.set([{ t: 'Water: ' + ppmTxt(C0), role: 'n' }, { t: 'Drag up the chain', role: 'n' }]);
      else cause.set([{ t: '×' + F + ' each step', role: 'f' }, { t: kk + (kk === 1 ? ' step' : ' steps') + ' up', role: 'n' }, { t: LEVEL_NAMES[kk] + ': ' + grp(drawnTimes) + ' times the water', role: 'dot' }]);
      live.textContent = cause.text();
    }
    /* a step up: F copies of the prey swim into the predator, then its dots appear */
    function stepTo(k){
      st.take = false;
      if(k <= shownLv){ stopAnim(); shownLv = k; st.lv = k; paint(); return; }
      st.lv = k;
      if(K.reduced()){ stopAnim(); shownLv = k; xfade(); if(k === 4) st.take = true; paint(); return; }
      stopAnim(); shownLv = k - 1; runEat(k);
    }
    function runEat(k){
      var F = FACTORS[st.fi], from = G.lvXY[k - 1], to = G.lvXY[k], rr = G.lvR[k - 1], n = Math.min(F, 10), els = [];
      E.prey.innerHTML = '';
      for(var i = 0; i < n; i++){ var a = (i / n) * Math.PI * 2, sx = from[0] + Math.cos(a) * rr * 1.2, sy = from[1] + Math.sin(a) * rr * 0.9, g = mk('g', 'drv-preyc'); g.innerHTML = k - 1 === 0 ? '<circle class="drv-sample is-sm" r="5"/>' : orgSvg(k - 1, 0, 0, G.lvR[k - 1] * 0.45, true); E.prey.appendChild(g); els.push([g, sx, sy]); }
      anim = { kind: 'eat', from: k - 1, t: 0, last: 0, done: function(){ E.prey.innerHTML = ''; } };
      paint();
      var mouth = [to[0] + (k === 4 ? 0 : G.lvR[k] * 0.4), to[1] + (k === 4 ? -G.lvR[k] * 0.2 : 0)];
      function step(ts){
        if(!anim) return;
        if(!anim.last) anim.last = ts; anim.t += Math.min(0.05, (ts - anim.last) / 1000); anim.last = ts;
        var u = Math.min(1, anim.t / 0.9), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        els.forEach(function(p, j){ var dl = j * 0.02, uu = clamp((u - dl) / (1 - dl), 0, 1), x = p[1] + (mouth[0] - p[1]) * uu, y = p[2] + (mouth[1] - p[2]) * uu; p[0].setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ') scale(' + (1 - 0.6 * uu).toFixed(2) + ')'); p[0].style.opacity = String(1 - Math.max(0, uu - 0.8) * 5); });
        void e;
        if(u >= 1){ anim = null; raf = 0; E.prey.innerHTML = ''; shownLv = k; if(st.lv > k){ shownLv = k; runEat(k + 1); return; } if(k === 4) st.take = true; paint(); return; }
        raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }

    /* ---------------------------------------------------- One fish */
    function fishC(a){ return D.accumulate(FISH_MAX, a); }
    function fishScale(s){ return Math.min(G.W * (G.phone ? 0.0042 : 0.0028), (G.H - G.sky) * 0.0075) * s; }
    function drawFishStatic(){
      drawChainStatic();
      E.fishg = mk('g'); gMid.insertBefore(E.fishg, E.dots);
    }
    function paintFish(){
      var f = G.f, a = st.age, c = fishC(a), n = Math.round(c / FISH_DOT), s = 0.6 + 0.6 * a / AGE_MAX, fx = G.fish.x, fy = G.fish.y, sc = fishScale(s);
      E.fishg.innerHTML = '<g transform="translate(' + r1(fx) + ' ' + r1(fy) + ') scale(' + sc.toFixed(3) + ')">' + trout('trout', 108, 3) + '</g>';
      E.orgs.innerHTML = ''; E.links.innerHTML = '';
      // mercury dots in its body: 1 dot = 0.02 ppm
      var rx = 30 * sc, ry = 10 * sc, ds = [];
      for(var i = 0; i < 260 && ds.length < n; i++){ var x = fx - 6 * sc + (hash(i, 31) * 2 - 1) * rx, y = fy + (hash(i, 32) * 2 - 1) * ry, ex = (x - fx + 6 * sc) / rx, ey = (y - fy) / ry; if(ex * ex + ey * ey > 1) continue; if(ds.some(function(d){ return Math.hypot(d[0] - x, d[1] - y) < 6.5; })) continue; ds.push([x, y]); }
      E.dots.innerHTML = ds.map(function(d){ return '<circle class="drv-dot is-hg" cx="' + r1(d[0]) + '" cy="' + r1(d[1]) + '" r="2.6"/>'; }).join('');
      G.fishDots = ds.length;
      var pl = [];
      pl.push(pill(fx, fy - 26 * sc - 14, 'In the fish: ' + (ds.length * FISH_DOT).toFixed(2) + ' ppm', 'drv-conc', f.pill));
      pl.push(pill(G.W * (G.phone ? 0.5 : 0.82), G.sky + 30, 'Water: ' + ppmTxt(C0) + ', every year', 'is-water', f.small));
      pl.push(T_(G.phone ? 10 : 16, (G.phone ? 14 : 18) + f.small + 2, 'One fish, over time', 'drv-ftitle', 'start', f.lab));
      pl.push(T_(G.phone ? 10 : 16, (G.phone ? 14 : 18) + f.small + f.lab + 16, '1 dot = 0.02 ppm of mercury', 'drv-keys', 'start', f.small));
      E.pills.innerHTML = pl.join('');
      E.key.innerHTML = '';
      var drawn = ds.length * FISH_DOT;
      if(st.take) cause.take('Bioaccumulation: one living thing builds up a chemical over its life, because it takes it in faster than it gets rid of it. (Biomagnification is the rise from one level of a food chain to the next.)');
      else if(a === 0) cause.set([{ t: 'A young trout', role: 'n' }, { t: 'Drag its age', role: 'n' }]);
      else cause.set([{ t: a + (a === 1 ? ' year old' : ' years old'), role: 'n' }, { t: 'takes in more than it gets rid of', role: 'f' }, { t: drawn.toFixed(2) + ' ppm in the fish', role: 'dot' }]);
      live.textContent = cause.text();
    }
    function eat(steps){
      if(K.reduced() || !E.prey) return;
      stopAnim();
      var n = Math.min(4, steps + 1), els = [], fx = G.fish.x, fy = G.fish.y, sc = fishScale(0.6 + 0.6 * st.age / AGE_MAX);
      E.prey.innerHTML = '';
      for(var i = 0; i < n; i++){ var g = mk('g', 'drv-preyc'); g.innerHTML = '<g transform="scale(' + (G.phone ? 0.9 : 1.2) + ')"><use href="#drv-minnow" transform="scale(-1 1)"/></g>'; E.prey.appendChild(g); els.push([g, fx + 40 * sc + 60 + i * 26, fy - 30 + hash(i, st.age) * 60]); }
      var mouth = [fx + 40 * sc, fy - 2 * sc];
      anim = { kind: 'fish', t: 0, last: 0, done: function(){ E.prey.innerHTML = ''; } };
      function step(ts){
        if(!anim) return;
        if(!anim.last) anim.last = ts; anim.t += Math.min(0.05, (ts - anim.last) / 1000); anim.last = ts;
        var u = Math.min(1, anim.t / 0.7);
        els.forEach(function(p){ var x = p[1] + (mouth[0] - p[1]) * u, y = p[2] + (mouth[1] - p[2]) * u; p[0].setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ')'); p[0].style.opacity = String(1 - Math.max(0, u - 0.75) * 4); });
        if(u >= 1){ anim = null; raf = 0; E.prey.innerHTML = ''; return; }
        raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      if(drawnTab !== st.tab){ drawnTab = st.tab; E = {}; defsOnce(); if(st.tab === 'dose') drawDoseStatic(); else if(st.tab === 'chain') drawChainStatic(); else drawFishStatic(); }
      knob.hide(st.tab !== 'dose'); bottleTaps.forEach(function(t){ t.el.hidden = st.tab !== 'dose'; });
      climb.hide(st.tab !== 'chain'); fKnob.hide(st.tab !== 'chain'); ageKnob.hide(st.tab !== 'fish');
      if(st.tab === 'dose') paintDose(); else if(st.tab === 'chain') paintChain(); else paintFish();
      if(cue.active()) cue.place();
    }
    function placeControls(){
      G.bottles.forEach(function(b, i){ bottleTaps[i].place([b.x, b.y, b.w, b.h]); });
      climb.place(G.chainTrack); fKnob.place(G.ftrack); ageKnob.place(G.atrack);
      knob.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      stopAnim(); shownLv = st.lv;
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = '';
      placeControls();
      paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'dose' ? [
        { id: 'dose', text: 'Drag the dose along the curve: the mice that would die at that dose lie still. Past 50%, the LD50 is marked.', target: function(){ return knob.knob || knob.el; } },
        { id: 'bottle', text: 'Tap another bottle to test another chemical (all three are invented for practice). Lower LD50, more toxic.', target: function(){ return bottleTaps[2].el; } }]
        : st.tab === 'chain' ? [
        { id: 'climb', text: 'Drag up the chain: each animal eats many of the one below, and their chemical adds up in it.', target: function(){ return knobEl(climb); } },
        { id: 'factor', text: 'This knob sets how many times the level grows at each step.', target: function(){ return knobEl(fKnob); } }]
        : [{ id: 'age', text: 'Drag the trout older: the mercury dots pile up in its body while the water stays the same.', target: function(){ return knobEl(ageKnob); } }];
      tour = K.tour({ key: 'apenv-dose-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var rows = D.CHEMICALS.map(function(c){ return [esc(c.name), esc(c.use), LD[c.id] + ' mg/kg', D.threshold(c.points) + ' mg/kg']; });
      ref.innerHTML = '<p class="drv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Dose and LD50</h3>' +
        '<p>A dose is measured in mg of the chemical per kg of body mass, so one number works for animals of any size. The <b>LD50</b> is the dose that kills half of a test population; a <b>lower LD50 means more toxic</b>. It describes a group, not one animal: at the LD50 half of the test animals survived. The <b>threshold</b> is the highest dose with no effect seen. The curve is read with straight lines between the measured points, as the exam expects.</p>' +
        T.dataTable(['Chemical (invented for practice)', 'Use', 'LD50', 'Threshold'], rows, 'The three test chemicals on the clipboard') +
        '<p>The mice that lie still at a dose are those the curve gives for it, in a fixed order of sensitivity.</p>' +
        '<h3 class="ls-title-l">Biomagnification and bioaccumulation</h3>' +
        '<p><b>Biomagnification</b>: up a food chain, each predator eats many prey and keeps the chemical they held, so a persistent, fat soluble chemical (DDT, PCBs) or methylmercury becomes more concentrated at each trophic level. The screen multiplies by the same factor at each step, the simple rule exam questions use; real factors vary by chemical and species. The water starts at ' + ppmTxt(C0) + '. The dots are exact place value: a small dot is the water\'s level, the larger ones 10, 100, 1,000 and 10,000 times it.</p>' +
        '<p><b>Bioaccumulation</b>: in one living thing, the chemical builds up over its life because it takes it in faster than it gets rid of it. The trout follows a teaching curve, ' + FISH_MAX + ' × (1 − 0.7^age) ppm, rising toward a limit; real mercury levels in fish depend on the species, its food and the water.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });

    function studio(pane, s){
      LS = s;
      K.on(s);
      s.add('stage', stage, { mode: 'explore' });
      s.add('details', ref, { mode: 'explore' });
      stage.setAttribute('data-ls-only', 'explore'); ref.setAttribute('data-ls-only', 'explore');
      var ab = pane.querySelector('details.tool-about, .tool-about'); if(ab) s.add('about', ab, { mode: 'explore' });
      s.mode(s.mode());
      layoutNow(true); refHtml();
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      window.addEventListener('resize', function(){ setTimeout(function(){ layoutNow(); }, 60); });
      if(s.mode() === 'explore' && st.tab === 'dose') cue.show();
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }

    window.__drv = { G: function(){ return G; }, S: function(){ return st; }, busy: function(){ return !!raf; }, curveAt: curveAt, LD: LD, shown: function(){ return shownLv; },
      set: function(o){ stopAll(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.chem){ st.chem = o.chem; bottleTaps.forEach(function(t, i){ t.pressed(DCH[i].id === o.chem); }); }
        if(o.dose != null){ st.dose = o.dose; knob.value(o.dose); }
        if(o.fi != null){ st.fi = o.fi; fKnob.value(o.fi); }
        if(o.lv != null){ st.lv = o.lv; shownLv = o.lv; climb.value(o.lv); }
        if(o.age != null){ st.age = o.age; ageKnob.value(o.age); }
        st.take = !!o.take; paint(); },
      step: function(k){ climb.value(k); stepTo(k); } };
    return {
      studio: studio,
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { stopAnim(); shownLv = st.lv; stopTour(); hideCue(false); }
      }
    };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'dose-response', noun: 'drill',
      generate: function(r, ctx, type){ return D.generate(r, ctx, type); },
      types: [{ value: 'read', label: 'Read LD50 off a curve' }, { value: 'dose', label: 'Dose from mg/kg' }, { value: 'magnify', label: 'Biomagnification' }, { value: 'compare', label: 'Compare toxicity' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { read: 'Read the dose-response curve', dose: 'A dose for one animal', magnify: 'Up the food chain', compare: 'Which is more toxic?' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; api.st.try = null; figure(api.fig, api.problem, api.st); },
      // a wrong reading is drawn on the curve beside where the answer lies
      onTry: function(s, att, api){ api.st.try = { key: s.key, v: att.value }; figure(api.fig, api.problem, api.st); },
      refit: function(api){ figure(api.fig, api.problem, api.st); }
    });
  }
  function figure(el, p, st){
    var g = p.figure; if(!g){ el.innerHTML = ''; return; }
    st = st || {};
    var phone = (window.innerWidth || 1280) <= 640, Wd = phone ? 340 : 600, H = phone ? 300 : T.figSize(600, 320, { max: 0.72 })[1], out = [], label = '';
    var L = 48, R = Wd - 16, top = 30, bot = H - 44;
    if(g.kind === 'curve'){
      var mx = g.points[g.points.length - 1][0], X = function(d){ return L + d / mx * (R - L); }, Y = function(v){ return bot - v / 100 * (bot - top); };
      [0, 25, 50, 75, 100].forEach(function(v){ out.push('<line class="dr-grid" x1="' + L + '" x2="' + R + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="dr-tk" x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + v + '%</text>'); });
      g.points.forEach(function(q, i){ if(i % (phone && g.points.length > 10 ? 2 : 1) === 0) out.push('<line class="dr-grid" x1="' + X(q[0]).toFixed(1) + '" x2="' + X(q[0]).toFixed(1) + '" y1="' + top + '" y2="' + bot + '"/><text class="dr-tk" x="' + X(q[0]).toFixed(1) + '" y="' + (bot + 16) + '" text-anchor="middle">' + q[0] + '</text>'); });
      out.push('<polyline class="dr-curve dr-a is-sel" points="' + g.points.map(function(q){ return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' ') + '"/>');
      g.points.forEach(function(q){ out.push('<circle class="dr-pt dr-a" cx="' + X(q[0]).toFixed(1) + '" cy="' + Y(q[1]).toFixed(1) + '" r="3.4"/>'); });
      var tr = st.try && isFinite(st.try.v) && (st.try.key === 'ld50' || st.try.key === 'threshold') && st.try.v >= 0 && st.try.v <= mx ? st.try.v : null;
      if(tr != null){
        // the student's dose, read up to the curve: where it lands shows the percent it really gives
        var yy = null;
        for(var q = 1; q < g.points.length; q++){ var a = g.points[q - 1], b = g.points[q]; if(tr >= a[0] && tr <= b[0]){ yy = a[1] + (b[1] - a[1]) * (tr - a[0]) / ((b[0] - a[0]) || 1); break; } }
        if(yy == null) yy = g.points[g.points.length - 1][1];
        out.push('<path class="dr-try" d="M' + X(tr).toFixed(1) + ' ' + bot + ' V' + Y(yy).toFixed(1) + ' H' + L + '"/><circle class="dr-try-pt" cx="' + X(tr).toFixed(1) + '" cy="' + Y(yy).toFixed(1) + '" r="5.5"/>' +
          '<text class="dr-try-t" x="' + Math.min(R - 4, X(tr) + 8).toFixed(1) + '" y="' + (Y(yy) - 10).toFixed(1) + '"' + (X(tr) > R - 120 ? ' text-anchor="end"' : '') + '>Yours: ' + T.F(tr, 0) + ' mg/kg → ' + T.F(yy, 0) + '% died</text>');
      }
      if(st.ld50){ var ld = D.ld50(g.points); out.push('<path class="dr-guide" d="M' + L + ' ' + Y(50).toFixed(1) + ' H' + X(ld).toFixed(1) + ' V' + bot + '"/><circle class="dr-ld" cx="' + X(ld).toFixed(1) + '" cy="' + Y(50).toFixed(1) + '" r="6"/><text class="dr-tag" x="' + (X(ld) + 9).toFixed(1) + '" y="' + (Y(50) + 18).toFixed(1) + '">LD50 = ' + ld + ' mg/kg</text>'); }
      if(st.threshold){ var th = D.threshold(g.points); out.push('<rect class="dr-thband" x="' + L + '" y="' + top + '" width="' + (X(th) - L).toFixed(1) + '" height="' + (bot - top) + '"/><text class="dr-lab dr-c-good" x="' + X(th).toFixed(1) + '" y="' + (bot - 8) + '" text-anchor="middle">threshold ' + th + '</text>'); }
      out.push('<line class="dr-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><line class="dr-axis" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + bot + '"/><text class="dr-axl" x="' + L + '" y="' + (top - 12) + '">Percent that died</text><text class="dr-axl" x="' + ((L + R) / 2) + '" y="' + (bot + 34) + '" text-anchor="middle">Dose of ' + esc(g.chem) + ' (mg/kg)</text>');
      label = 'Dose-response curve for ' + g.chem + ': ' + g.points.map(function(q){ return q[0] + ' mg/kg ' + q[1] + '%'; }).join(', ') + '.';
    } else if(g.kind === 'body'){
      var cx = Wd / 2, cy = H * 0.45;
      out.push('<g class="dr-scale"><rect x="' + (cx - 90) + '" y="' + (cy + 40) + '" width="180" height="22" rx="6"/><text x="' + cx + '" y="' + (cy + 56) + '" text-anchor="middle">' + g.kg + ' kg</text></g>');
      out.push(animal(g.animal, cx, cy, Math.min(1.6, 0.9 + g.kg / 40)));
      out.push('<text class="dr-lab" x="' + cx + '" y="' + (top) + '" text-anchor="middle">LD50 ' + g.ld50 + ' mg per kg of body mass</text>');
      if(st.answer) out.push('<text class="dr-tag" x="' + cx + '" y="' + (H - 20) + '" text-anchor="middle">Whole-body LD50 dose: ' + big(g.ld50 * g.kg) + ' mg</text>');
      label = 'A ' + g.kg + ' kg ' + g.animal + ' on a scale; LD50 ' + g.ld50 + ' mg/kg.';
    } else if(g.kind === 'chain'){
      var n = g.lv + 1, cw = (Wd - 20) / n, lvAll = D.chainLevels(g.c0, g.f);
      for(var i = 0; i < n; i++){
        var x = 10 + cw * (i + 0.5), k = i === 0 ? 'water' : i === n - 1 ? (/osprey|bird|eagle/.test(g.names[i]) ? 'bird' : 'large') : i === 1 ? 'plankton' : 'small';
        out.push(art(k, x, H * 0.4, Math.min(cw * 0.85, 90), lvAll[i]));
        out.push('<text class="dr-name" x="' + x.toFixed(1) + '" y="' + (H * 0.4 + 56) + '" text-anchor="middle">' + esc(phone && g.names[i].length > 10 ? g.names[i].split(' ').pop() : g.names[i]) + '</text>');
        var known = i === 0 || (i === n - 1 && st.top);
        out.push('<text class="dr-val' + (known ? '' : ' dr-muted') + '" x="' + x.toFixed(1) + '" y="' + (H * 0.4 + 76) + '" text-anchor="middle">' + (known ? D.dec(lvAll[i]) + ' ppm' : '?') + '</text>');
        if(i < n - 1) out.push('<text class="dr-x" x="' + (x + cw / 2).toFixed(1) + '" y="' + (H * 0.4 - 50) + '" text-anchor="middle">×' + g.f + '</text>');
      }
      label = 'Food chain: ' + g.names.slice(0, n).join(', ') + '; water ' + D.dec(g.c0) + ' ppm, times ' + g.f + ' each step.';
    } else if(g.kind === 'compare'){
      var art2 = function(t){ var mx2 = Math.max(g.ld[0], g.ld[1]) * 1.15, Y2 = function(v){ return bot - v / mx2 * (bot - top - 10); }, bw = (R - L) / 2; for(var j = 0; j < 2; j++){ var bx = L + j * bw + bw * 0.25, ww = bw * 0.5; t.push('<rect class="dr-bar dr-lv' + (j ? 2 : 4) + '" x="' + bx.toFixed(1) + '" y="' + Y2(g.ld[j]).toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + (bot - Y2(g.ld[j])).toFixed(1) + '" rx="4"/><text class="dr-lab" x="' + (bx + ww / 2).toFixed(1) + '" y="' + (Y2(g.ld[j]) - 6).toFixed(1) + '" text-anchor="middle">' + big(g.ld[j]) + ' mg/kg</text><text class="dr-name" x="' + (bx + ww / 2).toFixed(1) + '" y="' + (bot + 18) + '" text-anchor="middle">' + esc(g.names[j]) + '</text>'); } t.push('<line class="dr-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><text class="dr-axl" x="' + L + '" y="' + (top - 8) + '">Oral LD50 in rats (mg/kg)' + (st.which ? ': lower bar, more toxic' : '') + '</text>'); };
      art2(out);
      label = 'Bar graph of LD50: ' + g.names[0] + ' ' + g.ld[0] + ' mg/kg, ' + g.names[1] + ' ' + g.ld[1] + ' mg/kg.';
    }
    el.innerHTML = '<figure class="cd-fig dr-qfig"><svg class="dr-svg" viewBox="0 0 ' + Wd + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out.join('') + '</svg></figure>';
    function art(k, cx, cy, s, v){
      var u = s / 100, t = 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') scale(' + u.toFixed(3) + ')';
      if(k === 'water') return '<g transform="' + t + '"><path class="dr-drop" d="M0 -42 C18 -14 30 2 30 16 a30 30 0 0 1 -60 0 C-30 2 -18 -14 0 -42 Z"/></g>';
      if(k === 'plankton') return '<g transform="' + t + '" class="dr-zoo"><ellipse cx="0" cy="0" rx="16" ry="24"/><path d="M-14 -16 q-26 -14 -30 -30 M14 -16 q26 -14 30 -30 M-10 20 l-8 16 M10 20 l8 16"/><circle class="dr-eye" cx="0" cy="-12" r="4"/></g>';
      if(k === 'small') return '<g transform="' + t + ' scale(0.7)" class="dr-fish"><path d="M-40 0 Q-6 -26 36 0 Q-6 26 -40 0 Z M-40 0 L-62 -18 L-62 18 Z"/><circle class="dr-eye" cx="22" cy="-5" r="4"/></g>';
      if(k === 'large') return '<g transform="' + t + '" class="dr-fish is-big"><path d="M-44 0 Q-6 -30 44 0 Q-6 30 -44 0 Z M-44 0 L-68 -22 L-68 22 Z"/><circle class="dr-eye" cx="28" cy="-6" r="4.5"/></g>';
      return '<g transform="' + t + '" class="dr-bird"><path d="M-36 6 Q-6 -16 26 -2 L44 -8 L34 4 Q10 24 -26 18 Z"/><path class="dr-wing" d="M-14 0 Q-2 -40 22 -44 Q8 -20 6 2 Z"/><path class="dr-beak" d="M44 -8 L58 -4 L42 -2 Z"/><circle class="dr-eye" cx="36" cy="-6" r="3"/></g>';
    }
  }
  function animal(kind, cx, cy, k){
    var t = 'translate(' + cx + ' ' + cy + ') scale(' + k.toFixed(2) + ')';
    if(kind === 'duck') return '<g class="dr-animal" transform="' + t + '"><ellipse cx="0" cy="12" rx="40" ry="22"/><circle cx="30" cy="-14" r="15"/><path class="dr-beak" d="M43 -16 L62 -12 L43 -8 Z"/><circle class="dr-eye" cx="34" cy="-17" r="2.6"/></g>';
    return '<g class="dr-animal" transform="' + t + '"><ellipse cx="0" cy="4" rx="42" ry="20"/><circle cx="44" cy="-14" r="15"/><path d="M50 -28 l10 -10 l2 14 Z"/><path d="M58 -10 l14 2 l-12 6 Z"/><rect x="-34" y="18" width="8" height="22" rx="3"/><rect x="-14" y="18" width="8" height="22" rx="3"/><rect x="14" y="18" width="8" height="22" rx="3"/><rect x="30" y="18" width="8" height="22" rx="3"/><path class="dr-tail2" d="M-40 0 q-18 -6 -20 -24"/><circle class="dr-eye" cx="48" cy="-16" r="2.6"/></g>';
  }
})();
