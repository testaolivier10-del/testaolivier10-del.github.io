/* Diffusion lab page (docs/aphug-spec.md section 6; tools v2: docs/tools-v2-aphug-diffusion-lab-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit); the model is
   ApHugMath.diffusionLab (human-geography/assets/tools/math/diffusion-lab.js), the content
   human-geography/data/tools/diffusion-lab.json (served filtered as assets/tool-data/diffusion-lab.json).
   EXPLORE: see explore() below (Diffusion and Migration, on Country A, an invented country).
   TEST YOURSELF: ApHugTools.drill over the model's generate() (kinds diffusion, mixed, migration, kinds, ravenstein;
   record ids diffusion-lab:<context>:<step>): read diffusion maps (hearth, kind, a real case), mixed maps, push and
   pull and obstacles, kinds of migration, and Ravenstein from an invented survey; every wrong answer names the slip. */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath;
  if(!T || !M || !M.diffusionLab || M.diffusionLab.stub) return;
  var D = M.diffusionLab, esc = T.esc, BOUNDS = { W: 600, H: 420 };
  function n1(v){ return Math.round(v * 10) / 10; }
  function phone(){ return (window.innerWidth || 1280) <= 640; }

  /* ------------------------------------------------------------ drawing */
  /* A frame for Country A inside W x H: P(x, y) gives page pixels; k is the
     scale. Country A spans x 50-560, y 20-370 in its own pixels. */
  function fit(W, H, pad){
    pad = pad == null ? 10 : pad;
    BOUNDS = { W: W, H: H };
    var k = Math.min((W - 2 * pad) / 510, (H - 2 * pad) / 350), ox = (W - 510 * k) / 2 - 50 * k, oy = (H - 350 * k) / 2 - 20 * k;
    return { k: k, P: function(x, y){ return [n1(ox + x * k), n1(oy + y * k)]; } };
  }
  /* The drawn Country A (figures/base/country-a.json: wandering borders, the
     coast, rivers and the lake). The math keeps its own straight-edged POLY for
     its point tests; until the drawing arrives the picture uses POLY too. */
  var BASE = null, ONBASE = [];
  fetch((window.ApHugBase || '../') + 'figures/base/country-a.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(b){ BASE = b; ONBASE.forEach(function(fn){ try { fn(); } catch(e){} }); }).catch(function(){ /* the block outline stays */ });
  function country(F){
    if(BASE && BASE.scenery){
      var o = F.P(0, 0), SC = BASE.scenery, id = 'dl-land-' + (country.n = (country.n || 0) + 1);
      var land = BASE.features.map(function(f){ return '<path d="' + f.d + '"/>'; }).join('');
      return '<g transform="translate(' + o[0] + ' ' + o[1] + ') scale(' + F.k + ')">' +
        '<clipPath id="' + id + '">' + land + '</clipPath>' +
        '<path class="dl-sea" d="' + SC.sea + '"/><g class="dl-prov">' + land + '</g>' +
        '<g clip-path="url(#' + id + ')">' + (SC.rivers || []).map(function(d){ return '<path class="dl-river" d="' + d + '"/>'; }).join('') +
        (SC.lake ? '<path class="dl-lake" d="' + SC.lake + '"/>' : '') + '</g></g>';
    }
    return Object.keys(D.POLY).map(function(id){
      return '<path class="dl-prov" d="M' + D.POLY[id].map(function(q){ var p = F.P(q[0], q[1]); return p[0] + ' ' + p[1]; }).join('L') + 'Z"/>';
    }).join('');
  }
  var RADIUS = { 1: 7.5, 2: 6, 3: 4.6, 4: 3.3 };
  function dot(F, pl, cls, changed){
    var p = F.P(pl.x, pl.y), r = RADIUS[pl.rank] * Math.max(0.85, Math.min(1.25, F.k * 1.1));
    if(changed) return '<path class="dl-pl ' + cls + ' dl-chg" d="M' + p[0] + ' ' + n1(p[1] - r * 1.35) + 'L' + n1(p[0] + r * 1.35) + ' ' + p[1] + 'L' + p[0] + ' ' + n1(p[1] + r * 1.35) + 'L' + n1(p[0] - r * 1.35) + ' ' + p[1] + 'Z"/>';
    if(pl.rank === 1) return '<rect class="dl-pl ' + cls + '" x="' + n1(p[0] - r) + '" y="' + n1(p[1] - r) + '" width="' + n1(2 * r) + '" height="' + n1(2 * r) + '" rx="2"/>';
    return '<circle class="dl-pl ' + cls + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + n1(r) + '"/>';
  }
  function arrow(F, a, b, o){
    o = o || {};
    var p = Array.isArray(a) ? F.P(a[0], a[1]) : a, q = Array.isArray(b) ? F.P(b[0], b[1]) : b;
    var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    var s = o.gap0 == null ? 9 : o.gap0, e = o.gap1 == null ? 11 : o.gap1, f = o.frac == null ? 1 : o.frac;
    var x0 = p[0] + ux * s, y0 = p[1] + uy * s, x1 = p[0] + ux * (s + (L - s - e) * f), y1 = p[1] + uy * (s + (L - s - e) * f);
    // A gentle bend, so two arrows between the same places never sit on each other.
    var bend = o.bend || 0, mx = (x0 + x1) / 2 - uy * bend, my = (y0 + y1) / 2 + ux * bend;
    var w = o.w || 2.6, hl = 7 + w * 1.4, ang = Math.atan2(y1 - my, x1 - mx);
    var head = 'M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x1 - hl * Math.cos(ang - 0.42)) + ' ' + n1(y1 - hl * Math.sin(ang - 0.42)) + 'L' + n1(x1 - hl * Math.cos(ang + 0.42)) + ' ' + n1(y1 - hl * Math.sin(ang + 0.42)) + 'Z';
    return '<g class="dl-arrow ' + (o.cls || '') + '"><path class="dl-arr-l' + (o.dashed ? ' is-dashed' : '') + '" d="M' + n1(x0) + ' ' + n1(y0) + 'Q' + n1(mx) + ' ' + n1(my) + ' ' + n1(x1) + ' ' + n1(y1) + '" style="stroke-width:' + n1(w) + 'px"/>' + (f >= 0.999 ? '<path class="dl-arr-h" d="' + head + '"/>' : '') + '</g>';
  }
  function tag(p, text, cls, where){
    // A short tag in a pill, placed above (default), below, left or right of its point.
    var w = text.length * 7.6 + 14, h = 22, x = p[0], y = p[1];
    var dx = where === 'right' ? w / 2 + 10 : where === 'left' ? -w / 2 - 10 : 0, dy = where === 'below' ? 22 : where === 'right' || where === 'left' ? 0 : -22;
    // Never past the picture's edge.
    var cx = Math.max(w / 2 + 3, Math.min(BOUNDS.W - w / 2 - 3, x + dx)), cy = Math.max(h / 2 + 3, Math.min(BOUNDS.H - h / 2 - 3, y + dy));
    dx = cx - x; dy = cy - y;
    return '<g class="dl-tag ' + (cls || '') + '"><rect x="' + n1(x + dx - w / 2) + '" y="' + n1(y + dy - h / 2) + '" width="' + n1(w) + '" height="' + h + '" rx="11"/><text x="' + n1(x + dx) + '" y="' + n1(y + dy + 4.5) + '" text-anchor="middle">' + esc(text) + '</text></g>';
  }
  function numTag(p, n, cls){ return '<g class="dl-num ' + (cls || '') + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="12"/><text x="' + p[0] + '" y="' + n1(p[1] + 5) + '" text-anchor="middle">' + n + '</text></g>'; }
  function letter(F, id, L){
    var pl = D.BY[id], p = F.P(pl.x, pl.y);
    var left = p[0] + 24 > BOUNDS.W;
    return '<text class="dl-letter" x="' + n1(left ? p[0] - 9 : p[0] + 9) + '" y="' + n1(p[1] - 6 < 16 ? p[1] + 18 : p[1] - 6) + '"' + (left ? ' text-anchor="end"' : '') + '>' + L + '</text>';
  }
  function mountains(F, x, y){
    var out = '';
    for(var i = -2; i <= 2; i++){ var p = F.P(x + i * 14, y + Math.abs(i) * 6); out += '<path class="dl-mtn" d="M' + n1(p[0] - 9) + ' ' + n1(p[1] + 7) + 'L' + p[0] + ' ' + n1(p[1] - 9) + 'L' + n1(p[0] + 9) + ' ' + n1(p[1] + 7) + 'Z"/>'; }
    return out;
  }
  function stepLegend(last, o){
    o = o || {};
    var items = [];
    // Second pass (2026-11-10): the steps are one legend item (a row of shades), and the place sizes another.
    var sw = ''; for(var s = 1; s <= last; s++) sw += '<span class="dl-sw dl-s' + s + '" aria-hidden="true"></span>';
    items.push('<li class="dl-steps">' + sw + (last > 1 ? 'Reached (darker is earlier)' : 'The hearth') + '</li>');
    items.push('<li><span class="dl-sw dl-off" aria-hidden="true"></span>Not yet</li>');
    if(o.changed) items.push('<li><span class="dl-sw dl-diam" aria-hidden="true"></span>Took the idea, changed it</li>');
    if(o.arrows) items.push('<li><span class="dl-sw dl-ln" aria-hidden="true"></span>People moving</li>');
    return '<ul class="dl-legend" aria-label="Legend">' + items.join('') + '<li class="dl-sizes"><span class="dl-sz r1" aria-hidden="true"></span><span class="dl-sz r2" aria-hidden="true"></span><span class="dl-sz r3" aria-hidden="true"></span><span class="dl-sz r4" aria-hidden="true"></span>Bigger dot, bigger place</li></ul>';
  }

  /* A spread on the map, shown up to step `upto`. */
  function spreadSvg(W, H, sp, upto, o){
    o = o || {};
    var F = fit(W, H, o.pad), out = [country(F)];
    var moving = o.moving || 0; // 0..1 along each relocation arrow while it animates
    sp.arrows.forEach(function(a, i){
      if(upto >= 2 || moving) out.push(arrow(F, [D.BY[a[0]].x, D.BY[a[0]].y], [D.BY[a[1]].x, D.BY[a[1]].y], { w: 2.6, bend: i % 2 ? -26 : 26, frac: upto >= 2 ? 1 : moving, cls: 'is-move' }));
    });
    D.PLACES.slice().sort(function(a, b){ return b.rank - a.rank; }).forEach(function(pl){
      var s = sp.steps[pl.id], on = s && s <= upto;
      out.push(dot(F, pl, on ? 'dl-on dl-s' + s : 'dl-off', on && sp.changed[pl.id]));
    });
    var hp = D.BY[sp.hearth], hpt = F.P(hp.x, hp.y);
    // Explore marks the hearth; a drill never does (finding it is a step).
    if(o.labelHearth) out.push('<circle class="dl-hearth" cx="' + hpt[0] + '" cy="' + hpt[1] + '" r="' + n1(RADIUS[hp.rank] + 6) + '"/>', tag(hpt, 'Hearth', 'is-hearth', hp.y < 70 ? 'below' : 'above'));
    if(o.letters) Object.keys(o.letters).forEach(function(L){ out.push(letter(F, o.letters[L], L)); });
    return out.join('');
  }

  /* -------------------------------------------------- places (Test yourself figures) */
  var C = D.CENTER;
  function at(id){ var p = D.BY[id]; return [p.x, p.y]; }

  /* ============================================================ EXPLORE (tools v2)
     docs/tools-v2-aphug-diffusion-lab-brief.md; kit assets/course/tool-kit2.js. Two tabs, one idea each:
       Diffusion: Country A (invented) with its 36 places sized by population; a trait starts at a hearth. Tap one of
         the four carriers drawn beside the map (movers with a truck: relocation; neighbors over a fence: contagious;
         a plane between big cities: hierarchical; a changed recipe card: stimulus) and drag the time bar (or press
         Play): places light up in that pattern, a wave for contagious, hops down the sizes for hierarchical, a far
         city while the places between stay dark for relocation, changed (diamond) versions for stimulus.
       Migration: one family's road from a dry farming village in the Western Uplands to a port city on the South
         Coast. Drag the family: the push factors at home, an obstacle (a mountain pass) on the way, the pull factors
         at the city. Tap the town on the road to give it new jobs (an intervening opportunity: they stay there);
         Step migration makes them live in the town first; Chain migration puts relatives in the city already.
     Every word on the picture and in the cause line is read from what is drawn at that moment. */
  var KIND_IDS = ['relocation', 'contagious', 'hierarchical', 'stimulus'];
  var CARRIER = { relocation: 'Movers', contagious: 'Neighbors', hierarchical: 'Big cities first', stimulus: 'Changed recipe' };
  // the family's road (Country A's pixels): home village, the town, the mountain pass, a town by the coast, the port city
  var ROUTE = [[74, 236], [140, 246], [205, 238], [248, 252], [290, 262], [330, 296], [385, 318], [430, 310], [478, 292]];
  var TOWN_AT = 2, PASS_AT = 4;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  T.mount('diffusion-lab', function(app, data){
    T.kit2(app, { slug: 'diffusion-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var st = { tab: 'spread', kind: 'contagious', t: 1, u: 0, opp: false, step: false, chain: false, mode: 'explore', take: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'spread' || q0 === 'move') st.tab = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, shownU = st.u, EL = {};
    var stage = document.createElement('div'); stage.className = 'dlx';
    var tabs = K.tabs({ label: 'Diffusion lab', value: st.tab, big: true, items: [{ value: 'spread', label: 'Diffusion' }, { value: 'move', label: 'Migration' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { spread: 'Who carries a trait decides where it spreads', move: 'Push, pull and what lies on the way decide where people go' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'dlx-scene';
    sceneBox.innerHTML = '<svg class="dlx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diffusion lab picture" data-ls-text="keep"><defs><clipPath id="dlx-clip"></clipPath></defs><g class="dlx-bg"></g><g class="dlx-mid"></g><g class="dlx-top"></g></svg><div class="dlx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), clipP = svg.querySelector('#dlx-clip'), gBg = svg.querySelector('.dlx-bg'), gMid = svg.querySelector('.dlx-mid'), gTop = svg.querySelector('.dlx-top'), fade = sceneBox.querySelector('.dlx-fade');
    var layer = K.layer(sceneBox);
    var carriersEl = document.createElement('div'); carriersEl.className = 'dlx-carriers'; carriersEl.setAttribute('role', 'group'); carriersEl.setAttribute('aria-label', 'Who carries the trait');
    KIND_IDS.forEach(function(k){ var b = document.createElement('button'); b.type = 'button'; b.className = 'dlx-car'; b.setAttribute('data-k', k); b.setAttribute('aria-label', D.KINDS[k].name + ': ' + CARRIER[k]); carriersEl.appendChild(b); });
    layer.el.appendChild(carriersEl);
    var togEl = document.createElement('div'); togEl.className = 'dlx-togs'; togEl.setAttribute('role', 'group'); togEl.setAttribute('aria-label', 'Kinds of moves');
    togEl.innerHTML = '<button type="button" data-t="step" aria-pressed="false">Step migration</button><button type="button" data-t="chain" aria-pressed="false">Chain migration</button>';
    layer.el.appendChild(togEl);
    var lines = document.createElement('div'); lines.className = 'dlx-lines';
    var prog = K.progress({ label: 'Time: the steps of the spread', min: 1, max: 4, step: 0.01, value: st.t, big: true,
      valuetext: function(v){ return 'Step ' + Math.floor(v + 1e-6) + ' of 4'; },
      onStart: function(){ player.stop(); hideCue(true); }, onInput: function(v){ tourDid('time'); st.t = v; st.take = false; paint(); } });
    var player = K.player({ min: 1, max: 4, speed: 0.9, labels: { play: 'Play', again: 'Play again' },
      get: function(){ return st.t; }, set: function(v){ st.t = Math.round(v * 100) / 100; prog.value(st.t); st.take = false; paint(); },
      before: function(){ hideCue(true); tourDid('time'); if(st.t >= 3.99){ st.t = 1; prog.value(1); } return true; },
      onEnd: function(){ st.take = true; paint(); } });
    player.el.classList.add('is-sm');
    /* Keyboard (review 2026-12-23, should fix 8): an arrow press moves a quarter step (the input's own step is 0.01 for
       smooth dragging, which took 300 presses); PageUp and PageDown move a whole step. Home, End and Play stay as they are. */
    prog.input.addEventListener('keydown', function(e){
      var d = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 1, PageDown: -1 }[e.key];
      if(!d) return;
      e.preventDefault(); player.stop();
      var v = Math.abs(d) === 1 ? (d > 0 ? Math.floor(st.t + 1e-6) + 1 : Math.ceil(st.t - 1e-6) - 1) : Math.round((st.t + d) * 4) / 4;
      v = Math.max(1, Math.min(4, v)); prog.value(v); tourDid('time'); st.t = v; st.take = false; paint();
    });
    var timeRow = document.createElement('div'); timeRow.className = 'dlx-time'; timeRow.appendChild(player.el); timeRow.appendChild(prog.el);
    var cause = K.cause({ label: 'What happens' });
    lines.appendChild(timeRow); lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec dlx-ref';
    var NS = 'http://www.w3.org/2000/svg';
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function T_(x, y, t, cls, anchor, size){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, fs, cls, boxes){ var w = tw(t, fs, 900) + 14, h = fs + 10, x0 = clamp(x - w / 2, 4, G.W - w - 4), y0 = clamp(y - h / 2, 4, G.H - h - 4); var b = [x0, y0, x0 + w, y0 + h]; if(boxes) boxes.push(b); return '<g class="dlx-pill ' + (cls || '') + '"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(h / 2) + '"/>' + T_(x0 + w / 2, y0 + h / 2 + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function free(b, boxes){ return boxes.every(function(o){ return b[2] + 4 <= o[0] || o[2] + 4 <= b[0] || b[3] + 4 <= o[1] || o[3] + 4 <= b[1]; }); }

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 150 : 120; if(phone) return clamp(window.innerHeight - lh - 30, 480, 620); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 420, 720); }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone), wide = W >= 820;
      g.f = g.phone ? { lab: 12, small: 11.5, pill: 12 } : { lab: 13.5, small: 12.5, pill: 13 };
      if(st.tab === 'spread'){
        // the map, with the four carriers in a column at its right (wide) or a row under it
        if(wide){ g.map = { x: 12, y: 12, w: W - 24 - 190, h: H - 24 }; g.cars = { x: W - 196, y: 20, w: 182, h: (H - 40) / 4, col: true }; }
        else { var mh = Math.min((W - 20) * 350 / 510, H - 120); g.map = { x: 10, y: 10, w: W - 20, h: mh }; g.cars = { x: 10, y: mh + 18, w: (W - 20) / 4, h: g.phone ? 84 : 96, col: false }; H = g.cars.y + g.cars.h + 10; }
      } else {
        var top = g.phone ? 56 : 52;
        g.map = { x: 10, y: top, w: W - 20, h: Math.min(H - top - 12, (W - 20) * 370 / 520) };
        H = g.map.y + g.map.h + 12;
      }
      g.H = H;
      var mp = g.map, k = Math.min(mp.w / 520, mp.h / 360);
      g.k = k; g.ox = mp.x + (mp.w - 520 * k) / 2 - 44 * k; g.oy = mp.y + (mp.h - 360 * k) / 2 - 16 * k;
      g.P = function(x, y){ return [g.ox + x * k, g.oy + y * k]; };
      return g;
    }

    /* ---------------------------------------------------- controls */
    // the family on the road: u from 0 (home) to 1 (the port city), along the route's length
    var RL = null;
    function routeLen(){ if(RL) return RL; var acc = [0]; for(var i = 1; i < ROUTE.length; i++) acc.push(acc[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1])); return (RL = acc); }
    function uAt(i){ var a = routeLen(); return a[i] / a[a.length - 1]; }
    function ptAt(u){ var a = routeLen(), L = a[a.length - 1] * clamp(u, 0, 1); for(var i = 1; i < a.length; i++) if(L <= a[i] + 1e-9){ var f = (L - a[i - 1]) / (a[i] - a[i - 1] || 1); return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * f, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * f]; } return ROUTE[ROUTE.length - 1]; }
    function maxU(){ return st.opp ? uAt(TOWN_AT) : 1; }
    var fam = K.handle(layer, { key: 'aphug-dl-family', label: 'The family: drag them along the road from their village to the city', value: st.u, min: 0, max: 1, step: 0.005,
      at: function(v){ if(!G) return [0, 0]; var p = ptAt(v); return G.P(p[0], p[1]); },
      pick: function(x, y){ if(!G) return null; var best = 0, bd = Infinity; for(var v = 0; v <= 1.0001; v += 0.005){ var p = ptAt(v), q = G.P(p[0], p[1]), d = Math.hypot(q[0] - x, q[1] - y); if(d < bd){ bd = d; best = v; } } return clamp(Math.round(best * 200) / 200, 0, maxU()); },
      dir: function(v){ var a = ptAt(Math.max(0, v - 0.01)), b = ptAt(Math.min(1, v + 0.01)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      valuetext: function(v){ return placeWord(v); },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; }, chip: false,
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('family'); v = Math.min(v, maxU()); if(v !== fam.value()) fam.value(v); st.u = v; st.take = false; ease(); },
      onEnd: function(){ if(st.u >= maxU() - 0.001){ st.take = true; paint(); } } });
    var oppTap = K.tap(layer, { label: 'The town on the road: give it new jobs (an intervening opportunity), or take them away', box: [0, 0, 10, 10], pressed: st.opp, chip: false,
      onClick: function(){ hideCue(true); tourDid('opp'); st.opp = !st.opp; oppTap.pressed(st.opp); if(st.opp && st.u > maxU()){ st.u = maxU(); fam.value(st.u); } st.take = false; xfade(); ease(); } });
    carriersEl.addEventListener('click', function(e){ var b = e.target.closest('.dlx-car'); if(!b) return; hideCue(true); tourDid('carrier'); player.stop(); st.kind = b.getAttribute('data-k'); st.t = 1; prog.value(1); st.take = false; xfade(); drawnK = ''; paint(); });
    togEl.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('togs'); var k = b.getAttribute('data-t'); st[k] = !st[k]; b.setAttribute('aria-pressed', String(st[k])); st.take = false; xfade(); paint(); });
    // beside the carriers' column on wide screens, above the row of carriers on narrow ones
    var cueS = K.cue(layer, { key: 'aphug-dl-carrier', text: 'Tap a carrier', side: 'left', at: function(){ if(!G || !G.cars) return [0, 0]; var c = G.cars; return [c.x - 6, c.y + c.h * 0.5]; } });
    var cueSU = K.cue(layer, { key: 'aphug-dl-carrier', text: 'Tap a carrier', side: 'up', at: function(){ if(!G || !G.cars) return [0, 0]; var c = G.cars; return [c.x + c.w * 1.9, c.y - 4]; } });
    var cueM = K.cue(layer, { key: 'aphug-dl-carrier', text: 'Drag the family', side: 'right', at: function(){ if(!G) return [0, 0]; var p = ptAt(st.u), q = G.P(p[0], p[1]); return [q[0] + 26, q[1]]; } });
    var CUES = [cueS, cueSU, cueM];
    var cue = { active: function(){ return CUES.some(function(c){ return c.active(); }); }, place: function(){ CUES.forEach(function(c){ if(c.active()) c.place(); }); },
      show: function(){ return (st.tab === 'move' ? cueM : G && G.cars && !G.cars.col ? cueSU : cueS).show(); }, hide: function(u){ CUES.forEach(function(c){ if(c.active()) c.hide(u); }); } };
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    function setTab(v){
      player.stop(); cancelAnimationFrame(raf); raf = 0; shownU = st.u; var had = cue.active(); hideCue(false);
      st.tab = v; st.take = false; head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cue.show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function ease(){
      if(K.reduced() || st.tab !== 'move'){ shownU = st.u; paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){ if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var d = st.u - shownU, sp = Math.max(0.5 * dt, Math.abs(d) * 12 * dt); shownU = Math.abs(d) <= sp ? st.u : shownU + Math.sign(d) * sp; paint(); if(shownU !== st.u) raf = requestAnimationFrame(stp); else { raf = 0; paint(); } }
      raf = requestAnimationFrame(stp);
    }

    /* ---------------------------------------------------- the map (both tabs) */
    function countryG(){
      var g = G, o = '';
      if(BASE && BASE.scenery){
        var SC = BASE.scenery, land = BASE.features.map(function(f){ return '<path d="' + f.d + '"/>'; }).join('');
        clipP.innerHTML = '<g transform="translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + g.k.toFixed(5) + ')">' + land + '</g>';
        o = '<g transform="translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + g.k.toFixed(5) + ')"><path class="dlx-sea" d="' + SC.sea + '"/>' + (SC.borders || []).map(function(d){ return '<path class="dlx-nbr" d="' + d + '"/>'; }).join('') +
          '<g class="dlx-prov">' + land + '</g>' + (SC.rivers || []).map(function(d){ return '<path class="dlx-river" d="' + d + '"/>'; }).join('') + (SC.lake ? '<path class="dlx-lake" d="' + SC.lake + '"/>' : '') +
          (SC.hills || []).map(function(p){ return '<path class="dlx-hill" d="M' + (p[0] - 10) + ' ' + (p[1] + 5) + 'L' + p[0] + ' ' + (p[1] - 7) + 'L' + (p[0] + 10) + ' ' + (p[1] + 5) + '"/>'; }).join('') + '</g>';
      } else o = Object.keys(D.POLY).map(function(id){ return '<path class="dlx-prov1" d="M' + D.POLY[id].map(function(q){ var p = g.P(q[0], q[1]); return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'Z"/>'; }).join('');
      return o;
    }
    // roads: each place to its nearest larger place (the network the trait and the people travel on)
    var PARENT = null;
    function parents(){
      if(PARENT) return PARENT; PARENT = {};
      D.PLACES.forEach(function(p){ if(p.rank === 1) return; var best = null, bd = Infinity; D.PLACES.forEach(function(q){ if(q.rank < p.rank){ var d = Math.hypot(p.x - q.x, p.y - q.y); if(d < bd){ bd = d; best = q.id; } } }); PARENT[p.id] = best; });
      return PARENT;
    }
    function placeR(p){ return ({ 1: 8, 2: 6.5, 3: 5, 4: 3.6 })[p.rank] * clamp(G.k * 1.15, 0.85, 1.3); }

    /* ---------------------------------------------------- Diffusion */
    var drawnK = '';
    var DEMO = { relocation: { hearth: 'v9', dest: ['n2', 'n4'] }, contagious: { hearth: 'v13' }, hierarchical: { hearth: 'cap' }, stimulus: { hearth: 'v5' } };
    function spreadNow(){ var d = DEMO[st.kind]; return D.spread(st.kind, d.hearth, d.dest); }
    function lit(s, t){ return clamp((t - s + 0.7) / 0.7, 0, 1); }
    function drawSpreadStatic(){
      var g = G, f = g.f, o = [];
      gBg.innerHTML = '<rect class="dlx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>' + countryG();
      var par = parents(), roads = [];
      D.PLACES.forEach(function(p){ var q = par[p.id] && D.BY[par[p.id]]; if(q){ var a = g.P(p.x, p.y), b = g.P(q.x, q.y); roads.push('<path class="dlx-road r' + p.rank + '" d="M' + n1(a[0]) + ' ' + n1(a[1]) + 'L' + n1(b[0]) + ' ' + n1(b[1]) + '"/>'); } });
      gBg.insertAdjacentHTML('beforeend', roads.join(''));
      gMid.innerHTML = ''; gTop.innerHTML = ''; EL = {};
      EL.wave = mk('g', 'dlx-wavegrp', { 'clip-path': 'url(#dlx-clip)' }); gMid.appendChild(EL.wave);
      EL.links = mk('g', 'dlx-links'); gMid.appendChild(EL.links);
      EL.places = {};
      D.PLACES.slice().sort(function(a, b){ return b.rank - a.rank; }).forEach(function(p){
        var c = g.P(p.x, p.y), r = placeR(p), e = mk('g', 'dlx-pl r' + p.rank);
        e.innerHTML = '<circle class="dlx-off" cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="' + n1(r) + '"/>' +
          '<circle class="dlx-on" cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="' + n1(r) + '"/>' +
          '<path class="dlx-chg" d="M' + n1(c[0]) + ' ' + n1(c[1] - r * 1.4) + 'L' + n1(c[0] + r * 1.4) + ' ' + n1(c[1]) + 'L' + n1(c[0]) + ' ' + n1(c[1] + r * 1.4) + 'L' + n1(c[0] - r * 1.4) + ' ' + n1(c[1]) + 'Z"/>';
        gMid.appendChild(e); EL.places[p.id] = e;
      });
      EL.mover = mk('g', 'dlx-mover'); gMid.appendChild(EL.mover);
      EL.labs = mk('g'); gTop.appendChild(EL.labs);
      // the four carriers
      var C0 = g.cars, cards = [];
      KIND_IDS.forEach(function(k, i){
        var x = C0.col ? C0.x : C0.x + C0.w * i, y = C0.col ? C0.y + C0.h * i : C0.y, w = C0.col ? C0.w : C0.w - 6, h = C0.h - 8;
        cards.push('<g class="dlx-card is-' + k + '" data-k="' + k + '"><rect class="dlx-cardbg" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="12"/>' + carrierArt(k, x + w / 2, y + h * 0.42, Math.min(w * 0.42, h * 0.36)) +
          T_(x + w / 2, y + h - 10, D.KINDS[k].short, 'dlx-cardl', 'middle', f.small) + '</g>');
        var bt = carriersEl.children[i], kk = layer.scale(); bt.style.left = n1(x * kk) + 'px'; bt.style.top = n1(y * kk) + 'px'; bt.style.width = n1(w * kk) + 'px'; bt.style.height = n1(h * kk) + 'px';
      });
      EL.cards = mk('g'); EL.cards.innerHTML = cards.join(''); gBg.appendChild(EL.cards);
    }
    // the carriers, drawn: movers with a truck, two neighbors over a fence, a plane, a recipe card with a change
    function carrierArt(k, cx, cy, s){
      var o = '<g class="dlx-art">';
      if(k === 'relocation') o += '<rect class="a-truck" x="' + n1(cx - s) + '" y="' + n1(cy - s * 0.45) + '" width="' + n1(s * 1.25) + '" height="' + n1(s * 0.75) + '" rx="3"/><path class="a-cab" d="M' + n1(cx + s * 0.3) + ' ' + n1(cy + s * 0.3) + 'V' + n1(cy - s * 0.2) + 'H' + n1(cx + s * 0.75) + 'L' + n1(cx + s) + ' ' + n1(cy + s * 0.05) + 'V' + n1(cy + s * 0.3) + 'Z"/><circle class="a-wheel" cx="' + n1(cx - s * 0.6) + '" cy="' + n1(cy + s * 0.36) + '" r="' + n1(s * 0.16) + '"/><circle class="a-wheel" cx="' + n1(cx + s * 0.6) + '" cy="' + n1(cy + s * 0.36) + '" r="' + n1(s * 0.16) + '"/><rect class="a-box" x="' + n1(cx - s * 0.8) + '" y="' + n1(cy - s * 0.75) + '" width="' + n1(s * 0.4) + '" height="' + n1(s * 0.3) + '"/><rect class="a-box" x="' + n1(cx - s * 0.32) + '" y="' + n1(cy - s * 0.7) + '" width="' + n1(s * 0.34) + '" height="' + n1(s * 0.25) + '"/>';
      else if(k === 'contagious') o += person(cx - s * 0.6, cy, s * 0.5, 'a-p1') + person(cx + s * 0.6, cy, s * 0.5, 'a-p2') + '<path class="a-fence" d="M' + n1(cx - s * 0.25) + ' ' + n1(cy + s * 0.45) + 'V' + n1(cy - s * 0.05) + 'M' + n1(cx) + ' ' + n1(cy + s * 0.45) + 'V' + n1(cy - s * 0.12) + 'M' + n1(cx + s * 0.25) + ' ' + n1(cy + s * 0.45) + 'V' + n1(cy - s * 0.05) + 'M' + n1(cx - s * 0.35) + ' ' + n1(cy + s * 0.1) + 'H' + n1(cx + s * 0.35) + 'M' + n1(cx - s * 0.35) + ' ' + n1(cy + s * 0.32) + 'H' + n1(cx + s * 0.35) + '"/><path class="a-talk" d="M' + n1(cx - s * 0.3) + ' ' + n1(cy - s * 0.55) + 'q' + n1(s * 0.3) + ' ' + n1(-s * 0.25) + ' ' + n1(s * 0.6) + ' 0"/>';
      else if(k === 'hierarchical') o += '<path class="a-plane" d="M' + n1(cx - s) + ' ' + n1(cy + s * 0.05) + 'L' + n1(cx + s * 0.75) + ' ' + n1(cy - s * 0.05) + 'Q' + n1(cx + s) + ' ' + n1(cy) + ' ' + n1(cx + s * 0.75) + ' ' + n1(cy + s * 0.12) + 'L' + n1(cx - s) + ' ' + n1(cy + s * 0.2) + 'Z M' + n1(cx - s * 0.05) + ' ' + n1(cy) + 'L' + n1(cx - s * 0.4) + ' ' + n1(cy - s * 0.6) + 'L' + n1(cx - s * 0.15) + ' ' + n1(cy - s * 0.6) + 'L' + n1(cx + s * 0.3) + ' ' + n1(cy) + 'Z M' + n1(cx - s * 0.05) + ' ' + n1(cy + s * 0.15) + 'L' + n1(cx - s * 0.4) + ' ' + n1(cy + s * 0.7) + 'L' + n1(cx - s * 0.15) + ' ' + n1(cy + s * 0.7) + 'L' + n1(cx + s * 0.3) + ' ' + n1(cy + s * 0.15) + 'Z"/><path class="a-hop" d="M' + n1(cx - s * 1.05) + ' ' + n1(cy + s * 0.75) + 'Q' + n1(cx) + ' ' + n1(cy - s * 1.1) + ' ' + n1(cx + s * 1.05) + ' ' + n1(cy + s * 0.75) + '"/>';
      else o += '<rect class="a-card" x="' + n1(cx - s * 0.75) + '" y="' + n1(cy - s * 0.6) + '" width="' + n1(s * 1.5) + '" height="' + n1(s * 1.15) + '" rx="3"/><path class="a-lines" d="M' + n1(cx - s * 0.55) + ' ' + n1(cy - s * 0.3) + 'H' + n1(cx + s * 0.45) + 'M' + n1(cx - s * 0.55) + ' ' + n1(cy - s * 0.05) + 'H' + n1(cx + s * 0.2) + 'M' + n1(cx - s * 0.55) + ' ' + n1(cy + s * 0.2) + 'H' + n1(cx + s * 0.35) + '"/><path class="a-cross" d="M' + n1(cx - s * 0.6) + ' ' + n1(cy - s * 0.12) + 'L' + n1(cx + s * 0.3) + ' ' + n1(cy + s * 0.02) + '"/><path class="a-pen" d="M' + n1(cx + s * 0.45) + ' ' + n1(cy + s * 0.55) + 'L' + n1(cx + s * 0.95) + ' ' + n1(cy - s * 0.25) + '"/>';
      return o + '</g>';
    }
    function person(x, y, s, cls){ return '<circle class="' + cls + '" cx="' + n1(x) + '" cy="' + n1(y - s * 0.55) + '" r="' + n1(s * 0.3) + '"/><path class="' + cls + '" d="M' + n1(x - s * 0.45) + ' ' + n1(y + s * 0.9) + 'Q' + n1(x - s * 0.45) + ' ' + n1(y - s * 0.15) + ' ' + n1(x) + ' ' + n1(y - s * 0.15) + 'Q' + n1(x + s * 0.45) + ' ' + n1(y - s * 0.15) + ' ' + n1(x + s * 0.45) + ' ' + n1(y + s * 0.9) + 'Z"/>'; }
    function paintSpread(){
      var g = G, f = g.f, sp = spreadNow(), t = st.t, kind = st.kind, par = parents();
      if(drawnK !== kind){ drawnK = kind; [].forEach.call(EL.cards.children, function(c){ c.classList.toggle('is-sel', c.getAttribute('data-k') === kind); }); [].forEach.call(carriersEl.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === kind)); }); }
      var n = 0, H0 = D.BY[sp.hearth];
      D.PLACES.forEach(function(p){ var s = sp.steps[p.id], e = EL.places[p.id], a = s ? lit(s, t) : 0, ch = !!sp.changed[p.id];
        var key = (Math.round(a * 50) / 50) + '|' + ch + '|' + (s || 0);
        if(e._k !== key){ e._k = key; e.querySelector('.dlx-on').style.opacity = ch ? 0 : a.toFixed(2); e.querySelector('.dlx-chg').style.opacity = ch ? a.toFixed(2) : 0; e.classList.toggle('is-lit', a >= 0.5); e.setAttribute('data-s', s && a >= 0.5 ? String(s) : ''); }
        if(a >= 0.5) n++; });
      // how it travels: a wave (contagious, stimulus), hops down the sizes (hierarchical), movers on a long arrow (relocation)
      var hc = g.P(H0.x, H0.y), wave = '', links = [], mover = '';
      if(kind === 'contagious' || kind === 'stimulus'){ var R = Math.max(0, (t - 1)) * 100 * g.k; wave = '<circle class="dlx-wave' + (kind === 'stimulus' ? ' is-stim' : '') + '" cx="' + n1(hc[0]) + '" cy="' + n1(hc[1]) + '" r="' + n1(Math.max(1, R)) + '"/>'; }
      if(kind === 'hierarchical'){ D.PLACES.forEach(function(p){ var s = sp.steps[p.id]; if(!s || s === 1) return; var a = lit(s, t); if(a <= 0) return; var from = p.rank === 2 ? H0 : D.BY[par[p.id]] || H0, A0 = g.P(from.x, from.y), B0 = g.P(p.x, p.y), ex = A0[0] + (B0[0] - A0[0]) * a, ey = A0[1] + (B0[1] - A0[1]) * a; links.push('<path class="dlx-hopl r' + p.rank + '" d="M' + n1(A0[0]) + ' ' + n1(A0[1]) + 'L' + n1(ex) + ' ' + n1(ey) + '"/>'); }); }
      if(kind === 'relocation'){ var mf = clamp(t - 1, 0, 1); sp.arrows.forEach(function(ar, i){ var A1 = g.P(D.BY[ar[0]].x, D.BY[ar[0]].y), B1 = g.P(D.BY[ar[1]].x, D.BY[ar[1]].y), bend = i % 2 ? -40 : 40, mx = (A1[0] + B1[0]) / 2, my = (A1[1] + B1[1]) / 2, dx = B1[0] - A1[0], dy = B1[1] - A1[1], L = Math.hypot(dx, dy) || 1, cx = mx - dy / L * bend, cy = my + dx / L * bend;
          var q = function(tt){ return [(1 - tt) * (1 - tt) * A1[0] + 2 * (1 - tt) * tt * cx + tt * tt * B1[0], (1 - tt) * (1 - tt) * A1[1] + 2 * (1 - tt) * tt * cy + tt * tt * B1[1]]; }, pts = []; for(var j = 0; j <= 20; j++) pts.push(q(mf * j / 20));
          links.push('<path class="dlx-movel" d="M' + pts.map(function(p0){ return n1(p0[0]) + ' ' + n1(p0[1]); }).join(' L') + '"/>');
          if(mf > 0 && mf < 1){ var tp = q(mf); mover += '<g class="dlx-truck" transform="translate(' + n1(tp[0]) + ' ' + n1(tp[1]) + ')"><rect x="-9" y="-7" width="12" height="9" rx="1.5"/><path d="M3 2V-4H7L9 -1V2Z"/><circle cx="-5" cy="3" r="2.2"/><circle cx="5" cy="3" r="2.2"/></g>'; } }); }
      EL.wave.innerHTML = wave; EL.links.innerHTML = links.join(''); EL.mover.innerHTML = mover;
      // labels: the hearth, and (relocation) the far cities the movers reached
      var boxes = [], lb = [];
      lb.push(pill(hc[0], hc[1] + (H0.y > 300 ? -22 : 24), 'Hearth', f.pill, 'is-hearth', boxes));
      if(kind === 'relocation' && t >= 2) sp.arrows.forEach(function(ar){ var b = D.BY[ar[1]], c = g.P(b.x, b.y), bb = [c[0] - 40, c[1] + 14, c[0] + 40, c[1] + 38]; if(free(bb, boxes)) lb.push(pill(c[0], c[1] + 26, 'Movers settle', f.pill, 'is-move', boxes)); });
      EL.labs.innerHTML = lb.join('');
      G.drawn = { n: n, t: t, kind: kind };
      var k = Math.floor(t + 1e-6), parts;
      var what = { relocation: ['the hearth: one village', 'movers carry it far away', 'the places between skip it', 'the places between skip it'],
        contagious: ['the hearth', 'the nearest places first', 'then their neighbors', 'still spreading outward'],
        hierarchical: ['it starts in the capital', 'every big city next', 'then the towns', 'villages last, even nearby ones'],
        stimulus: ['the hearth', 'neighbors change the idea', 'each place makes its own version', 'the idea spread, changed'] }[kind][Math.min(3, k - 1)];
      if(g.phone) what = { 'villages last, even nearby ones': 'villages last', 'each place makes its own version': 'own versions', 'neighbors change the idea': 'changed by neighbors', 'the places between skip it': 'places between skipped', 'movers carry it far away': 'movers carry it far' }[what] || what;
      if(kind === 'relocation' && t < 2 && t > 1.05) what = 'movers on the road';
      parts = [{ t: D.KINDS[kind].short, role: kind }, { t: 'Step ' + k + ': ' + what, role: 'step' }, { t: n + ' of ' + D.PLACES.length + ' places', role: 'count' }];
      if(st.take) cause.take({ relocation: 'Relocation: people carried it to far cities; the places in between never got it.', contagious: 'Contagious creeps from neighbor to neighbor, whatever the size of the place.', hierarchical: 'Hierarchical jumps between the biggest places first, then down the sizes.', stimulus: 'Stimulus: the idea spread outward, but each place changed it to fit.' }[kind]);
      else cause.set(parts);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Map of Country A, an invented country: ' + D.KINDS[kind].name.toLowerCase() + ' at step ' + k + ', ' + n + ' of ' + D.PLACES.length + ' places have the trait.');
      prog.name('Step ' + k + ' of 4');
    }

    /* ---------------------------------------------------- Migration */
    function placeWord(u){ var o = st.opp && u >= uAt(TOWN_AT) - 0.003, town = Math.abs(u - uAt(TOWN_AT)) < 0.03, pass = Math.abs(u - uAt(PASS_AT)) < 0.05;
      return u <= 0.02 ? 'at home in the village' : u >= 0.995 ? 'in the port city' : o ? 'staying in the town for its new jobs' : town ? 'in the town on the road' : pass ? 'crossing the mountain pass' : 'on the road'; }
    function drawMoveStatic(){
      var g = G, f = g.f;
      gBg.innerHTML = '<rect class="dlx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>' + countryG();
      gMid.innerHTML = ''; gTop.innerHTML = ''; EL = {};
      // places, quiet
      var pl = []; D.PLACES.forEach(function(p){ var c = g.P(p.x, p.y); pl.push('<circle class="dlx-q r' + p.rank + '" cx="' + n1(c[0]) + '" cy="' + n1(c[1]) + '" r="' + n1(placeR(p) * 0.8) + '"/>'); });
      gBg.insertAdjacentHTML('beforeend', pl.join(''));
      // the road
      EL.road = mk('path', 'dlx-route'); gMid.appendChild(EL.road);
      EL.roadDone = mk('path', 'dlx-routed'); gMid.appendChild(EL.roadDone);
      // the mountain pass
      var mp = g.P(ROUTE[PASS_AT][0], ROUTE[PASS_AT][1]), m = [];
      for(var i = -3; i <= 3; i++){ var x = mp[0] + i * 12 * g.k * 1.4, y = mp[1] + Math.abs(i) * 4 - 4, s = (16 - Math.abs(i) * 2) * clamp(g.k, 0.7, 1.4); m.push('<path class="dlx-mtn" d="M' + n1(x - s * 0.8) + ' ' + n1(y + s * 0.5) + 'L' + n1(x) + ' ' + n1(y - s * 0.6) + 'L' + n1(x + s * 0.8) + ' ' + n1(y + s * 0.5) + 'Z"/><path class="dlx-snow" d="M' + n1(x - s * 0.25) + ' ' + n1(y - s * 0.25) + 'L' + n1(x) + ' ' + n1(y - s * 0.6) + 'L' + n1(x + s * 0.25) + ' ' + n1(y - s * 0.25) + 'Z"/>'); }
      gMid.insertAdjacentHTML('beforeend', m.join(''));
      // home: a dry field and a closed shop; the town; the port city with a factory, a university and the harbor
      var hm = g.P(ROUTE[0][0], ROUTE[0][1]), tn = g.P(ROUTE[TOWN_AT][0], ROUTE[TOWN_AT][1]), ct = g.P(ROUTE[ROUTE.length - 1][0], ROUTE[ROUTE.length - 1][1]), z = clamp(g.k * 1.1, 0.75, 1.5);
      var a = [];
      a.push('<g class="dlx-home"><rect class="dlx-field" x="' + n1(hm[0] - 18 * z) + '" y="' + n1(hm[1] + 8 * z) + '" width="' + n1(34 * z) + '" height="' + n1(14 * z) + '" rx="2"/><path class="dlx-crack" d="M' + n1(hm[0] - 14 * z) + ' ' + n1(hm[1] + 14 * z) + 'l6 4 5 -5 6 6 6 -4"/><path class="dlx-hut" d="M' + n1(hm[0] - 9 * z) + ' ' + n1(hm[1] + 2 * z) + 'l9 -10 9 10Z"/></g>');
      EL.town = mk('g', 'dlx-town'); gMid.appendChild(EL.town);
      a.push('<g class="dlx-city"><rect class="dlx-fac" x="' + n1(ct[0] - 26 * z) + '" y="' + n1(ct[1] - 16 * z) + '" width="' + n1(20 * z) + '" height="' + n1(14 * z) + '"/><rect class="dlx-fac" x="' + n1(ct[0] - 12 * z) + '" y="' + n1(ct[1] - 26 * z) + '" width="' + n1(4 * z) + '" height="' + n1(12 * z) + '"/><path class="dlx-uni" d="M' + n1(ct[0] + 2 * z) + ' ' + n1(ct[1] - 4 * z) + 'h' + n1(22 * z) + 'v-' + n1(10 * z) + 'l-' + n1(11 * z) + ' -' + n1(7 * z) + 'l-' + n1(11 * z) + ' ' + n1(7 * z) + 'z"/><circle class="dlx-cityc" cx="' + n1(ct[0]) + '" cy="' + n1(ct[1]) + '" r="' + n1(7 * z) + '"/></g>');
      gMid.insertAdjacentHTML('beforeend', a.join(''));
      EL.kin = mk('g', 'dlx-kin'); gMid.appendChild(EL.kin);
      EL.stay = mk('g', 'dlx-stay'); gMid.appendChild(EL.stay);
      EL.fam = mk('g', 'dlx-fam'); gMid.appendChild(EL.fam);
      EL.tags = mk('g'); gTop.appendChild(EL.tags);
      EL.tn = tn; EL.ct = ct; EL.hm = hm; EL.mp = mp; EL.z = z;
      oppTap.place([tn[0] - 20 * z, tn[1] - 52 * z, 40 * z, 30 * z]);
      var kk = layer.scale(); togEl.style.left = n1(12 * kk) + 'px'; togEl.style.top = n1(10 * kk) + 'px';
    }
    function paintMove(){
      var g = G, f = g.f, u = shownU, z = EL.z, tn = EL.tn, ct = EL.ct, hm = EL.hm, mp = EL.mp;
      var full = [], done = [], mx = maxU();
      for(var v = 0; v <= 1.0001; v += 0.01){ var p = ptAt(v), q = g.P(p[0], p[1]); full.push(n1(q[0]) + ' ' + n1(q[1])); if(v <= u + 1e-6) done.push(n1(q[0]) + ' ' + n1(q[1])); }
      EL.road.setAttribute('d', 'M' + full.join(' L')); EL.road.classList.toggle('is-cut', st.opp);
      EL.roadDone.setAttribute('d', done.length > 1 ? 'M' + done.join(' L') : '');
      // the town: new jobs (a factory sign) when the opportunity is on; a home where they lived for step migration
      EL.town.innerHTML = '<rect class="dlx-tb" x="' + n1(tn[0] - 12 * z) + '" y="' + n1(tn[1] - 12 * z) + '" width="' + n1(10 * z) + '" height="' + n1(10 * z) + '"/><rect class="dlx-tb" x="' + n1(tn[0] + 1 * z) + '" y="' + n1(tn[1] - 16 * z) + '" width="' + n1(11 * z) + '" height="' + n1(14 * z) + '"/>' +
        (st.opp ? '<rect class="dlx-jobs" x="' + n1(tn[0] - 14 * z) + '" y="' + n1(tn[1] - 30 * z) + '" width="' + n1(28 * z) + '" height="' + n1(12 * z) + '" rx="3"/><path class="dlx-jobsk" d="M' + n1(tn[0] - 8 * z) + ' ' + n1(tn[1] - 24 * z) + 'h' + n1(16 * z) + '"/>' : '');
      var pastTown = u >= uAt(TOWN_AT) - 0.003;
      EL.stay.innerHTML = st.step && pastTown && !st.opp ? '<path class="dlx-stayh" d="M' + n1(tn[0] - 7 * z) + ' ' + n1(tn[1] + 14 * z) + 'v-7 l7 -6 7 6 v7z"/>' : '';
      // relatives already in the city (chain migration)
      var kin = ''; if(st.chain) for(var i = 0; i < 4; i++) kin += figure1(ct[0] - 16 * z + i * 9 * z, ct[1] + 16 * z, 6 * z, 'dlx-kinp');
      EL.kin.innerHTML = kin;
      var fp = g.P(ptAt(u)[0], ptAt(u)[1]), fz = clamp(g.k * 1.2, 0.85, 1.4);
      EL.fam.innerHTML = figure1(fp[0] - 9 * fz, fp[1] - 26 * fz, 9 * fz, 'dlx-famp') + figure1(fp[0] + 2 * fz, fp[1] - 27 * fz, 9.5 * fz, 'dlx-famp is-b') + figure1(fp[0] + 11 * fz, fp[1] - 23 * fz, 6 * fz, 'dlx-famp is-c') + '<rect class="dlx-bundle" x="' + n1(fp[0] - 20 * fz) + '" y="' + n1(fp[1] - 29 * fz) + '" width="' + n1(7 * fz) + '" height="' + n1(6 * fz) + '" rx="1.5"/>';
      // tags: push at home, pull at the city, the obstacle, the opportunity, step and chain (kept apart)
      var boxes = [], tg = [], fam0 = g.P(ptAt(u)[0], ptAt(u)[1]);
      function put(x, y, t, cls, alts){ var tries = [[x, y]].concat(alts || []); for(var j = 0; j < tries.length; j++){ var w = tw(t, f.pill, 900) + 14, h = f.pill + 10, b = [clamp(tries[j][0] - w / 2, 4, g.W - w - 4), clamp(tries[j][1] - h / 2, 4, g.H - h - 4)]; b = [b[0], b[1], b[0] + w, b[1] + h]; if(free(b, boxes)){ tg.push(pill(tries[j][0], tries[j][1], t, f.pill, cls, boxes)); return true; } } return false; }
      put(mp[0], mp[1] + 32 * z, 'Obstacle: mountain pass', 'is-obst', [[mp[0] + 20, mp[1] + 54 * z], [mp[0], mp[1] - 36 * z], [mp[0] + 30, mp[1] - 58 * z]]);
      put(hm[0], hm[1] + 40 * z, 'Push: drought', 'is-push', [[hm[0], hm[1] - 38 * z], [hm[0], hm[1] + 64 * z], [hm[0] + 20, hm[1] - 60 * z]]);
      put(ct[0], ct[1] - 44 * z, 'Pull: jobs, a university', 'is-pull', [[ct[0] - 40, ct[1] - 48 * z], [ct[0], ct[1] + 44 * z], [ct[0] - 30, ct[1] - 70 * z]]);
      if(st.opp) put(tn[0], tn[1] - 66 * z, 'Opportunity: new jobs', 'is-opp', [[tn[0], tn[1] + 32 * z], [tn[0], tn[1] + 56 * z], [tn[0] + 40, tn[1] - 88 * z], [tn[0] - 20, tn[1] + 78 * z]]);
      else if(st.step && pastTown) put(tn[0], tn[1] + 32 * z, 'Lived here 2 years', 'is-step', [[tn[0], tn[1] - 40 * z]]);
      // the town tap says what it does (review 2026-12-23, should fix 9), until the jobs are on
      if(!st.opp) put(tn[0], tn[1] - 66 * z, 'Tap: new jobs here', 'is-opp is-hint', [[tn[0], tn[1] + 32 * z], [tn[0] + 40, tn[1] - 88 * z]]);
      if(st.chain) put(ct[0], ct[1] + 40 * z, 'Relatives already here', 'is-chain', [[ct[0] - 50, ct[1] + 40 * z], [ct[0] - 60, ct[1] + 64 * z], [ct[0] - 40, ct[1] - 92 * z], [ct[0] - 110, ct[1] + 20 * z], [ct[0] - 80, ct[1] + 86 * z]]);
      EL.tags.innerHTML = tg.join('');
      G.drawn = { u: u, where: placeWord(u), tags: tg.length };
      var w = placeWord(u), parts;
      var atTown = Math.abs(u - uAt(TOWN_AT)) < 0.03, onPass = Math.abs(u - uAt(PASS_AT)) < 0.05;
      if(u <= 0.02) parts = [{ t: 'Push: drought, few jobs', role: 'push' }, { t: 'pull: jobs in the city', role: 'pull' }, { t: 'they decide to move', role: 'q' }];
      else if(st.opp && u >= uAt(TOWN_AT) - 0.003) parts = [{ t: 'Push: drought', role: 'push' }, { t: 'intervening opportunity: jobs in the town', role: 'opp' }, { t: 'they stay', role: 'q' }];
      else if(atTown && st.step) parts = [{ t: 'Step migration', role: 'step' }, { t: 'village → town first', role: 'q' }, { t: 'then on to the city', role: 'pull' }];
      else if(onPass) parts = [{ t: 'Intervening obstacle', role: 'obst' }, { t: 'the mountain pass costs time and money', role: 'q' }];
      else if(u >= 0.995) parts = [{ t: g.phone ? 'Pull: jobs, a university' : 'Pull: factory jobs, a university', role: 'pull' }].concat(st.chain ? [{ t: g.phone ? 'chain: relatives here' : 'chain migration: relatives already here', role: 'chain' }] : []).concat(st.step ? [{ t: g.phone ? 'step: via the town' : 'step migration: via the town', role: 'step' }] : []).concat(st.chain || st.step ? [] : [{ t: 'they arrive', role: 'q' }]);
      else parts = [{ t: 'Push: drought', role: 'push' }, { t: 'on the road', role: 'q' }, { t: 'pull: the city', role: 'pull' }];
      if(st.take) cause.take(st.opp ? 'An intervening opportunity: jobs on the way can stop a move short of where people meant to go.' : 'Push factors at home and pull factors at the city set the move; obstacles on the way slow it or stop it.');
      else cause.set(parts);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Map of Country A, an invented country: a family ' + w + ' on the road from a dry village to a port city' + (st.opp ? '; the town on the road has new jobs' : '') + (st.chain ? '; relatives already live in the city' : '') + '.');
    }
    function figure1(x, y, s, cls){ return '<circle class="' + cls + '" cx="' + n1(x) + '" cy="' + n1(y - s * 0.7) + '" r="' + n1(s * 0.35) + '"/><path class="' + cls + '" d="M' + n1(x - s * 0.45) + ' ' + n1(y + s * 0.5) + 'Q' + n1(x - s * 0.45) + ' ' + n1(y - s * 0.3) + ' ' + n1(x) + ' ' + n1(y - s * 0.3) + 'Q' + n1(x + s * 0.45) + ' ' + n1(y - s * 0.3) + ' ' + n1(x + s * 0.45) + ' ' + n1(y + s * 0.5) + 'Z"/>'; }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      var sp = st.tab === 'spread', key = st.tab + '|' + G.W + 'x' + G.H + '|' + !!BASE;
      carriersEl.hidden = !sp; timeRow.hidden = !sp; fam.hide(sp); oppTap.el.hidden = sp; togEl.hidden = sp;
      if(drawnTab !== key){ drawnTab = key; drawnK = ''; if(sp) drawSpreadStatic(); else drawMoveStatic(); }
      if(sp) paintSpread(); else { paintMove(); fam.place(); }
      if(cue.active()) cue.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0; G = geo(W);
      sceneBox.style.height = G.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = ''; paint();
      if(cue.active()) cue.place(); if(tour && tour.active()) tour.place();
    }
    ONBASE.push(function(){ if(G){ drawnTab = ''; paint(); } });

    /* ---------------------------------------------------- Show me how */
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'spread' ? [
        { id: 'carrier', text: 'Tap a carrier: movers with a truck, neighbors talking, a plane between big cities, or a changed recipe.', target: function(){ return carriersEl.children[0]; } },
        { id: 'time', text: 'Drag the time bar, or press Play, to watch places take up the trait step by step.', target: function(){ return prog.el; } }]
        : [{ id: 'family', text: 'Drag the family along the road: push factors at home, an obstacle on the way, pull factors at the city.', target: function(){ return fam.knob || fam.el; } },
           { id: 'opp', text: 'Tap the town on the road to give it new jobs: an intervening opportunity can stop the move there.', target: function(){ return oppTap.el; } },
           { id: 'togs', text: 'Step migration: they live in the town first. Chain migration: relatives already wait in the city.', target: function(){ return togEl; } }];
      tour = K.tour({ key: 'aphug-dl-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="dlx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Kinds of diffusion</h3>' +
        T.dataTable(['Kind', 'What it is', 'The pattern on a map', 'A real case'], KIND_IDS.map(function(k){ return [D.KINDS[k].name, D.KINDS[k].def, D.KINDS[k].clue, D.REAL[k]]; }), 'Relocation and the three kinds of expansion diffusion') +
        '<p>Relocation diffusion moves a trait with people who move; the place they left can lose it. Expansion diffusion keeps the trait at the hearth while it spreads: contagious, hierarchical and stimulus are kinds of expansion. Real diffusion often mixes kinds (hierarchical between cities, then contagious around each one); Test yourself has mixed maps. A spread from small places up to big ones is sometimes called reverse hierarchical diffusion.</p>' +
        '<h3 class="ls-h">Why people move</h3>' +
        '<p><b>Push factors</b> drive people away from a place (drought, few jobs, conflict); <b>pull factors</b> draw them to a place (jobs, schools, safety, family). An <b>intervening obstacle</b> makes a move harder (mountains, a closed border, the cost of travel); an <b>intervening opportunity</b> is a reason to stop on the way, such as jobs in a town before the planned destination. <b>Step migration</b> moves in stages (village, town, city); <b>chain migration</b> follows relatives or neighbors who moved before.</p>' +
        '<p><b>Forced migration</b> is moving because of threat or force; <b>voluntary migration</b> is a choice. A <b>refugee</b> has fled across an international border because of persecution or conflict; an <b>asylum seeker</b> has asked for protection in another country and waits for a decision; an <b>internally displaced person</b> was forced to move but stayed inside their own country.</p>' +
        '<h3 class="ls-h">Ravenstein’s laws of migration (1885 and 1889)</h3>' +
        '<p>Most migrants move a short distance; those who move far usually head for large centers of trade and industry; each migration flow produces a counterflow; most migration is from rural to urban areas; and Ravenstein found that women migrated more than men over short distances, men more over long ones. Test yourself practices them with an invented survey.</p>' +
        '<p class="ls-sub">Country A, its places and the family are invented. Ideas: Lee (1966), push, pull and intervening obstacles; Stouffer (1940), intervening opportunities.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();

    var rz = 0;
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cue.show(); }, 40); startTour(false); }
      else { player.stop(); cancelAnimationFrame(raf); raf = 0; shownU = st.u; stopTour(); hideCue(false); }
    }
    window.__dlx = { G: function(){ return G; }, S: function(){ return st; }, busy: function(){ return !!raf || player.playing(); }, shownU: function(){ return shownU; }, base: function(){ return !!BASE; },
      set: function(o){ player.stop(); cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.kind){ st.kind = o.kind; drawnK = ''; }
        if(o.t != null){ st.t = o.t; prog.value(o.t); }
        ['opp', 'step', 'chain'].forEach(function(k){ if(o[k] != null){ st[k] = o[k]; if(k === 'opp') oppTap.pressed(o[k]); else togEl.querySelector('[data-t="' + k + '"]').setAttribute('aria-pressed', String(o[k])); } });
        if(o.u != null){ st.u = Math.min(o.u, maxU()); shownU = st.u; fam.value(st.u); }
        st.take = !!o.take; paint(); },
      walk: function(u){ st.u = Math.min(u, maxU()); fam.value(st.u); ease(); }, spread: spreadNow, lit: lit, uAt: uAt, ptAt: ptAt, TOWN_AT: TOWN_AT, PASS_AT: PASS_AT };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  var TITLES = { diffusion: 'Read a diffusion map', mixed: 'Mixed diffusion', migration: 'Why people move', kinds: 'Kinds of migration', ravenstein: 'Ravenstein\'s laws' };
  function quiz(host, data){
    T.drill(host, data, { slug: 'diffusion-lab', noun: 'drill',
      generate: function(r, ctx, type){ return D.generate(r, ctx, type); },
      types: [{ value: 'diffusion', label: 'Diffusion types' }, { value: 'mixed', label: 'Mixed diffusion' }, { value: 'migration', label: 'Push, pull and obstacles' }, { value: 'kinds', label: 'Kinds of migration' }, { value: 'ravenstein', label: 'Ravenstein\'s laws' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p){ figure(el, p); }
    });
  }
  function figure(el, p){
    var g = p.figure; if(!g){ el.innerHTML = ''; return; }
    var W = phone() ? 360 : 600, H = phone() ? 240 : 420, inner = '', label = '', leg = '';
    if(g.kind === 'spread'){
      inner = spreadSvg(W, H, g.spread, 4, { letters: g.letters });
      label = 'Map of Country A: places shaded by the step when they first had the trait, with four places lettered A to D.';
      leg = stepLegend(g.spread.last, { changed: Object.keys(g.spread.changed).length > 0, arrows: g.spread.arrows.length > 0 });
    } else if(g.kind === 'move'){
      var F = fit(W, H), o = [country(F)];
      D.PLACES.slice().sort(function(a, b){ return b.rank - a.rank; }).forEach(function(pl){ o.push(dot(F, pl, 'dl-quiet')); });
      var A = F.P(C[g.from][0], C[g.from][1]), B = F.P(C[g.to][0], C[g.to][1]), Mi = F.P(C[g.via][0], C[g.via][1]);
      o.push(arrow(F, C[g.from], g.stop ? C[g.via] : C[g.to], { w: 3, cls: 'is-move', bend: 18, gap0: 16, gap1: 16 }));
      if(g.stop) o.push(arrow(F, C[g.via], C[g.to], { w: 2, dashed: true, cls: 'is-plan', bend: 12, gap0: 16, gap1: 16 }));
      else o.push('<circle class="dl-via" cx="' + Mi[0] + '" cy="' + Mi[1] + '" r="5"/>');
      // From and To sit below their place, each factor's number above it: never on each other.
      o.push(tag([A[0], A[1] + 2], 'From', 'is-place', 'below'), tag([B[0], B[1] + 2], 'To', 'is-place', 'below'));
      g.tags.forEach(function(t){ var q = F.P(C[t.at][0], C[t.at][1]); o.push(numTag([q[0], n1(q[1] - 18)], t.num)); });
      inner = o.join('');
      label = 'Map of Country A: a move from one province to another, with the three numbered factors at the origin, on the way and at the destination.';
      leg = '<ul class="dl-legend" aria-label="Legend"><li><span class="dl-sw dl-ln" aria-hidden="true"></span>The move</li>' + (g.stop ? '<li><span class="dl-sw dl-ln is-dashed" aria-hidden="true"></span>The trip planned</li>' : '') + '<li><span class="dl-sw dl-numsw" aria-hidden="true">1</span>A numbered factor in the text</li></ul>';
    } else if(g.kind === 'flows'){
      var F2 = fit(W, H), o2 = [country(F2)], mx = Math.max.apply(null, g.flows.map(function(f){ return f.w; }));
      D.PLACES.slice().sort(function(a, b){ return b.rank - a.rank; }).forEach(function(pl){ o2.push(dot(F2, pl, 'dl-quiet')); });
      g.flows.forEach(function(f, i){ o2.push(arrow(F2, f.from, f.to, { w: 1.4 + 6 * f.w / mx, bend: f.back ? 30 : i % 2 ? 14 : -14, cls: f.back ? 'is-back' : 'is-move', dashed: !!f.back, gap0: 8 })); });
      var O = F2.P(C[g.from][0], C[g.from][1]);
      o2.push(tag(O, 'From', 'is-place', 'left'));
      inner = o2.join('');
      label = 'Map of Country A: arrows show the moves in the survey; thicker arrows carry more people.';
      leg = '<ul class="dl-legend" aria-label="Legend"><li><span class="dl-sw dl-ln" aria-hidden="true"></span>Moves (thicker: more people)</li>' + (g.flows.some(function(f){ return f.back; }) ? '<li><span class="dl-sw dl-ln is-dashed" aria-hidden="true"></span>The flow back</li>' : '') + '</ul>';
    }
    el.innerHTML = '<figure class="cd-fig dl-qfig"><svg class="dl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg>' + leg + '<figcaption class="bt-small">Country A is an invented country for practice.</figcaption></figure>';
  }
})();
