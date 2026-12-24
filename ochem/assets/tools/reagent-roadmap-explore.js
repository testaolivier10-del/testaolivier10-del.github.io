/* Reagent Roadmap, tools v2 Explore (docs/tools-v2-ochem-reagent-roadmap-brief.md). Loaded before
   reagent-roadmap.js, which calls window.OchemRoadmapExplore(K, H) and hands the stage to the ochem adapter
   (OchemStudioKit.kit2) with the Test yourself parts.

   The one idea: a reagent is a ROAD from one functional group to another, and a synthesis is a chain of roads.
   The picture is a map of the course's functional groups: each group is a place (a station card carrying its
   structure), each reaction is a road labeled with its reagent and conditions.

   Two tabs:
     1 One step   tap a station, its roads out light up with their reagents; tap a road and the reaction is drawn
                  on a real molecule of that skeleton, with its regiochemistry and stereochemistry.
     2 A route    tap a start, then a target: the shortest chain of roads lights and the molecule travels it,
                  drawn at every station on the way.

   Nothing here decides chemistry. Every road, every reagent line, every regio and stereo note and every product
   molecule comes from the graph in reagent-roadmap-data.js through the engine in reagent-roadmap.js (the same
   graph Test yourself is graded by), handed in as H. Geometry is in canvas units; the camera maps them to screen
   pixels, so a card never renders with text under 11 px. */
(function(){
  'use strict';
  function f1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  /* ---- the map -------------------------------------------------------------------------------------------
     Where each group sits. The relative placement is the old tool's hand-tuned roadmap (oxidation level is
     height, the ring is its own band at the foot); the cards are bigger here, because each one carries a
     structure. Two layouts: `wide` for a desktop, `tall` for a phone, each with its own canvas. */
  var LAY = {
    wide: { w: 1930, h: 884, cw: 128, ch: 80, gut: 102, cols: [212, 442, 672, 902, 1132, 1362, 1592, 1822],
      bands: [{ id: 3, y: 36, h: 120 }, { id: 2, y: 176, h: 120 }, { id: 1, y: 316, h: 250 },
              { id: 0, y: 586, h: 110 }, { id: 'ar', y: 716, h: 110 }],
      at: { 'acid-chloride': [0, 96], ester: [1, 96], acid: [2, 96], amide: [3, 96], nitrile: [4, 96],
        aldehyde: [1, 236], ketone: [2, 236], alkyne: [4, 236], epoxide: [5, 236], diol: [6, 236],
        'alcohol-1': [0, 376], 'alcohol-2': [1, 376], 'alcohol-3': [2, 376], ether: [4, 376], amine: [5, 376],
        'halide-1': [0, 496], 'halide-2': [1, 496], 'halide-3': [2, 496], alkene: [3, 496],
        alkane: [3, 641],
        arene: [0, 771], alkylbenzene: [1, 771], 'aryl-ketone': [2, 771], nitroarene: [3, 771],
        aniline: [4, 771], diazonium: [5, 771], 'aryl-halide': [6, 771], phenol: [7, 771] } },
    tall: { w: 930, h: 1252, cw: 134, ch: 82, gut: 88, cols: [184, 380, 576, 772],
      bands: [{ id: 3, y: 24, h: 230 }, { id: 2, y: 264, h: 230 }, { id: 1, y: 504, h: 340 },
              { id: 0, y: 854, h: 110 }, { id: 'ar', y: 974, h: 230 }],
      at: { 'acid-chloride': [0, 86], ester: [1, 86], acid: [2, 86], amide: [3, 86], nitrile: [2, 196],
        aldehyde: [0, 326], ketone: [1, 326], alkyne: [2, 326], epoxide: [3, 326], diol: [3, 436],
        'alcohol-1': [0, 566], 'alcohol-2': [1, 566], 'alcohol-3': [2, 566], ether: [3, 566],
        'halide-1': [0, 686], 'halide-2': [1, 686], 'halide-3': [2, 686], amine: [3, 686], alkene: [478, 790],
        alkane: [478, 909],
        arene: [0, 1036], alkylbenzene: [1, 1036], 'aryl-ketone': [2, 1036], nitroarene: [3, 1036],
        phenol: [0, 1146], 'aryl-halide': [1, 1146], diazonium: [2, 1146], aniline: [3, 1146] } }
  };
  // One colour per family of groups, the same colour in the cause line, on the card and on its roads.
  var FAM = {
    acid: 'acyl', 'acid-chloride': 'acyl', ester: 'acyl', amide: 'acyl', nitrile: 'acyl',
    aldehyde: 'carbonyl', ketone: 'carbonyl', alkyne: 'unsat', epoxide: 'oxy', diol: 'oxy',
    'alcohol-1': 'oh', 'alcohol-2': 'oh', 'alcohol-3': 'oh', ether: 'oxy', amine: 'n',
    'halide-1': 'x', 'halide-2': 'x', 'halide-3': 'x', alkene: 'unsat', alkane: 'plain',
    arene: 'ring', alkylbenzene: 'ring', 'aryl-ketone': 'ring', nitroarene: 'ring',
    aniline: 'ring', diazonium: 'ring', 'aryl-halide': 'ring', phenol: 'ring'
  };
  // Short names for the cards: 1 to 3 words, and they name exactly what is drawn on the card.
  var GN = { acid: 'Carboxylic acid', 'acid-chloride': 'Acid chloride', diol: '1,2-diol', 'alcohol-1': '1° alcohol',
    'alcohol-2': '2° alcohol', 'alcohol-3': '3° alcohol', 'halide-1': '1° halide', 'halide-2': '2° halide',
    'halide-3': '3° halide', arene: 'Benzene ring', diazonium: 'Aryl diazonium' };
  var TAKE = 'A synthesis is roads you already know, taken in an order.';

  window.OchemRoadmapExplore = function(K, H){
    var D = H.D, R = H.R;
    function mk(tag, cls, html){ var d = document.createElement(tag); if(cls) d.className = cls; if(html != null) d.innerHTML = html; return d; }

    /* ---- the stage ------------------------------------------------------------------------------------ */
    var stage = mk('div', 'rr2 pb2');
    var ex = mk('div', 'rr2-ex');
    var head = K.head({ purpose: 'Each reagent is a road from one functional group to another.',
      how: { label: 'Show me how', onClick: function(){ tour(); } } });
    var tabs = K.tabs({ label: 'What to do', value: 'step', items: [
      { value: 'step', label: 'One step', short: 'One step' },
      { value: 'route', label: 'A route', short: 'Route' }], onChange: function(v){ setTab(v); } });
    ex.appendChild(head.el); ex.appendChild(tabs.el);
    var box = mk('div', 'rr2-scene');
    box.innerHTML = '<svg class="rr2-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ls-text="keep">' +
      '<defs><linearGradient id="rr2g-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rs2s-bg0"/><stop offset="1" class="rs2s-bg1"/></linearGradient></defs>' +
      '<rect class="rr2-wall" x="0" y="0" width="10" height="10" fill="url(#rr2g-bg)"/>' +
      '<g class="rr2-bands"></g><g class="rr2-roads"></g><g class="rr2-lit"></g><g class="rr2-token"></g></svg>';
    ex.appendChild(box);
    var svg = box.querySelector('svg'), gBand = svg.querySelector('.rr2-bands'), gRoad = svg.querySelector('.rr2-roads'),
        gLit = svg.querySelector('.rr2-lit'), gTok = svg.querySelector('.rr2-token'), wall = svg.querySelector('.rr2-wall');
    var layer = K.layer(box);
    var cards = mk('div', 'rr2-cards'); layer.el.appendChild(cards);
    var pills = mk('div', 'rr2-pills'); layer.el.appendChild(pills);
    var cardBox = mk('div', 'rr2-rx'); cardBox.hidden = true; layer.el.appendChild(cardBox);
    var zoomBtn = mk('button', 'rr2-zoom'); zoomBtn.type = 'button'; layer.el.appendChild(zoomBtn);
    var cause = K.cause({ label: 'Why' });
    var lines = mk('div', 'rr2-lines'); lines.appendChild(cause.el); ex.appendChild(lines);
    var routeRow = mk('div', 'rr2-routerow'); ex.appendChild(routeRow);
    var live = mk('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); ex.appendChild(live);
    stage.appendChild(ex);
    var test = mk('div', 'rr2-test'); test.hidden = true; stage.appendChild(test);

    /* ---- state ---------------------------------------------------------------------------------------- */
    var S = { tab: 'step', at: 'alcohol-2', road: null, from: null, to: null, pick: 0, skeleton: true,
      whole: false, step: 0, travel: null, mode: 'explore', pz: null };
    var L = null, cam = null, raf = 0, cue = null, prog = null, skelBtn = null, nextBtn = null, tourApi = null;

    /* ---- geometry ------------------------------------------------------------------------------------- */
    function pos(id){
      var p = L.at[id]; if(!p) return null;
      return { x: p[0] < L.cols.length ? L.cols[p[0]] : p[0], y: p[1] };
    }
    // Where the line from a card's middle toward (tx, ty) leaves the card.
    function rim(c, tx, ty, pad){
      var dx = tx - c.x, dy = ty - c.y, hw = L.cw / 2 + pad, hh = L.ch / 2 + pad;
      var k = Math.min(hw / (Math.abs(dx) || 1e-6), hh / (Math.abs(dy) || 1e-6));
      return { x: c.x + dx * k, y: c.y + dy * k };
    }
    /* One road, as a gentle curve, so the road out and the road back do not lie on each other. Returns the
       curve's three control points, so the token, the pill and the lit copy all ride exactly the same line. */
    var geoCache = {};
    function geo(from, to){
      var key = from + '>' + to + '|' + L.w;
      if(geoCache[key]) return geoCache[key];
      var a = pos(from), b = pos(to);
      if(!a || !b) return null;
      var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      var bow = (from < to ? 1 : -1) * clamp(len * 0.17, 18, 86);
      var nx = -dy / len, ny = dx / len;
      var m = { x: (a.x + b.x) / 2 + nx * bow, y: (a.y + b.y) / 2 + ny * bow };
      var p1 = rim(a, m.x, m.y, 3), p2 = rim(b, m.x, m.y, 9);
      var g = { p1: p1, m: m, p2: p2 };
      geoCache[key] = g;
      return g;
    }
    function onCurve(g, t){ var u = 1 - t; return { x: u * u * g.p1.x + 2 * u * t * g.m.x + t * t * g.p2.x,
      y: u * u * g.p1.y + 2 * u * t * g.m.y + t * t * g.p2.y }; }
    function pathOf(g){ return 'M ' + f1(g.p1.x) + ' ' + f1(g.p1.y) + ' Q ' + f1(g.m.x) + ' ' + f1(g.m.y) + ' ' + f1(g.p2.x) + ' ' + f1(g.p2.y); }
    function headOf(g){
      var t = { x: g.p2.x - g.m.x, y: g.p2.y - g.m.y }, tl = Math.hypot(t.x, t.y) || 1, tx = t.x / tl, ty = t.y / tl, hs = 11, hw = 5.4;
      return 'M ' + f1(g.p2.x) + ' ' + f1(g.p2.y) + ' L ' + f1(g.p2.x - tx * hs - ty * hw) + ' ' + f1(g.p2.y - ty * hs + tx * hw) +
        ' L ' + f1(g.p2.x - tx * hs + ty * hw) + ' ' + f1(g.p2.y - ty * hs - tx * hw) + ' Z';
    }

    /* ---- the roads of the map: one per pair of groups, with the reactions it carries --------------------- */
    var PAIRS = null;
    function roadPairs(){
      if(PAIRS) return PAIRS;
      var seen = {}; PAIRS = [];
      D.EDGES.forEach(function(e){
        if(e.from === e.to) return;
        var k = e.from + '>' + e.to;
        if(!seen[k]){ seen[k] = { from: e.from, to: e.to, edges: [] }; PAIRS.push(seen[k]); }
        seen[k].edges.push(e);
      });
      return PAIRS;
    }
    function roadsFrom(id){ return roadPairs().filter(function(p){ return p.from === id; }); }
    function roadsInto(id){ return roadPairs().filter(function(p){ return p.to === id; }); }
    function roadOf(from, to){ return roadPairs().filter(function(p){ return p.from === from && p.to === to; })[0] || null; }

    /* ---- the camera ------------------------------------------------------------------------------------
       The map is bigger than a phone, so the picture frames the station being worked on and its neighbours.
       "Whole map" zooms out to all 28. The zoom never goes below the level where a card's name renders at
       11 px (so nothing is ever too small to read). */
    function viewOf(ids){
      var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      /* The card you are on is drawn half again as big, so the frame leaves room for that; where the frame is
         one card (a phone), it leaves room all round it for the reagents of its roads. */
      var only = ids.length === 1, px = L.cw * (only ? 1.5 : 0.78) + 26, py = L.ch * (only ? 1.7 : 0.78) + 30;
      ids.forEach(function(id){ var p = pos(id); if(!p) return;
        x0 = Math.min(x0, p.x - px); x1 = Math.max(x1, p.x + px);
        y0 = Math.min(y0, p.y - py); y1 = Math.max(y1, p.y + py); });
      if(x0 === Infinity) return { x: 0, y: 0, w: L.w, h: L.h };
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    function setCam(ids, snap){
      var v = S.whole ? { x: 0, y: 0, w: L.w, h: L.h } : viewOf(ids);
      var W = L.W, Hh = fitH();
      // fit the wanted window, then widen it to the picture's shape, and never zoom past 1 card = 190 px
      var k = clamp(Math.min(W / v.w, Hh / v.h), Math.min(W / L.w, Hh / L.h), 190 / L.cw);
      var w = W / k, h = Hh / k;
      var cx = clamp(v.x + v.w / 2, Math.min(w / 2, L.w / 2), Math.max(L.w - w / 2, L.w / 2));
      var cy = clamp(v.y + v.h / 2, Math.min(h / 2, L.h / 2), Math.max(L.h - h / 2, L.h / 2));
      // the usable height can be the top of the picture only (a phone with the reaction card pinned below it)
      var to = { x: cx - w / 2, y: cy - Hh / (2 * k), k: k };
      if(!cam || snap || K.reduced()){ cam = to; paint(); return; }
      var from = { x: cam.x, y: cam.y, k: cam.k }, t0 = performance.now(), ms = 380;
      cancelAnimationFrame(camRaf);
      (function tick(now){
        var t = ease(clamp((now - t0) / ms, 0, 1));
        cam = { x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t), k: lerp(from.k, to.k, t) };
        paint();
        if(t < 1) camRaf = requestAnimationFrame(tick);
      })(t0);
    }
    var camRaf = 0;
    function fitH(){
      var low = L && L.phone && cardBox && !cardBox.hidden ? (cardBox.offsetHeight || 150) + 16 : 0;
      return Math.max(180, (L ? L.H : 400) - low);
    }
    function focusIds(){
      if(S.tab === 'route' && S.from && S.to){
        var r = route();
        if(r) return r.nodes.slice();
        return [S.from, S.to];
      }
      if(S.tab === 'route' && S.from) return [S.from].concat(roadsFrom(S.from).map(function(p){ return p.to; }));
      if(S.tab === 'route') return D.NODES.map(function(n){ return n.id; });
      /* On a phone the map is framed round the group you are on (its roads still leave the view, with their
         reagents beside it, and tapping one travels there); on a wider screen its neighbours fit too. */
      if(L && L.tall) return [S.at];
      return [S.at].concat(roadsFrom(S.at).map(function(p){ return p.to; })).concat(roadsInto(S.at).map(function(p){ return p.from; }));
    }
    function toScreen(x, y){ var k = L.sx * cam.k; return [(x - cam.x) * k, (y - cam.y) * k]; }
    function cardPx(){ return L.cw * L.sx * cam.k; }

    /* ---- layout --------------------------------------------------------------------------------------- */
    function layout(){
      var W = Math.max(300, box.clientWidth), Hh = Math.max(300, box.clientHeight);
      var tall = W < 760;
      L = Object.create(tall ? LAY.tall : LAY.wide);
      L.W = W; L.H = Hh; L.sx = 1; L.tall = tall; L.phone = W < 640;
      geoCache = {};
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
      wall.setAttribute('width', W); wall.setAttribute('height', Hh);
      setCam(focusIds(), true);
      if(cue) cue.place();
    }

    /* ---- painting --------------------------------------------------------------------------------------
       Everything drawn comes from the state: the bands, the roads (faint), the lit roads of the current
       station or route, the token, the station cards and the reagent pills of the lit roads. */
    function litSet(){
      // { 'from>to': { cls, tag, n } } — which roads are drawn bold, with what on them
      var out = {};
      if(S.mode === 'plan'){
        // Plan a route (Test yourself): the steps walked so far, and the roads still open from where you stand
        var pz = S.pz;
        if(!pz) return out;
        pz.steps.forEach(function(st, i){ out[st.from + '>' + st.to] = { cls: st.dead ? 'is-dead' : 'is-done', n: i + 1, tag: st.tag, road: roadOf(st.from, st.to) }; });
        roadsFrom(pz.at).forEach(function(p){ var k = p.from + '>' + p.to; if(!out[k]) out[k] = { cls: 'is-open', road: p }; });
        return out;
      }
      if(S.tab === 'step'){
        var outs = roadsFrom(S.at), tg = outs.map(tagOf);
        outs.forEach(function(p, i){
          /* Two roads with the same reagent (HX to the 2° and to the 3° halide, O₃ to three groups) would carry
             two identical pills: each says where it goes instead. */
          var t = tg[i];
          if(tg.filter(function(x){ return x === t; }).length > 1) t = dupTag(p);
          out[p.from + '>' + p.to] = { cls: 'is-out', tag: t, road: p };
        });
        roadsInto(S.at).forEach(function(p){ var k = p.from + '>' + p.to; if(!out[k]) out[k] = { cls: 'is-in', road: p }; });
        if(S.road) { var k2 = S.road.from + '>' + S.road.to; if(out[k2]) out[k2].cls = 'is-on'; }
      } else {
        var r = route();
        if(r) r.steps.forEach(function(st, i){ out[st.from + '>' + st.to] = { cls: i < S.step ? 'is-done' : (i === S.step ? 'is-on' : 'is-route'), tag: st.tag, n: i + 1, road: roadOf(st.from, st.to) }; });
      }
      return out;
    }
    function dupTag(p){
      var e = p.edges[0], r = (e.keys || []).map(function(k){ var x = D.reagent(k); return x ? x.name : ''; }).filter(Boolean)[0] || e.rx[0];
      r = String(r).replace(/\s*\(.*\)\s*$/, '');
      return r + ' → ' + H.lc(GN[p.to] || H.nodeName(p.to));
    }
    function tagOf(p){
      // what rides the road: the reagent of its one reaction, or how many reactions share it
      if(p.edges.length === 1) return H.edgeTag(p.edges[0]);
      return p.edges.length + ' reagents';
    }
    function paint(){
      if(!L || !cam) return;
      var lit = litSet();
      // bands
      gBand.innerHTML = L.bands.map(function(b){
        var band = D.BANDS.filter(function(x){ return x.id === b.id; })[0];
        var a = toScreen(0, b.y), c = toScreen(L.w, b.y + b.h);
        return '<rect class="rr2-band" x="' + f1(a[0]) + '" y="' + f1(a[1]) + '" width="' + f1(c[0] - a[0]) + '" height="' + f1(c[1] - a[1]) + '" rx="10"/>' +
          (band ? '<text class="rr2-bandt" x="' + f1(a[0] + 10) + '" y="' + f1(a[1] + 16) + '">' + esc(band.id === 'ar' ? 'Aromatic' : band.title) + '</text>' : '');
      }).join('');
      // roads
      var faint = '', bold = '';
      roadPairs().forEach(function(p){
        var g = geo(p.from, p.to); if(!g) return;
        var sg = { p1: sp(g.p1), m: sp(g.m), p2: sp(g.p2) };
        var k = p.from + '>' + p.to, hit = lit[k];
        var d = '<path class="rr2-road' + (hit ? ' ' + hit.cls : '') + '" d="' + pathOf(sg) + '"/>' +
          (hit ? '<path class="rr2-headp ' + hit.cls + '" d="' + headOf(sg) + '"/>' : '');
        if(hit) bold += d; else faint += d;
      });
      gRoad.innerHTML = faint;
      gLit.innerHTML = bold;
      // the token: the molecule travelling a road
      gTok.innerHTML = tokenHtml();
      placeCards(lit);
      placePills(lit);
      placeRxCard();
      zoomBtn.textContent = S.whole ? 'Zoom in' : 'Whole map';
      zoomBtn.setAttribute('aria-label', S.whole ? 'Zoom in on the group you are on' : 'Show the whole map');
    }
    function sp(p){ var s = toScreen(p.x, p.y); return { x: s[0], y: s[1] }; }
    function tokenHtml(){
      var tr = S.travel;
      if(!tr) return '';
      var g = geo(tr.from, tr.to); if(!g) return '';
      var c = onCurve({ p1: sp(g.p1), m: sp(g.m), p2: sp(g.p2) }, tr.t), r = Math.max(9, cardPx() * 0.1);
      return '<circle class="rr2-tok" cx="' + f1(c.x) + '" cy="' + f1(c.y) + '" r="' + f1(r) + '"/>';
    }

    /* ---- station cards (HTML over the picture, so each carries a drawn structure) ------------------------ */
    var cardEl = {}, cardBoxes = {}, rxNudge = false;
    function cardHtml(id){
      var n = D.node(id);
      return '<span class="rr2-card__pic"></span><span class="rr2-card__n"></span>';
    }
    function placeCards(lit){
      var px = cardPx(), full = px >= 118;
      D.NODES.forEach(function(n){
        var p = pos(n.id); if(!p) return;
        var el = cardEl[n.id];
        if(!el){
          el = document.createElement('button');
          el.type = 'button';
          el.className = 'rr2-card';
          el.setAttribute('data-g', n.id);
          el.setAttribute('data-fam', FAM[n.id] || 'plain');
          el.innerHTML = '<span class="rr2-card__pic"></span><span class="rr2-card__n"></span>';
          el.addEventListener('click', function(){ tapStation(n.id); });
          cards.appendChild(el);
          cardEl[n.id] = el;
        }
        /* The group you are standing on (and the two ends of a route) is drawn bigger and carries its real
           structure; the rest of the map keeps the short formula, which is how a roadmap is written and which
           still reads at 11 px when the whole map is in view. */
        var big = S.mode === 'plan' ? (S.pz && (n.id === S.pz.at || n.id === S.pz.to))
          : S.tab === 'step' ? n.id === S.at : (n.id === S.from || n.id === S.to);
        var grow = big ? 1.5 : 1;
        var s = toScreen(p.x, p.y), w = L.cw * L.sx * cam.k * grow, h = L.ch * L.sx * cam.k * grow;
        el.style.left = f1(s[0] - w / 2) + 'px'; el.style.top = f1(s[1] - h / 2) + 'px';
        el.style.width = f1(w) + 'px'; el.style.height = f1(h) + 'px';
        var pic = el.firstChild, nm = el.lastChild;
        var want = (full || (big && w >= 118)) ? 'mol' : 'short';
        if(el.getAttribute('data-shape') !== want){
          el.setAttribute('data-shape', want);
          pic.innerHTML = want === 'mol' ? (H.frag(n.id) || '<span class="rr2-card__f">' + esc(n.short) + '</span>')
            : '<span class="rr2-card__f">' + esc(n.short) + '</span>';
        }
        var name = GN[n.id] || n.name;
        if(nm.textContent !== name) nm.textContent = name;
        /* A name or formula wider than its card is never cut (review ochem3, should fix 5): it takes a smaller
           size, down to 11 px, and then a second line. */
        var fit = el._fit, pm = el.querySelector('.rr2-card__f');
        if(fit && Math.abs(fit.w - w) < 2 && fit.shape === want){
          nm.style.fontSize = fit.n; nm.classList.toggle('is-2', fit.n2);
          if(pm){ pm.style.fontSize = fit.f; pm.classList.toggle('is-2', fit.f2); }
        } else {
        var nfs = clamp(w * 0.105, 11, 14.5);
        nm.style.fontSize = f1(nfs) + 'px'; nm.classList.remove('is-2');
        if(nm.scrollWidth > nm.clientWidth + 1){
          nfs = Math.max(11, nfs * nm.clientWidth / nm.scrollWidth); nm.style.fontSize = f1(nfs) + 'px';
          if(nm.scrollWidth > nm.clientWidth + 1) nm.classList.add('is-2');
        }
        if(pm){
          var ffs = clamp(w * 0.13, 11, 17);
          pm.style.fontSize = f1(ffs) + 'px'; pm.classList.remove('is-2');
          var room = pic.clientWidth - 4;
          if(room > 0 && pm.scrollWidth > room){
            ffs = Math.max(11, ffs * room / pm.scrollWidth); pm.style.fontSize = f1(ffs) + 'px';
            if(pm.scrollWidth > room) pm.classList.add('is-2');
          }
        }
        el._fit = { w: w, shape: want, n: nm.style.fontSize, n2: nm.classList.contains('is-2'),
          f: pm ? pm.style.fontSize : '', f2: pm ? pm.classList.contains('is-2') : false };
        }
        cardBoxes[n.id] = { l: s[0] - w / 2, t: s[1] - h / 2, r: s[0] + w / 2, b: s[1] + h / 2 };
        // state: where we are, where a route starts and ends, what a lit road joins
        var cls = '';
        if(S.mode === 'plan'){
          var pz = S.pz;
          if(pz){
            if(n.id === pz.from) cls = 'is-start';
            else if(n.id === pz.to) cls = 'is-end';
            else if(pz.steps.some(function(st){ return st.to === n.id; })) cls = 'is-next';
            if(n.id === pz.at) cls += ' is-here';
          }
        }
        else if(S.tab === 'step'){ if(n.id === S.at) cls = 'is-here'; else if(lit[S.at + '>' + n.id]) cls = 'is-next'; else if(lit[n.id + '>' + S.at]) cls = 'is-prev'; }
        else {
          var r = route();
          if(n.id === S.from) cls = 'is-start';
          else if(n.id === S.to) cls = 'is-end';
          else if(r && r.nodes.indexOf(n.id) > 0) cls = 'is-next';
          if(r && r.nodes[S.step] === n.id) cls += ' is-here';
        }
        el.className = 'rr2-card' + (cls ? ' ' + cls : '');
        // In Plan a route the map is a picture, not a control: the reagent tiles are how you move.
        el.disabled = S.mode === 'plan';
        el.setAttribute('aria-label', label(n.id));
        el.setAttribute('aria-pressed', String(S.mode === 'plan' ? !!(S.pz && n.id === S.pz.at)
          : S.tab === 'step' ? n.id === S.at : n.id === S.from || n.id === S.to));
      });
    }
    function label(id){
      var n = D.node(id), out = roadsFrom(id).length, into = roadsInto(id).length;
      var base = (GN[id] || n.name) + ', ' + n.short + ': ' + out + ' roads out, ' + into + ' in';
      if(S.mode === 'plan'){
        var pz = S.pz;
        return base + (pz && id === pz.from ? '. The start' : pz && id === pz.to ? '. The target' : '') + (pz && id === pz.at ? '. You are here' : '');
      }
      if(S.tab === 'route') return base + (S.from ? (S.to ? '. Tap to start a new route here' : '. Tap to make it the target') : '. Tap to start here');
      return base + (id === S.at ? '. You are here' : '. Tap to go here');
    }

    /* ---- the reagent pills: the handle of a road --------------------------------------------------------- */
    var pillEl = {};
    function placePills(lit){
      var keys = Object.keys(lit).filter(function(k){ return lit[k].tag; });
      if(L.phone && S.road && !cardBox.hidden){
        var only = S.road.from + '>' + S.road.to;
        keys = keys.filter(function(k){ return k === only; });
      }
      Object.keys(pillEl).forEach(function(k){ if(keys.indexOf(k) < 0){ pillEl[k].remove(); delete pillEl[k]; } });
      var taken = [], leads = [];
      // the "Whole map" button is a fixed obstacle: no reagent sits under it (review ochem3, should fix 5)
      if(!zoomBtn.hidden && zoomBtn.offsetWidth){
        var zb = zoomBtn.getBoundingClientRect(), pb = pills.getBoundingClientRect();
        taken.push({ l: zb.left - pb.left - 4, t: zb.top - pb.top - 4, r: zb.right - pb.left + 4, b: zb.bottom - pb.top + 4 });
      }
      keys.forEach(function(k){
        var hit = lit[k], p = hit.road, g = p && geo(p.from, p.to);
        if(!g) return;
        var el = pillEl[k];
        if(!el){
          el = document.createElement('button');
          el.type = 'button'; el.className = 'rr2-pill';
          el.addEventListener('click', function(){ tapRoad(p); });
          pills.appendChild(el);
          pillEl[k] = el;
        }
        el.disabled = S.mode === 'plan';
        var sg = { p1: sp(g.p1), m: sp(g.m), p2: sp(g.p2) };
        el.className = 'rr2-pill ' + hit.cls;
        el.textContent = (hit.n ? hit.n + '. ' : '') + hit.tag;
        el.style.fontSize = f1(clamp(cardPx() * 0.095, 11, 13.5)) + 'px';
        /* Where the map is tight (the Grignard roads all leave the same card), the reagent is shortened until it
           fits the gap rather than sitting over a group: the whole line is on the reaction card and in "?". */
        var best2 = null, bestW = '';
        ['', '110px', '86px', '64px'].forEach(function(mw){
          if(best2 && best2.over === 0) return;
          el.style.maxWidth = mw;
          var c2 = freeOnCurve(sg, el, taken);
          if(!best2 || c2.over < best2.over){ best2 = c2; bestW = mw; }
        });
        el.style.maxWidth = bestW;
        /* Still nowhere on the road (a phone, where the road leaves the picture almost at once): the reagent
           goes in a ring round the group you are on, with a short leader line to its road. */
        if(best2.over > 0){
          var ring = ringSlot(sg, el, taken, hit);
          if(ring) best2 = ring;
        }
        el.style.left = f1(best2.x) + 'px'; el.style.top = f1(best2.y) + 'px';
        taken.push({ l: best2.x - (el.offsetWidth || 80) / 2, t: best2.y - (el.offsetHeight || 20) / 2,
          r: best2.x + (el.offsetWidth || 80) / 2, b: best2.y + (el.offsetHeight || 20) / 2 });
        if(best2.lead) leads.push(best2.lead);
        el.setAttribute('aria-label', pillLabel(p, hit));
      });
      drawLeads(leads);
    }
    /* A slot in a ring round the group you are on: the road's own direction first, then round the ring, taking
       the first place that covers no card and no other reagent. */
    function ringSlot(sg, el, taken, hit){
      var w = el.offsetWidth || 90, h = el.offsetHeight || 20;
      var c = sg.p1, dir = Math.atan2(sg.m.y - c.y, sg.m.x - c.x);
      var home = hit && hit.road ? pos(hit.road.from) : null, hs = home ? toScreen(home.x, home.y) : null;
      var base = hs ? { x: hs[0], y: hs[1] } : { x: c.x, y: c.y };
      var r0 = Math.max(L.cw, L.ch) * L.sx * cam.k * 0.95;
      var best = null;
      for(var ring = 0; ring < 3; ring++){
        for(var k = 0; k < 13; k++){
          var a = dir + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.33;
          var rr = r0 + ring * (h + 10) + w * 0.28;
          var x = base.x + Math.cos(a) * rr, y = base.y + Math.sin(a) * rr;
          var bx = { l: x - w / 2, t: y - h / 2, r: x + w / 2, b: y + h / 2 }, over = ring * 20 + Math.abs(k) * 2;
          if(bx.l < 4 || bx.r > L.W - 4 || bx.t < 4 || bx.b > L.H - 4) over += 1e5;
          Object.keys(cardBoxes).forEach(function(id){
            var q = cardBoxes[id], ox = Math.min(bx.r, q.r) - Math.max(bx.l, q.l), oy = Math.min(bx.b, q.b) - Math.max(bx.t, q.t);
            if(ox > 0 && oy > 0) over += ox * oy;
          });
          taken.forEach(function(q){
            var ox = Math.min(bx.r + 4, q.r) - Math.max(bx.l - 4, q.l), oy = Math.min(bx.b + 4, q.b) - Math.max(bx.t - 4, q.t);
            if(ox > 0 && oy > 0) over += ox * oy * 4;
          });
          if(!best || over < best.over) best = { over: over, x: x, y: y, lead: [c.x, c.y, x, y] };
          if(best.over === 0) break;
        }
        if(best && best.over === 0) break;
      }
      return best;
    }
    /* The reagent rides its own road, at the point of it that covers no group card (a pill over a card reads as
       that card's label). Tried along the curve from the middle out; the least covered point wins. */
    function freeOnCurve(sg, el, taken){
      var w = el.offsetWidth || 90, h = el.offsetHeight || 20, best = null;
      [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82, 0.1, 0.9].forEach(function(t){
        if(best && best.over === 0) return;
        var c0 = onCurve(sg, t), d = onCurve(sg, Math.min(1, t + 0.02));
        var ex = d.x - c0.x, ey = d.y - c0.y, el2 = Math.hypot(ex, ey) || 1, nx = -ey / el2, ny = ex / el2;
        [0, h + 4, -(h + 4), 2 * h + 8, -(2 * h + 8), 3.4 * h, -3.4 * h, 5 * h, -5 * h].forEach(function(off){
          if(best && best.over === 0) return;
          var c = { x: c0.x + nx * off, y: c0.y + ny * off };
          var bx = { l: c.x - w / 2, t: c.y - h / 2, r: c.x + w / 2, b: c.y + h / 2 }, over = Math.abs(off) * 0.4;
          if(bx.l < 2 || bx.r > L.W - 2 || bx.t < 2 || bx.b > L.H - 2) over += 1e5;
          Object.keys(cardBoxes).forEach(function(id){
            var q = cardBoxes[id];
            var ox = Math.min(bx.r, q.r) - Math.max(bx.l, q.l), oy = Math.min(bx.b, q.b) - Math.max(bx.t, q.t);
            if(ox > 0 && oy > 0) over += ox * oy;
          });
          (taken || []).forEach(function(q){
            var ox = Math.min(bx.r + 4, q.r) - Math.max(bx.l - 4, q.l), oy = Math.min(bx.b + 4, q.b) - Math.max(bx.t - 4, q.t);
            if(ox > 0 && oy > 0) over += ox * oy * 4;
          });
          if(!best || over < best.over) best = { over: over, c: c, bx: bx };
        });
      });
      return { x: best.c.x, y: best.c.y, over: best.over };
    }
    function drawLeads(leads){
      var g = svg.querySelector('.rr2-leads');
      if(!g){ g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'rr2-leads'); svg.appendChild(g); }
      g.innerHTML = leads.map(function(l){
        return '<line class="rr2-lead" x1="' + f1(l[0]) + '" y1="' + f1(l[1]) + '" x2="' + f1(l[2]) + '" y2="' + f1(l[3]) + '"/>';
      }).join('');
    }
    function pillLabel(p, hit){
      return (hit.n ? 'Step ' + hit.n + ': ' : '') + hit.tag + ', ' + H.lc(H.nodeName(p.from)) + ' to ' + H.lc(H.nodeName(p.to)) + '. Tap to draw the reaction';
    }

    /* ---- the reaction card: the road's reaction, drawn on a real molecule ------------------------------- */
    function placeRxCard(){
      if(!S.road || cardBox.hidden || !L) return;
      var g = geo(S.road.from, S.road.to); if(!g) return;
      var sg = { p1: sp(g.p1), m: sp(g.m), p2: sp(g.p2) }, c = onCurve(sg, 0.5);
      if(L.phone){
        cardBox.style.left = '4px';
        cardBox.style.width = f1(L.W - 8) + 'px';
        var top = Math.max(4, L.H - (cardBox.offsetHeight || 150) - 6);
        cardBox.style.top = f1(top) + 'px';
        /* The two groups of the road stay above the card: if the camera left one under it, the map slides up by
           exactly what covers it (once per placement, so this never loops). */
        if(!rxNudge){
          var low = 0, high = Infinity;
          [S.road.from, S.road.to].forEach(function(id){ var q = cardBoxes[id]; if(q){ low = Math.max(low, q.b); high = Math.min(high, q.t); } });
          // slide by what covers them, and never by so much that the same two groups leave the top of the picture
          var want = low - (top - 8), room = Math.max(0, high - 6), shift = Math.min(want, room);
          if(shift > 0.5){
            rxNudge = true;
            cam = { x: cam.x, y: cam.y + shift / (L.sx * cam.k), k: cam.k };
            paint();
            rxNudge = false;
          }
        }
        return;
      }
      var w = cardBox.offsetWidth || 360, h = cardBox.offsetHeight || 160;
      /* The reaction is drawn beside its own road, in the clearest place that keeps BOTH its groups, and as many
         others as the map allows, in view. */
      var best = null;
      for(var dx = -2; dx <= 2; dx++) for(var dy = -2; dy <= 2; dy++){
        if(!dx && !dy) continue;
        var x = clamp(c.x + dx * (w / 2 + 24) - w / 2, 8, Math.max(8, L.W - w - 8));
        var y = clamp(c.y + dy * (h / 2 + 24) - h / 2, 8, Math.max(8, L.H - h - 8));
        var r = { l: x, t: y, r: x + w, b: y + h }, over = 0;
        Object.keys(cardBoxes).forEach(function(id){
          var q = cardBoxes[id], ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
          if(ox > 0 && oy > 0) over += ox * oy * (id === S.road.from || id === S.road.to ? 12 : 1);
        });
        if(!best || over < best.over) best = { over: over, x: x, y: y };
      }
      cardBox.style.left = f1(best.x) + 'px'; cardBox.style.top = f1(best.y) + 'px';
    }
    /* The card shows one reaction of the road; a road with several ("3 reagents") steps through all of them. */
    function showRx(p, e, prodMol, startMol, rx){
      var why = H.why(e), nm = e.name, n = p.edges.length, k = p.edges.indexOf(e);
      cardBox.innerHTML =
        '<div class="rr2-rx__head"><span class="rr2-rx__t">' + esc(nm) + '</span>' +
          (n > 1 ? '<button type="button" class="tchip rr2-rx__more" aria-label="Show the next reaction on this road">' +
            'Reaction ' + (k + 1) + ' of ' + n + ' &rsaquo;</button>' : '') +
          '<button type="button" class="rr2-rx__x" aria-label="Close the reaction">&times;</button></div>' +
        '<div class="rr2-rx__row">' +
          '<div class="rr2-rx__m">' + (startMol.html || '<span class="rr2-rx__txt">' + esc(startMol.text || '') + '</span>') +
            '<span class="rr2-rx__nm">' + esc(startMol.name) + '</span></div>' +
          '<div class="rr2-rx__arrow"><span class="rr2-rx__rx">' + H.rxHtml(e) + '</span>' +
            (rx && rx.w ? '<span class="rr2-rx__w">here: ' + esc(rx.w) + '</span>' : '') +
            '<svg viewBox="0 0 80 14" aria-hidden="true"><path d="M2 7h72M68 2.5 76 7l-8 4.5" /></svg></div>' +
          '<div class="rr2-rx__m is-prod">' + (prodMol.html || '<span class="rr2-rx__txt">' + esc(prodMol.text || '') + '</span>') +
            '<span class="rr2-rx__nm">' + esc(prodMol.name) + (rx && rx.by ? ' <small>(' + esc(rx.by) + ')</small>' : '') + '</span></div>' +
        '</div>' +
        (why ? '<p class="rr2-rx__why">' + esc(why) + '</p>' : '');
      cardBox.hidden = false;
      cardBox.style.width = '';
      if(L && L.phone) setTimeout(function(){ if(!cardBox.hidden) setCam(focusIds(), true); }, 0);
      cardBox.querySelector('.rr2-rx__x').addEventListener('click', function(){ closeRx(); });
      var more = cardBox.querySelector('.rr2-rx__more');
      if(more) more.addEventListener('click', function(){
        var e2 = p.edges[(k + 1) % n], x2 = H.roadEx(e2), s2 = shown(x2.start), p2 = shown(x2.prod);
        showRx(p, e2, p2, s2, x2);
        stepWords(p, e2, s2, p2);
        var b2 = cardBox.querySelector('.rr2-rx__more'); if(b2) try{ b2.focus({ preventScroll: true }); }catch(x){}
      });
      if(!K.reduced()){ cardBox.classList.remove('is-in'); void cardBox.offsetWidth; cardBox.classList.add('is-in'); }
      placeRxCard();
    }
    function closeRx(){
      cardBox.hidden = true; cardBox.innerHTML = ''; cardBox.style.width = '';
      S.road = null; S.travel = null;
      if(L && L.phone) setCam(focusIds(), true);
      paint(); words();
      var b = cardEl[S.at]; if(b) try{ b.focus({ preventScroll: true }); }catch(x){}
    }

    /* ---- the molecule at a station, for one skeleton -----------------------------------------------------
       The family is chosen from the group a road LEAVES and then kept, so the start and the product are two
       molecules of the same carbon skeleton (that is what makes the regiochemistry real). */
    function shown(m){ return { name: m.name, text: m.text, generic: !!m.generic, html: m.f ? H.molHtml(m) : '' }; }

    /* ---- tab 1: one step --------------------------------------------------------------------------------- */
    function tapStation(id){
      hideCue();
      if(S.tab === 'step'){
        if(id === S.at && S.road) { closeRx(); return; }
        S.at = id; S.road = null; S.travel = null;
        cardBox.hidden = true; cardBox.innerHTML = '';
        setCam(focusIds());
        words();
        if(tourApi) tourApi.did('station');
        return;
      }
      // tab 2: first tap is the start, second the target, a third starts again
      if(!S.from || (S.from && S.to)){ S.from = id; S.to = null; S.pick = 0; S.step = 0; }
      else if(id === S.from){ S.from = null; }
      else { S.to = id; S.pick = 0; S.step = 0; }
      S.travel = null;
      setCam(focusIds());
      routeWords();
      syncRouteRow();
      if(tourApi && S.to) tourApi.did('target');
    }
    function tapRoad(p){
      hideCue();
      if(S.tab === 'route'){ return; }
      S.road = p;
      // which reaction of the road: the first the data lists (the card steps through the others); drawn on a
      // molecule that can really take it, with the product it really gives (H.roadEx)
      var e = p.edges[0], rex = H.roadEx(e);
      var startMol = shown(rex.start), prodMol = shown(rex.prod);
      // the molecule travels the road, and the product is only named once it arrives
      cardBox.hidden = true;
      S.travel = { from: p.from, to: p.to, t: 0 };
      cause.el.classList.add('is-wait');
      var t0 = performance.now(), ms = K.reduced() ? 150 : 520;
      cancelAnimationFrame(raf);
      (function tick(now){
        S.travel.t = ease(clamp((now - t0) / ms, 0, 1));
        paint();
        if(S.travel.t < 1) raf = requestAnimationFrame(tick);
        else {
          S.travel = null; paint();
          cause.el.classList.remove('is-wait');
          showRx(p, e, prodMol, startMol, rex);
          S.at = p.to;
          setCam(focusIds());
          stepWords(p, e, startMol, prodMol);
          if(tourApi) tourApi.did('road');
        }
      })(t0);
    }

    /* ---- tab 2: a route ---------------------------------------------------------------------------------- */
    var routeCache = null;
    function route(){
      if(!S.from || !S.to || S.from === S.to) return null;
      var key = S.from + '>' + S.to + '|' + (S.skeleton ? 1 : 0);
      if(!routeCache || routeCache.key !== key){
        var res = R.routes(S.from, S.to, { skeleton: S.skeleton });
        routeCache = { key: key, res: res };
      }
      var res = routeCache.res;
      if(!res.shortest.length) return null;
      /* The routes a real molecule can walk all the way come first (review ochem3, M2), then the rest; a hop is
         every reaction that joins the same two groups, and the one shown is the one the molecule can take. */
      if(!routeCache.walks){
        routeCache.walks = res.shortest.slice(0, 60).map(function(rr, i){ return { r: rr, w: H.routeMols(rr), i: i }; });
        routeCache.walks.sort(function(a, b){ return (b.w.full - a.w.full) || (a.i - b.i); });
      }
      var pickW = routeCache.walks[S.pick % routeCache.walks.length], r = pickW.r, wk = pickW.w;
      return { nodes: r.nodes, count: routeCache.walks.length, len: res.length, walk: wk,
        steps: r.hops.map(function(alts, i){ var e = wk.edges[i] || alts[0];
          return { from: r.nodes[i], to: r.nodes[i + 1], e: e, alts: alts, tag: H.edgeTag(e), mol: wk.mols[i + 1], w: wk.w[i], by: wk.by[i] }; }) };
    }
    function syncRouteRow(){
      var r = route();
      routeRow.hidden = S.tab !== 'route';
      if(S.tab !== 'route') return;
      if(!prog){
        prog = K.progress({ label: 'Step of the route', min: 0, max: 1, step: 1, value: 0,
          valuetext: function(v){ var rr = route(); if(!rr) return 'No route yet'; return v === 0 ? 'Start: ' + H.nodeName(rr.nodes[0])
            : 'Step ' + v + ' of ' + rr.steps.length + ': ' + rr.steps[v - 1].tag + ', ' + H.lc(H.nodeName(rr.nodes[v])); },
          onInput: function(v){ goStep(v); } });
        routeRow.appendChild(prog.el);
        skelBtn = mk('button', 'tchip rr2-skel'); skelBtn.type = 'button';
        skelBtn.addEventListener('click', function(){ S.skeleton = !S.skeleton; routeCache = null; S.step = 0; S.pick = 0; setCam(focusIds()); routeWords(); syncRouteRow(); });
        nextBtn = mk('button', 'tchip rr2-next'); nextBtn.type = 'button'; nextBtn.textContent = 'Another route';
        nextBtn.addEventListener('click', function(){ S.pick++; S.step = 0; setCam(focusIds()); routeWords(); syncRouteRow(); });
        var row = mk('div', 'rr2-rsets'); row.appendChild(skelBtn); row.appendChild(nextBtn); routeRow.appendChild(row);
      }
      skelBtn.textContent = S.skeleton ? 'Keeping the carbon skeleton' : 'Any route, skeleton may change';
      skelBtn.setAttribute('aria-pressed', String(S.skeleton));
      nextBtn.hidden = !(r && r.count > 1);
      prog.el.hidden = !r;
      if(r){
        prog.input.max = String(r.steps.length);
        prog.value(Math.min(S.step, r.steps.length));
        prog.marks(r.steps.map(function(x, i){ return i + 1; }));
        prog.name(S.step === 0 ? 'Start: ' + H.nodeName(r.nodes[0]) : 'Step ' + S.step + ' of ' + r.steps.length);
      }
      paint();
    }
    function goStep(v){
      var r = route(); if(!r) return;
      v = clamp(v, 0, r.steps.length);
      if(v === S.step) return;
      var up = v > S.step, stp = r.steps[up ? v - 1 : S.step - 1];
      S.step = v;
      if(!stp){ paint(); routeWords(); return; }
      cause.el.classList.add('is-wait');
      S.travel = { from: up ? stp.from : stp.to, to: up ? stp.to : stp.from, t: 0 };
      var t0 = performance.now(), ms = K.reduced() ? 140 : 440;
      cancelAnimationFrame(raf);
      (function tick(now){
        S.travel.t = ease(clamp((now - t0) / ms, 0, 1));
        paint();
        if(S.travel.t < 1) raf = requestAnimationFrame(tick);
        else { S.travel = null; paint(); cause.el.classList.remove('is-wait'); routeWords(); syncRouteRow(); }
      })(t0);
    }

    /* ---- the words: the cause line, always from what is drawn now ---------------------------------------- */
    function stepWords(p, e, startMol, prodMol){
      var parts = [{ t: H.edgeTag(e), role: 'rx' }];
      var w = H.shortWhy(e);
      if(w) parts.push({ t: w, role: 'how' });
      parts.push({ t: prodMol.name, role: 'prod' });
      cause.set(parts);
      say(e.name + ': ' + startMol.name + ' with ' + H.rxText(e) + ' gives ' + prodMol.name + '. ' + (H.why(e) || ''));
    }
    function words(){
      if(S.tab !== 'step') return routeWords();
      var n = D.node(S.at), out = roadsFrom(S.at).length;
      cause.set([{ t: GN[S.at] || n.name, role: 'here' }, { t: out + ' roads out', role: 'rx' }, { t: 'tap one', role: 'how' }]);
      say((GN[S.at] || n.name) + ': ' + out + ' roads out. Tap a reagent to see the reaction drawn.');
    }
    function routeWords(){
      if(S.tab !== 'route') return;
      if(!S.from){ cause.set([{ t: 'Tap a start', role: 'here' }, { t: 'then a target', role: 'prod' }]); say('Tap the group you start from, then the group you want.'); return; }
      if(!S.to){ cause.set([{ t: 'Start: ' + (GN[S.from] || H.nodeName(S.from)), role: 'here' }, { t: 'now tap a target', role: 'prod' }]); say('Start at ' + H.nodeName(S.from) + '. Now tap the group you want.'); return; }
      var r = route();
      if(!r){
        cause.set([{ t: 'No route', role: 'how' }, { t: S.skeleton ? 'keeping the skeleton' : 'in this course', role: 'rx' }]);
        say('No route from ' + H.lc(H.nodeName(S.from)) + ' to ' + H.lc(H.nodeName(S.to)) + (S.skeleton ? ' that keeps the carbon skeleton.' : ' in this course.'));
        return;
      }
      if(S.step === 0){
        cause.set([{ t: r.walk.mols[0].generic ? (GN[S.from] || H.nodeName(S.from)) : r.walk.mols[0].name, role: 'here' }, { t: r.steps.length + (r.steps.length === 1 ? ' step' : ' steps'), role: 'rx' },
          { t: GN[S.to] || H.nodeName(S.to), role: 'prod' }]);
        say(H.nodeName(S.from) + ' to ' + H.lc(H.nodeName(S.to)) + ' in ' + r.steps.length + (r.steps.length === 1 ? ' step' : ' steps') + '. Slide the bar to walk it.');
      } else {
        var st = r.steps[S.step - 1], m = st.mol;
        var parts = [{ t: st.tag, role: 'rx' }];
        var w = H.shortWhy(st.e);
        if(w) parts.push({ t: w, role: 'how' });
        parts.push({ t: m.name, role: 'prod' });
        cause.set(parts, 'Step ' + S.step + ' of ' + r.steps.length + ':');
        say('Step ' + S.step + ': ' + (S.step === 1 ? r.walk.mols[0].name + ', ' : '') + st.e.name + ' with ' + H.rxText(st.e) + (st.w ? ' (here ' + st.w + ')' : '') + ' gives ' + m.name + '.');
        if(S.step === r.steps.length) setTimeout(function(){ if(S.step === r.steps.length && S.tab === 'route') cause.take(TAKE); }, 1500);
      }
    }
    function setAt(r, i){
      var set = R.patternsOf(r.nodes[0]);
      for(var j = 0; j < i; j++) set = R.through(r.steps[j].e, set);
      return set;
    }
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- tabs, zoom, keys -------------------------------------------------------------------------------- */
    function setTab(v){
      S.tab = v; S.road = null; S.travel = null;
      cardBox.hidden = true; cardBox.innerHTML = '';
      cancelAnimationFrame(raf);
      if(v === 'route' && !S.from){ S.from = null; S.to = null; }
      routeRow.hidden = v !== 'route';
      setCam(focusIds());
      syncRouteRow();
      if(v === 'step') words(); else routeWords();
      showCue();
    }
    zoomBtn.addEventListener('click', function(){ S.whole = !S.whole; hideCue(); setCam(focusIds()); });
    box.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !cardBox.hidden){ e.preventDefault(); closeRx(); } });

    /* ---- the one first-visit cue ------------------------------------------------------------------------- */
    function showCue(){
      if(cue || !L || !cam) return;
      /* The one first-visit cue, at the group you are standing on, on the side where its bubble covers no card,
         no reagent pill and no name. */
      var txt = S.tab === 'step' ? 'Tap a reagent on a road' : 'Tap a start, then a target';
      var bw = Math.min(L.W - 24, txt.length * 8.2 + 64), bh = L.W < 520 ? 74 : 46;
      function at0(){
        var q = pos(S.tab === 'step' ? S.at : (S.from || 'alcohol-2'));
        if(!q || !cam) return null;
        return toScreen(q.x, q.y);
      }
      function rectFor(side, c, hw, hh){
        if(side === 'right') return { l: c[0] + hw + 30, t: c[1] - bh / 2, r: c[0] + hw + 30 + bw, b: c[1] + bh / 2 };
        if(side === 'left') return { l: c[0] - hw - 30 - bw, t: c[1] - bh / 2, r: c[0] - hw - 30, b: c[1] + bh / 2 };
        if(side === 'below') return { l: c[0] - bw / 2, t: c[1] + hh + 30, r: c[0] + bw / 2, b: c[1] + hh + 30 + bh };
        return { l: c[0] - bw / 2, t: c[1] - hh - 30 - bh, r: c[0] + bw / 2, b: c[1] - hh - 30 };
      }
      var c0 = at0();
      if(!c0) return;
      var hw = L.cw * L.sx * cam.k * 0.75, hh = L.ch * L.sx * cam.k * 0.75, best = null;
      ['right', 'left', 'below', 'above'].forEach(function(side){
        var r = rectFor(side, c0, hw, hh), over = 0;
        if(r.l < 4 || r.r > L.W - 4 || r.t < 4 || r.b > L.H - 4) over += 1e6;
        Object.keys(cardBoxes).forEach(function(id){
          var q = cardBoxes[id], ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
          if(ox > 0 && oy > 0) over += ox * oy;
        });
        Object.keys(pillEl).forEach(function(k){
          var e = pillEl[k], x = parseFloat(e.style.left), y = parseFloat(e.style.top), w = e.offsetWidth || 80, h = e.offsetHeight || 20;
          var q = { l: x - w / 2, t: y - h / 2, r: x + w / 2, b: y + h / 2 };
          var ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
          if(ox > 0 && oy > 0) over += ox * oy;
        });
        if(!best || over < best.over) best = { over: over, side: side };
      });
      var sides = ['right', 'left', 'below', 'above'].sort(function(a, c){ return scoreOf(a) - scoreOf(c); });
      function scoreOf(sd){ var r = rectFor(sd, c0, hw, hh), over = 0;
        if(r.l < 4 || r.r > L.W - 4 || r.t < 4 || r.b > L.H - 4) over += 1e6;
        Object.keys(cardBoxes).forEach(function(id){ var q = cardBoxes[id];
          var ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
          if(ox > 0 && oy > 0) over += ox * oy; });
        Object.keys(pillEl).forEach(function(k){ var e = pillEl[k], x = parseFloat(e.style.left), y = parseFloat(e.style.top);
          var w2 = e.offsetWidth || 80, h2 = e.offsetHeight || 20, q = { l: x - w2 / 2, t: y - h2 / 2, r: x + w2 / 2, b: y + h2 / 2 };
          var ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
          if(ox > 0 && oy > 0) over += ox * oy; });
        return over;
      }
      var order = ['right', 'left', 'below', 'above'].sort(function(a, c){ return scoreOf(a) - scoreOf(c); });
      var side = order[0] || best.side;
      // nowhere beside the card is clear (a crowded part of the map): the cue goes to the emptiest corner
      var corner = null;
      if(best.over > 0){
        [['below', 0.2, 0.9], ['below', 0.5, 0.9], ['below', 0.8, 0.9], ['above', 0.2, 0.08], ['above', 0.5, 0.08], ['above', 0.8, 0.08],
         ['right', 0.04, 0.5], ['left', 0.96, 0.5], ['below', 0.12, 0.72], ['below', 0.88, 0.72]].forEach(function(c){
          var cx = L.W * c[1], cy = L.H * c[2], r = rectFor(c[0], [cx, cy], 0, 0), over = 0;
          if(r.l < 4 || r.r > L.W - 4 || r.t < 4 || r.b > L.H - 4) over += 1e6;
          Object.keys(cardBoxes).forEach(function(id){
            var q = cardBoxes[id], ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
            if(ox > 0 && oy > 0) over += ox * oy;
          });
          Object.keys(pillEl).forEach(function(k){
            var e = pillEl[k], x = parseFloat(e.style.left), y = parseFloat(e.style.top), w2 = e.offsetWidth || 80, h2 = e.offsetHeight || 20;
            var q = { l: x - w2 / 2, t: y - h2 / 2, r: x + w2 / 2, b: y + h2 / 2 };
            var ox = Math.min(r.r, q.r) - Math.max(r.l, q.l), oy = Math.min(r.b, q.b) - Math.max(r.t, q.t);
            if(ox > 0 && oy > 0) over += ox * oy;
          });
          if(over < best.over && (!corner || over < corner.over)) corner = { over: over, side: c[0], x: cx, y: cy };
        });
      }
      if(corner){
        cue = K.cue(layer, { key: 'ochem-rr-' + S.tab, text: txt, side: corner.side, at: function(){ return [corner.x, corner.y]; } });
        if(!cue.show()) cue = null;
        else if(covers()) { cue.hide(false); cue = null; } else return;
      }
      /* Shown, then measured: a cue that really covers a card, a reagent or a name moves to the next side, and
         with nowhere clear it is not shown at all (it is a nicety, never something in the way). */
      var sideList = order.concat(['below', 'above', 'right', 'left']);
      var corners = [['below', 0.2, 0.86], ['below', 0.5, 0.86], ['below', 0.8, 0.86], ['above', 0.2, 0.12],
        ['above', 0.5, 0.12], ['above', 0.8, 0.12]];
      for(var si = 0; si < sideList.length; si++){
        (function(sd){
          if(cue) return;
          var c2 = K.cue(layer, { key: 'ochem-rr-' + S.tab, text: txt, side: sd,
            at: function(){
              var c = at0();
              if(!c) return [0, 0];
              var w2 = L.cw * L.sx * cam.k * 0.75, h2 = L.ch * L.sx * cam.k * 0.75;
              return sd === 'right' ? [c[0] + w2, c[1]] : sd === 'left' ? [c[0] - w2, c[1]]
                : sd === 'below' ? [c[0], c[1] + h2] : [c[0], c[1] - h2];
            } });
          if(!c2.show()) return;
          cue = c2;
          if(covers()){ cue.hide(false); cue = null; }
        })(sideList[si]);
      }
      // nowhere beside the group is clear: the corners of the picture, in turn
      for(var ci = 0; ci < corners.length && !cue; ci++){
        (function(c){
          var c3 = K.cue(layer, { key: 'ochem-rr-' + S.tab, text: txt, side: c[0],
            at: function(){ return [L.W * c[1], L.H * c[2]]; } });
          if(!c3.show()) return;
          cue = c3;
          if(covers()){ cue.hide(false); cue = null; }
        })(corners[ci]);
      }
      /* The map can be full at every one of those (a phone on a crowded group). Then the cue sits along the foot
         of the picture: it may lie over the edge of a group card, but never over a reagent, which is what it
         names, and it goes for good at the first tap. */
      if(!cue){
        var shortTxt = S.tab === 'step' ? 'Tap a reagent' : 'Tap a start';
        var spots = [[0.5, 0.985, 'above'], [0.26, 0.985, 'above'], [0.74, 0.985, 'above'],
          [0.5, 0.015, 'below'], [0.26, 0.015, 'below'], [0.74, 0.015, 'below']];
        for(var fi = 0; fi < spots.length && !cue; fi++){
          (function(sp){
            var c4 = K.cue(layer, { key: 'ochem-rr-' + S.tab, text: shortTxt, side: sp[2],
              at: function(){ return [L.W * sp[0], L.H * sp[1]]; } });
            if(!c4.show()) return;
            cue = c4;
            if(covers()){ cue.hide(false); cue = null; }
          })(spots[fi]);
        }
      }
    }
    // what the cue's bubble really covers, measured once it is on the picture
    function covers(){
      var b = layer.el.querySelector('.tk2-cue');
      if(!b) return false;
      var a = b.getBoundingClientRect(), host = box.getBoundingClientRect();
      if(a.left < host.left - 1 || a.right > host.right + 1 || a.top < host.top - 1 || a.bottom > host.bottom + 1) return true;
      return [].slice.call(box.querySelectorAll('.rr2-card, .rr2-pill')).some(function(e){
        if(!e.getClientRects().length) return false;
        var x = e.getBoundingClientRect();
        return !(a.right <= x.left || x.right <= a.left || a.bottom <= x.top || x.bottom <= a.top);
      });
    }
    function coversPill(){
      var b = layer.el.querySelector('.tk2-cue');
      if(!b) return false;
      var a = b.getBoundingClientRect();
      return [].slice.call(box.querySelectorAll('.rr2-pill')).some(function(e){
        if(!e.getClientRects().length) return false;
        var x = e.getBoundingClientRect();
        return !(a.right <= x.left || x.right <= a.left || a.bottom <= x.top || x.bottom <= a.top);
      });
    }
    function hideCue(){ if(cue){ cue.hide(true); cue = null; } }
    function hideCueQuiet(){ if(cue){ cue.hide(false); cue = null; } }
    function tour(){
      if(!tourApi) tourApi = K.tour({ key: 'ochem-rr-tour', label: 'Show me how', steps: [
        { id: 'station', text: 'Tap a group to stand on it.', target: function(){ return cardEl[S.at] || box; } },
        { id: 'road', text: 'Its roads out light up. Tap a reagent.', target: function(){ var k = Object.keys(pillEl)[0]; return pillEl[k] || box; } },
        { id: 'route', text: '"A route" joins any two groups and walks the chain.', target: function(){ return tabs.el; } }
      ] });
      tourApi.start(true);
    }

    /* ---- what the picture shows now (the sweep checks the words against it) ------------------------------- */
    stage.rrState = function(){
      var r = route();
      return { tab: S.tab, at: S.at, from: S.from, to: S.to, whole: S.whole, step: S.step,
        road: S.road ? S.road.from + '>' + S.road.to : null,
        rxOpen: !cardBox.hidden, cards: Object.keys(cardEl).length, cardPx: cam ? cardPx() : 0,
        pills: Object.keys(pillEl).length, routeLen: r ? r.steps.length : 0, routes: r ? r.count : 0,
        cause: cause.text() };
    };
    stage.rrGo = function(o){
      if(o.tab && o.tab !== S.tab){ tabs.value(o.tab); setTab(o.tab); }
      if(o.whole !== undefined && o.whole !== S.whole){ S.whole = !!o.whole; setCam(focusIds(), true); }
      if(o.at) tapStation(o.at);
      if(o.from){ S.from = o.from; S.to = o.to || null; S.pick = 0; S.step = 0; routeCache = null; setCam(focusIds(), true); routeWords(); syncRouteRow(); }
      if(o.road){ var pr = o.road.split('>'); var p = roadOf(pr[0], pr[1]); if(p) tapRoad(p); }
      if(o.step !== undefined) goStep(o.step);
    };

    if(window.ResizeObserver) new ResizeObserver(function(){ if(!stage.hidden && box.clientWidth) layout(); }).observe(box);
    else window.addEventListener('resize', layout);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(L) layout(); });

    /* ---- Plan a route (Test yourself) uses the same map ------------------------------------------------- */
    function setPlan(pz){
      S.pz = pz;
      if(!pz) return;
      var ids = [pz.from, pz.to, pz.at].concat(pz.steps.map(function(st){ return st.to; }));
      setCam(ids, !cam);
      paint();
    }
    function travel(from, to){
      if(!L || !cam || from === to) return;
      if(!geo(from, to)) { paint(); return; }
      cancelAnimationFrame(raf);
      S.travel = { from: from, to: to, t: 0 };
      var t0 = performance.now(), ms = K.reduced() ? 140 : 460;
      (function tick(now){
        S.travel.t = ease(clamp((now - t0) / ms, 0, 1));
        paint();
        if(S.travel.t < 1) raf = requestAnimationFrame(tick);
        else { S.travel = null; paint(); }
      })(t0);
    }

    return {
      stage: stage, test: test, head: head,
      start: function(){ layout(); words(); syncRouteRow(); showCue(); },
      go: stage.rrGo,
      state: stage.rrState,
      plan: function(pz){ setPlan(pz); },
      travel: travel,
      show: function(mode, p){
        var q = mode === 'quiz', plan = q && p === 'plan';
        S.mode = plan ? 'plan' : 'explore';
        S.road = null;
        cardBox.hidden = true; cardBox.innerHTML = '';
        // Plan a route keeps the map: it IS the picture there. The other parts draw their own question.
        ex.hidden = q && !plan;
        head.el.hidden = q; tabs.el.hidden = q; lines.hidden = q;
        routeRow.hidden = q || S.tab !== 'route';
        test.hidden = !q || plan;
        stage.setAttribute('data-mode', q ? (plan ? 'plan' : 'quiz') : 'explore');
        cancelAnimationFrame(raf); cancelAnimationFrame(camRaf);
        S.travel = null;
        cause.el.classList.remove('is-wait');
        if(q){ hideCueQuiet(); if(tourApi) tourApi.stop(); }
        if(plan){ layout(); }
        else if(!q){ layout(); if(S.tab === 'step') words(); else routeWords(); }
        else paint();
      }
    };
  };
})();
