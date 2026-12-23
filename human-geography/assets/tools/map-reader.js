/* Map reader page (docs/aphug-spec.md section 6; tools v2: docs/tools-v2-aphug-map-reader-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit); the model is
   ApHugMath.mapReader (human-geography/assets/tools/math/map-reader.js), the content
   human-geography/data/tools/map-reader.json.
   EXPLORE (explore() below), three tabs, one idea each:
     Map types: Country A (invented) drawn large with one invented data set; six map cards pinned beside it
       (reference, choropleth, dot density, graduated symbol, isoline, cartogram). Tap a card: the map changes into
       that kind (dots gather, shades fill, circles grow from each province, lines close around the capital, squares grow out of
       each province), its legend and one line on what that kind hides.
     Projections: the world (Natural Earth outlines) on four projections (Mercator, Robinson, Gall-Peters, a polar
       azimuthal map). Tap a card: every outline glides to its new place. Equal ground circles, Greenland and Africa
       and the shortest route from London to Los Angeles show what each keeps and what it stretches.
     Class breaks: Country A's choropleth with its legend drawn as a bar of the eight values; drag the three breaks
       and the provinces change shade. Even widths, Equal counts and Totals are quiet switches beside it.
   Every word on the picture and in the cause line is read from what is drawn at that moment.
   TEST YOURSELF: ApHugTools.drill over generate() (record ids map-reader:<context>:<step>). */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath;
  if(!T || !M || !M.mapReader) return;
  var R = M.mapReader, nf = R.nf, B0 = window.ApHugBase || '../';
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function studioOf(el){ var s = window.LevlStudio && window.LevlStudio.get(); var root = document.getElementById('app'); return s && root && root.getAttribute('data-studio') && root.contains(el) ? s : null; }

  /* ---------------------------------------------- loading the maps */
  var baseP = {};
  function lib(){ return window.ApHugMap ? Promise.resolve() : Promise.reject(new Error('hug-map.js')); }
  function bases(ids){
    return lib().then(function(){
      return Promise.all(ids.map(function(id){
        if(!baseP[id]) baseP[id] = fetch(B0 + 'figures/base/' + id + '.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(b){ var o = {}; o[id] = b; R.setBases(o); return b; });
        return baseP[id];
      }));
    });
  }

  /* ---------------------------------------------- one map, as HTML (Test yourself) */
  function mapHtml(spec, o){
    o = o || {};
    var MAP = window.ApHugMap, B = R.base(spec.base), svg = MAP.svg(spec, B).replace(/<\?xml[^>]*\?>\s*/, '').replace(/ width="\d+" height="\d+"/, '');
    var over = MAP.overlay(spec, B).filter(function(x){ return x.x != null; }).map(function(x){ return '<span class="hug-map-' + x.kind + (x.low ? ' is-low' : '') + '" style="left:' + x.x + '%;top:' + x.y + '%">' + esc(x.text) + '</span>'; }).join('');
    var src = spec.invented ? 'Invented data for practice.' : spec.source ? 'Source: ' + esc(spec.source) + '.' : '';
    return '<figure class="hug-map hug-mr-map" data-render="' + esc(spec.render) + '" style="--hug-mr-ar:' + (B.width / B.height).toFixed(3) + '">' + (o.title ? '<p class="hug-mr-maptitle">' + esc(o.title) + '</p>' : '') + '<div class="hug-map-pic">' + svg +
      (over ? '<div class="hug-map-over" aria-hidden="true">' + over + '</div>' : '') + '</div>' + MAP.legendHtml(spec, B) +
      '<figcaption class="hug-small">' + (src ? '<span class="hug-src">' + src + '</span> ' : '') + '<span class="hug-border-note">' + esc(MAP.note(B)) + '</span>' + (B.invented ? '' : ' <span class="hug-base-src">Base map: Natural Earth.</span>') + '</figcaption></figure>';
  }
  function cartoHtml(c, title){
    var L = R.LETTERS.concat(['G', 'H']);
    var sq = c.squares.map(function(q){ return '<rect class="hug-mr-sq" x="' + (q.x - q.s / 2).toFixed(1) + '" y="' + (q.y - q.s / 2).toFixed(1) + '" width="' + q.s.toFixed(1) + '" height="' + q.s.toFixed(1) + '" rx="4"/>'; }).join('');
    var over = c.squares.map(function(q, i){ return '<span class="hug-mr-sql" style="left:' + (100 * q.x / c.width).toFixed(2) + '%;top:' + (100 * q.y / c.height).toFixed(2) + '%">' + L[i] + '</span>'; }).join('');
    var key = c.squares.map(function(q, i){ return '<li><b>' + L[i] + '</b> ' + esc(q.name) + '</li>'; }).join('');
    return '<figure class="hug-map hug-mr-map hug-mr-carto" data-render="cartogram" style="--hug-mr-ar:1.5"><div class="hug-map-pic"><svg viewBox="0 0 ' + c.width + ' ' + c.height + '" role="img" aria-label="Cartogram of Country A: each province is a square sized by its number of people">' +
      '<rect width="' + c.width + '" height="' + c.height + '" fill="#FFFFFF"/>' + sq + '</svg><div class="hug-map-over" aria-hidden="true">' + over + '</div></div>' +
      '<div class="hug-legend"><p class="hug-lg-title">' + esc(title || 'People in each province (invented)') + '</p><ul class="hug-mr-ckey">' + key + '</ul><p class="hug-small">Square area shows the number of people. Shapes and positions are not true.</p></div>' +
      '<figcaption class="hug-small"><span class="hug-src">Invented data for practice.</span> <span class="hug-border-note">' + esc(window.ApHugMap.INVENTED_NOTE) + '</span></figcaption></figure>';
  }

  T.mount('map-reader', function(app, data){
    T.kit2(app, { slug: 'map-reader',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ============================================================ EXPLORE (tools v2) */
  var TYPES = ['reference', 'choropleth', 'dot', 'symbol', 'isoline', 'cartogram'];
  var SHORT = { reference: 'Reference', choropleth: 'Choropleth', dot: 'Dot density', symbol: 'Graduated symbol', isoline: 'Isoline', cartogram: 'Cartogram' };
  var SHOWS = { reference: 'where places are', choropleth: 'people per km²', dot: 'where people live', symbol: 'people per province', isoline: 'travel time', cartogram: 'people per province' };
  var HIDES = { reference: 'how many people live anywhere', choropleth: 'differences inside a province', dot: 'people per km²: dots only count', symbol: 'the spread inside a province', isoline: 'the exact value between lines', cartogram: 'true shape and area' };
  var HIDE_SHORT = { reference: 'any amounts', choropleth: 'differences inside', dot: 'people per km²', symbol: 'the spread inside', isoline: 'values between lines', cartogram: 'true shape and area' };
  var PROJ = ['mercator', 'robinson', 'peters', 'azimuthal'];
  var SHORTN = { north: 'Hills', northeast: 'Lakes', east: 'Plains', capital: 'Capital', west: 'Uplands', central: 'Valley', south: 'Forest', coast: 'Coast' };
  var PURPOSE = { types: 'One data set, drawn six ways, shows six things', proj: 'Every flat map stretches the round Earth somewhere', breaks: 'Where you cut the classes changes the story' };

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var st = { tab: 'types', type: 'choropleth', proj: 'mercator', breaks: null, totals: false, take: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'types' || q0 === 'proj' || q0 === 'breaks') st.tab = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, onScreen = false, ready = false, EL = {}, busyUntil = 0, raf = 0, tour = null, LS = null;
    var DATA = null, SPEC = {}, CART = null, ISO = null;
    var stage = document.createElement('div'); stage.className = 'mrx';
    var tabs = K.tabs({ label: 'Map reader', value: st.tab, big: true, items: [{ value: 'types', label: 'Map types' }, { value: 'proj', label: 'Projections' }, { value: 'breaks', label: 'Class breaks', short: 'Breaks' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'mrx-scene';
    sceneBox.innerHTML = '<svg class="mrx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map reader picture" data-ls-text="keep"><defs><clipPath id="mrx-clip"><rect x="0" y="0" width="10" height="10"/></clipPath></defs><g class="mrx-bg"></g><g class="mrx-mid"></g></svg>' + TYPES.map(function(t){ return '<svg class="mrx-svg mrx-layer mrx-kind is-' + t + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" opacity="0"></svg>'; }).join('') + '<canvas class="mrx-cv" aria-hidden="true"></canvas><svg class="mrx-svg mrx-layer mrx-topsvg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ls-text="keep"><g class="mrx-top"></g></svg><div class="mrx-fade" aria-hidden="true"></div><p class="mrx-load">Loading the map…</p>';
    stage.appendChild(sceneBox);
    // layers of one size: the paper, the map and its cards; one layer per kind of map (a change of kind fades whole
    // layers, which the browser does cheaply); the canvas for gliding outlines; the words on top
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.mrx-bg'), gMid = svg.querySelector('.mrx-mid'), gTop = sceneBox.querySelector('.mrx-top'), fade = sceneBox.querySelector('.mrx-fade'), clipR = svg.querySelector('#mrx-clip rect');
    var KL = {}; [].forEach.call(sceneBox.querySelectorAll('svg.mrx-kind'), function(e){ KL[[].filter.call(e.classList, function(c){ return c.indexOf('is-') === 0; })[0].slice(3)] = e; });
    var ALL = [svg].concat([].slice.call(sceneBox.querySelectorAll('svg.mrx-layer')));
    var layer = K.layer(sceneBox);
    var cardsEl = document.createElement('div'); cardsEl.className = 'mrx-cards'; cardsEl.setAttribute('role', 'group'); layer.el.appendChild(cardsEl);
    var togEl = document.createElement('div'); togEl.className = 'mrx-togs'; togEl.setAttribute('role', 'group'); togEl.setAttribute('aria-label', 'Class breaks: presets and the data');
    togEl.innerHTML = '<button type="button" data-t="even">Even widths</button><button type="button" data-t="count">Equal counts</button><button type="button" data-t="totals" aria-pressed="false">Totals</button>';
    layer.el.appendChild(togEl);
    var lines = document.createElement('div'); lines.className = 'mrx-lines';
    var cause = K.cause({ label: 'What the map shows' });
    lines.appendChild(cause.el);
    // the takeaway sits UNDER the cause line (review 2026-12-23): the kit's take() would replace the line, so a second
    // cause element carries the takeaway alone
    var takeLine = K.cause({ label: 'Takeaway' }); takeLine.el.classList.add('mrx-take'); takeLine.el.hidden = true; lines.appendChild(takeLine.el);
    function takeShow(t){ if(t){ takeLine.take(t); takeLine.el.hidden = false; } else takeLine.el.hidden = true; }
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec mrx-ref';
    var NS = 'http://www.w3.org/2000/svg';
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function TX(x, y, t, cls, anchor, size){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function free(b, boxes){ return boxes.every(function(o){ return b[2] + 4 <= o[0] || o[2] + 4 <= b[0] || b[3] + 4 <= o[1] || o[3] + 4 <= b[1]; }); }
    // A pill at (x, y), moved to the first free spot of a few tries; boxes collects every placed box.
    function pill(x, y, t, fs, cls, boxes, tries){
      var w = tw(t, fs, 900) + 14, h = fs + 10, spots = tries || [[0, 0]], b = null, x0, y0;
      for(var i = 0; i < spots.length; i++){ x0 = clamp(x + spots[i][0] - w / 2, 4, G.W - w - 4); y0 = clamp(y + spots[i][1] - h / 2, 4, G.H - h - 4); b = [x0, y0, x0 + w, y0 + h]; if(!boxes || free(b, boxes)) break; if(i === spots.length - 1) return ''; }
      if(boxes) boxes.push(b);
      return '<g class="mrx-pill ' + (cls || '') + '"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(h / 2) + '"/>' + TX(x0 + w / 2, y0 + h / 2 + fs * 0.36, t, '', 'middle', fs) + '</g>';
    }
    var AROUND = [[0, 0], [0, -26], [0, 26], [-40, 0], [40, 0], [0, -48], [0, 48], [-60, -24], [60, 24], [60, -24], [-60, 24]];

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 120 : 96; if(phone) return clamp(window.innerHeight - lh - 40, 470, 640); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 24, 430, 720); }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone), wide = W >= 820;
      g.f = g.phone ? { lab: 12, small: 12, pill: 12 } : { lab: 13.5, small: 12.5, pill: 13 };
      var n = st.tab === 'proj' ? 4 : 6;
      if(st.tab === 'breaks'){
        // the map above, the legend bar (the control) under it with room for the handles' tags
        // under the map: the bar's title (and, on a wide screen, the three switches at its right), the bar, the tags
        var low = W < 980, BH = low ? 152 : 112, mh = Math.min(H - BH - 8, (W - 28) * 376 / 517 + 10);
        H = 8 + mh + BH;
        g.map = { x: 10, y: 8, w: W - 20, h: mh };
        g.bar = { x: g.phone ? 28 : 60, y: H - BH + 40, w: W - (g.phone ? 56 : 120) };
        g.togs = low ? { x: 10, y: H - 42, w: Math.min(W - 20, 480), h: 34 } : { x: W - 60 - 3 * 128 - 16, y: H - BH + 2, w: 3 * 128 + 16, h: 30 };
      } else if(wide){
        var cw = st.tab === 'proj' ? 176 : 168;
        g.map = { x: 10, y: 10, w: W - cw - 30, h: H - 20 - (st.tab === 'proj' ? 66 : 0) };
        g.cards = { x: W - cw - 12, y: 10, w: cw, h: (H - 20) / n, col: true };
        if(st.tab === 'proj') g.badges = { x: 10, y: H - 64, w: W - cw - 30, h: 54, cols: 4 };
      } else {
        var rows = n === 6 ? 2 : 1, ch = g.phone ? 70 : 82, bh = st.tab === 'proj' ? (g.phone ? 64 : 56) : 0;
        var mh = Math.min((W - 20) * (st.tab === 'proj' ? 0.62 : 0.68), H - rows * ch - bh - 30);
        g.map = { x: 10, y: 8, w: W - 20, h: mh };
        if(st.tab === 'proj'){ g.badges = { x: 10, y: mh + 14, w: W - 20, h: bh, cols: g.phone ? 2 : 4 }; }
        g.cards = { x: 10, y: mh + 18 + bh, w: (W - 20) / (n / rows), h: ch, col: false, per: n / rows };
        H = g.cards.y + rows * ch + 8;
      }
      g.H = H;
      if(st.tab !== 'proj'){
        // Country A's frame inside the map box (its own units: 600 x 400)
        // Country A's land spans x 48 to 565 and y 6 to 382 in its own units
        var mp = g.map, lh = st.tab === 'types' ? (g.phone ? 62 : 52) : 0, k = Math.min((mp.w - 8) / 517, (mp.h - lh - 6) / 376);
        g.k = k; g.ox = mp.x + (mp.w - 517 * k) / 2 - 48 * k; g.oy = mp.y + 3 - 6 * k;
        g.P = function(x, y){ return [g.ox + x * k, g.oy + y * k]; };
        g.leg = { x: mp.x + 6, y: g.oy + 384 * k, w: mp.w - 12 };
      }
      return g;
    }

    /* ---------------------------------------------------- data (one invented set) */
    var BASE = null, WORLD = null;
    function prep(){
      SPEC = {}; TYPES.forEach(function(t){ SPEC[t] = R.exploreSpec('country-a', t, { seed: 150 }); });
      DATA = SPEC.choropleth.data; CART = SPEC.cartogram.cartogram; ISO = SPEC.isoline.spec.isolines;
      st.breaks = st.breaks || evenBreaks();
    }
    var IDS = ['north', 'northeast', 'east', 'capital', 'west', 'central', 'south', 'coast'];
    function nameOf(id){ var f = BASE.features.filter(function(x){ return x.id === id; })[0]; return f ? f.name : id; }
    function cOf(id){ var f = BASE.features.filter(function(x){ return x.id === id; })[0]; return f.c; }
    function valOf(id){ return st.totals ? DATA.people[id] / 1000 : DATA.density[id]; }
    function maxV(){ return st.totals ? 800 : 80; }
    function evenBreaks(){ var m = maxV(); return [m / 4, m / 2, 3 * m / 4]; }
    function countBreaks(){ var v = IDS.map(valOf).sort(function(a, b){ return a - b; }), out = []; [2, 4, 6].forEach(function(i){ out.push(Math.round((v[i - 1] + v[i]) / 2 * 10) / 10); }); return out; }
    function classOf(v){ var b = st.breaks; return v < b[0] ? 0 : v < b[1] ? 1 : v < b[2] ? 2 : 3; }
    function unitW(){ return st.totals ? 'thousand people' : 'people per km²'; }
    function fmtV(v){ return st.totals ? nf(Math.round(v)) : nf(Math.round(v)); }

    /* ---------------------------------------------------- controls */
    var handles = [0, 1, 2].map(function(i){
      return K.handle(layer, { key: 'aphug-mr-break', label: 'Class break ' + (i + 1) + ': drag along the legend bar', value: 20 * (i + 1), min: 0, max: 800, step: 1, chip: false, // no chip: the cue above the bar says it (the chip covered the first value at 390 px)
        at: function(v){ if(!G || !G.bar) return [0, 0]; return [G.bar.x + G.bar.w * v / maxV(), G.bar.y + 14]; },
        pick: function(x){ if(!G || !G.bar) return null; return limitB(i, (x - G.bar.x) / G.bar.w * maxV()); },
        dir: function(){ return 0; },
        keys: function(v, key, shift){ var s = (st.totals ? 10 : 1) * (shift ? 10 : 1), d = { ArrowRight: s, ArrowUp: s, ArrowLeft: -s, ArrowDown: -s }[key]; if(d == null) return undefined; return limitB(i, v + d); },
        valuetext: function(v){ return 'Break at ' + fmtV(v) + ' ' + unitW(); },
        tag: function(v){ return fmtV(v); }, tagSide: function(){ return 'down'; },
        bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
        onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('break'); st.breaks[i] = limitB(i, v); st.take = false; paintBreaks(true); },
        onEnd: function(){ paintBreaks(); } });
    });
    function limitB(i, v){ var b = st.breaks, m = maxV(), gap = m / 40, lo = i ? b[i - 1] + gap : gap, hi = i < 2 ? b[i + 1] - gap : m - gap; return Math.round(clamp(v, lo, hi) * (st.totals ? 0.1 : 1)) / (st.totals ? 0.1 : 1); }
    cardsEl.addEventListener('click', function(e){
      var b = e.target.closest('.mrx-card'); if(!b) return; hideCue(true);
      var v = b.getAttribute('data-v');
      if(st.tab === 'types'){ if(v === st.type) return; tourDid('card'); var from = st.type; st.type = v; st.take = false; morphType(from, v); }
      else { if(v === st.proj) return; tourDid('card'); var p0 = st.proj; st.proj = v; st.take = false; morphProj(p0, v); }
    });
    togEl.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('togs');
      var t = b.getAttribute('data-t');
      if(t === 'totals'){ var f = st.breaks.map(function(x){ return x / maxV(); }); st.totals = !st.totals; st.breaks = f.map(function(x){ return Math.round(x * maxV() * (st.totals ? 0.1 : 1)) / (st.totals ? 0.1 : 1); }); b.setAttribute('aria-pressed', String(st.totals)); st.take = st.totals; xfade(); }
      else { st.breaks = t === 'even' ? evenBreaks() : countBreaks(); st.take = false; }
      handles.forEach(function(h, i){ h.value(st.breaks[i]); });
      animBreaks();
    });
    var cueT = K.cue(layer, { key: 'aphug-mr-card', text: 'Tap a map type', side: 'left', at: function(){ if(!G || !G.cards) return [0, 0]; var c = G.cards; return c.col ? [c.x - 6, c.y + c.h * 0.5] : [c.x + c.w * 1.5, c.y - 4]; } });
    // on a narrow screen the cue lies over the first row of cards' drawings, pointing at the first card (never over a name)
    function rowCue(){ if(!G || !G.cards) return [0, 0]; var c = G.cards; return [c.x + 4, c.y + 5 + (c.h - 6 - G.f.small - 14) / 2]; }
    var cueTU = K.cue(layer, { key: 'aphug-mr-card', text: 'Tap a map type', side: 'right', at: rowCue });
    var cueP = K.cue(layer, { key: 'aphug-mr-card', text: 'Tap a projection', side: 'left', at: function(){ if(!G || !G.cards) return [0, 0]; var c = G.cards; return [c.x - 6, c.y + c.h * 0.5]; } });
    var cuePU = K.cue(layer, { key: 'aphug-mr-card', text: 'Tap a projection', side: 'right', at: rowCue });
    // above the bar (review 2026-12-23: beside the first knob it covered the knob's value at 390 px)
    var cueB = K.cue(layer, { key: 'aphug-mr-card', text: 'Drag a break', side: 'above', at: function(){ if(!G || !G.bar) return [0, 0]; return [G.bar.x + G.bar.w * st.breaks[0] / maxV(), G.bar.y - 26]; } });
    var CUES = [cueT, cueTU, cueP, cuePU, cueB];
    var cue = { active: function(){ return CUES.some(function(c){ return c.active(); }); }, place: function(){ CUES.forEach(function(c){ if(c.active()) c.place(); }); },
      show: function(){ var col = G && G.cards && G.cards.col; return (st.tab === 'breaks' ? cueB : st.tab === 'proj' ? (col ? cueP : cuePU) : (col ? cueT : cueTU)).show(); }, hide: function(u){ CUES.forEach(function(c){ if(c.active()) c.hide(u); }); } };
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    function xfade(){ if(K.reduced()) return; fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function setTab(v){
      stopAnim(); var had = cue.active(); hideCue(false);
      st.tab = v; st.take = false; head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cue.show();
    }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; busyUntil = 0; }
    function anim(ms, step, done){
      stopAnim();
      if(K.reduced()){ xfade(); step(1); if(done) done(); return; }
      var t0 = 0; busyUntil = performance.now() + ms + 100;
      function fr(ts){ if(!t0) t0 = ts; var t = clamp((ts - t0) / ms, 0, 1), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; step(e); if(t < 1) raf = requestAnimationFrame(fr); else { raf = 0; busyUntil = 0; if(done) done(); } }
      raf = requestAnimationFrame(fr);
    }

    /* ---------------------------------------------------- Country A, drawn */
    function countryA(cls){
      var g = G, SC = BASE.scenery || {}, land = BASE.features.map(function(f){ return '<path data-id="' + f.id + '" d="' + f.d + '"/>'; }).join('');
      // the sea fades out away from the coast (review 2026-12-23: it was a straight-edged block), and no
      // neighbors' border stubs (with no neighbor drawn, the stub stuck out of the top left corner)
      return '<g transform="translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + g.k.toFixed(5) + ')"><radialGradient id="mrx-seag" cx="300" cy="200" r="330" gradientUnits="userSpaceOnUse"><stop offset="0.62" stop-color="#fff"/><stop offset="0.9" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="mrx-seam" maskUnits="userSpaceOnUse" x="-40" y="-40" width="680" height="480"><rect x="-40" y="-40" width="680" height="480" fill="url(#mrx-seag)"/></mask><path class="mrx-sea" mask="url(#mrx-seam)" d="' + SC.sea + '"/>' +
        '<g class="mrx-prov ' + (cls || '') + '">' + land + '</g></g>';
    }
    function scenery(){
      var g = G, SC = BASE.scenery || {};
      return '<g transform="translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + g.k.toFixed(5) + ')" class="mrx-scen">' + (SC.rivers || []).map(function(d){ return '<path class="mrx-river" d="' + d + '"/>'; }).join('') + (SC.lake ? '<path class="mrx-lake" d="' + SC.lake + '"/>' : '') + '</g>';
    }
    function cardsDraw(items){
      var c = G.cards, out = [], kk = layer.scale();
      cardsEl.innerHTML = '';
      items.forEach(function(it, i){
        var x = c.col ? c.x : c.x + c.w * (i % c.per), y = c.col ? c.y + c.h * i : c.y + c.h * Math.floor(i / c.per), w = c.col ? c.w : c.w - 6, h = c.h - 6;
        out.push('<g class="mrx-cardg" data-v="' + it.v + '"><rect class="mrx-cardbg" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="12"/>' + it.art(x + 6, y + 5, w - 12, h - (G.f.small + 14)) + TX(x + w / 2, y + h - 8, it.label, 'mrx-cardl', 'middle', G.f.small) + '</g>');
        var b = document.createElement('button'); b.type = 'button'; b.className = 'mrx-card'; b.setAttribute('data-v', it.v); b.setAttribute('aria-label', it.aria); b.setAttribute('aria-pressed', 'false');
        b.style.left = n1(x * kk) + 'px'; b.style.top = n1(y * kk) + 'px'; b.style.width = n1(w * kk) + 'px'; b.style.height = n1(h * kk) + 'px';
        cardsEl.appendChild(b);
      });
      return out.join('');
    }
    function markCards(v){ [].forEach.call(svg.querySelectorAll('.mrx-cardg'), function(c){ c.classList.toggle('is-sel', c.getAttribute('data-v') === v); }); [].forEach.call(cardsEl.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === v)); }); }
    // the six map kinds as small drawings (inside x, y, w, h)
    function typeArt(t){
      return function(x, y, w, h){
        var cx = x + w / 2, cy = y + h / 2, s = Math.min(w / 2.4, h / 1.6), o = '<g class="mrx-art is-' + t + '">';
        var outline = 'M' + n1(cx - s) + ' ' + n1(cy - s * 0.5) + 'Q' + n1(cx - s * 0.4) + ' ' + n1(cy - s * 0.85) + ' ' + n1(cx + s * 0.2) + ' ' + n1(cy - s * 0.6) + 'L' + n1(cx + s) + ' ' + n1(cy - s * 0.3) + 'L' + n1(cx + s * 0.85) + ' ' + n1(cy + s * 0.55) + 'Q' + n1(cx) + ' ' + n1(cy + s * 0.75) + ' ' + n1(cx - s * 0.8) + ' ' + n1(cy + s * 0.45) + 'Z';
        if(t === 'reference') o += '<path class="a-land" d="' + outline + '"/><path class="a-riv" d="M' + n1(cx - s * 0.7) + ' ' + n1(cy - s * 0.2) + 'Q' + n1(cx) + ' ' + n1(cy + s * 0.2) + ' ' + n1(cx + s * 0.6) + ' ' + n1(cy + s * 0.5) + '"/><path class="a-star" d="' + star(cx + s * 0.1, cy - s * 0.1, s * 0.22) + '"/>';
        else if(t === 'choropleth') o += '<clipPath id="mrx-c-' + n1(x) + '-' + n1(y) + '"><path d="' + outline + '"/></clipPath><g clip-path="url(#mrx-c-' + n1(x) + '-' + n1(y) + ')">' + [0, 1, 2, 3].map(function(i){ return '<rect class="a-c' + i + '" x="' + n1(cx - s + i * s / 2) + '" y="' + n1(cy - s) + '" width="' + n1(s / 2 + 1) + '" height="' + n1(2 * s) + '"/>'; }).join('') + '</g><path class="a-edge" d="' + outline + '"/>';
        else if(t === 'dot'){ o += '<path class="a-land" d="' + outline + '"/>'; var pts = [[0.5, -0.2], [0.6, 0], [0.55, 0.2], [0.7, -0.1], [0.4, 0.05], [0.3, -0.3], [0.65, 0.3], [-0.3, 0], [-0.6, -0.2], [0.1, 0.3], [0.75, 0.15], [0.45, -0.4]]; pts.forEach(function(p){ o += '<circle class="a-dot" cx="' + n1(cx + p[0] * s) + '" cy="' + n1(cy + p[1] * s) + '" r="' + n1(Math.max(1.6, s * 0.06)) + '"/>'; }); }
        else if(t === 'symbol') o += '<path class="a-land" d="' + outline + '"/><circle class="a-sym" cx="' + n1(cx + s * 0.45) + '" cy="' + n1(cy) + '" r="' + n1(s * 0.34) + '"/><circle class="a-sym" cx="' + n1(cx - s * 0.35) + '" cy="' + n1(cy - s * 0.1) + '" r="' + n1(s * 0.18) + '"/><circle class="a-sym" cx="' + n1(cx - s * 0.05) + '" cy="' + n1(cy + s * 0.35) + '" r="' + n1(s * 0.11) + '"/>';
        else if(t === 'isoline') o += '<clipPath id="mrx-i-' + n1(x) + '-' + n1(y) + '"><path d="' + outline + '"/></clipPath><path class="a-land" d="' + outline + '"/><g clip-path="url(#mrx-i-' + n1(x) + '-' + n1(y) + ')">' + [0.22, 0.44, 0.66, 0.88].map(function(d){ return '<ellipse class="a-iso" cx="' + n1(cx + s * (0.15 + d * 0.12)) + '" cy="' + n1(cy - s * 0.05) + '" rx="' + n1(d * s) + '" ry="' + n1(d * s * 0.72) + '" fill="none"/>'; }).join('') + '</g><path class="a-star" d="' + star(cx + s * 0.15, cy - s * 0.05, s * 0.16) + '"/>';
        else o += [[-0.55, -0.1, 0.32], [0.1, -0.25, 0.5], [0.6, 0.2, 0.42], [-0.05, 0.4, 0.22]].map(function(q){ return '<rect class="a-sq" x="' + n1(cx + q[0] * s - q[2] * s / 2) + '" y="' + n1(cy + q[1] * s - q[2] * s / 2) + '" width="' + n1(q[2] * s) + '" height="' + n1(q[2] * s) + '" rx="2"/>'; }).join('');
        return o + '</g>';
      };
    }
    function star(cx, cy, r){ var p = []; for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(n1(cx + rr * Math.cos(a)) + ' ' + n1(cy + rr * Math.sin(a))); } return 'M' + p.join('L') + 'Z'; }

    /* ---------------------------------------------------- Map types */
    var DOTCOL = 0;
    function drawTypes(){
      var g = G, f = g.f, out = [];
      gBg.innerHTML = '<rect class="mrx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>' + countryA('') + cardsDraw(TYPES.map(function(t){ return { v: t, label: g.phone && t === 'symbol' ? 'Symbol' : SHORT[t], aria: SHORT[t] + ' map: ' + SHOWS[t], art: typeArt(t) }; }));
      gMid.innerHTML = ''; gTop.innerHTML = ''; EL = {};
      var k = g.k, P = g.P;
      // each kind is its own group, faded in or out by the change
      EL.g = {};
      // only the kind on show is a layer; a change shows the two kinds it fades between
      TYPES.forEach(function(t){ EL.g[t] = KL[t]; KL[t].setAttribute('opacity', t === st.type ? 1 : 0); KL[t].style.display = t === st.type ? '' : 'none'; });
      // reference: names, rivers, the capital
      EL.g.reference.innerHTML = scenery() + (function(){ var c = cOf('capital'), p = P(c[0] + 12, c[1] - 6); return '<path class="mrx-star" d="' + star(p[0], p[1], 7 * Math.max(1, k)) + '"/>'; })();
      // choropleth: provinces shaded by density class
      var dc = SPEC.choropleth.spec.values;
      EL.g.choropleth.innerHTML = '<g transform="translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + k.toFixed(5) + ')">' + BASE.features.map(function(ft){ return '<path class="mrx-ch c' + dc[ft.id] + '" d="' + ft.d + '"/>'; }).join('') + '</g>';
      // dot density: the dots, each 20,000 people
      EL.g.dot.innerHTML = SPEC.dot.spec.dots.points.map(function(q){ var p = P(q[0], q[1]); return '<circle class="mrx-dot" cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1(clamp(2.1 * k, 1.8, 3)) + '"/>'; }).join('');
      // graduated symbols: area proportional to people
      EL.sym = SPEC.symbol.spec.symbols.items.map(function(it){ var c = cOf(it.at), p = P(c[0], c[1]), r = symR(it.value); return { id: it.at, p: p, r: r, v: it.value }; });
      EL.g.symbol.innerHTML = EL.sym.slice().sort(function(a, b){ return b.r - a.r; }).map(function(s){ return '<circle class="mrx-sym" cx="' + n1(s.p[0]) + '" cy="' + n1(s.p[1]) + '" r="' + n1(s.r) + '" style="transform-origin:' + n1(s.p[0]) + 'px ' + n1(s.p[1]) + 'px"/>'; }).join('');
      // isolines: lines of equal travel time, clipped to the land
      clipR.setAttribute('width', g.W); clipR.setAttribute('height', g.H);
      var tf = 'translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + k.toFixed(5) + ')';
      EL.g.isoline.innerHTML = '<clipPath id="mrx-land">' + BASE.features.map(function(ft){ return '<path transform="' + tf + '" d="' + ft.d + '"/>'; }).join('') + '</clipPath><g clip-path="url(#mrx-land)">' +
        ISO.lines.map(function(l){ return '<path class="mrx-iso" pathLength="1" d="M' + l.points.map(function(q){ var p = P(q[0], q[1]); return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'Z"/>'; }).join('') + '</g>' +
        // the capital: travel time is 0 there and rises outward, so the lines close around it
        (function(){ var c = R.CAP_STAR, p = P(c[0], c[1]); return '<path class="mrx-star" d="' + star(p[0], p[1], 7 * Math.max(1, k)) + '"/>'; })();
      // cartogram: squares sized by people, on a plain sheet over the map
      EL.g.cartogram.innerHTML = '<rect class="mrx-sheet" x="' + n1(g.ox + 40 * k) + '" y="' + n1(g.oy) + '" width="' + n1(535 * k) + '" height="' + n1(382 * k) + '" rx="10"/>' + CART.squares.map(function(q){ var p = P(q.x, q.y), c = cOf(q.id), o = P(c[0], c[1]), s = q.s * k; return '<rect class="mrx-sq" x="' + n1(p[0] - s / 2) + '" y="' + n1(p[1] - s / 2) + '" width="' + n1(s) + '" height="' + n1(s) + '" rx="4" data-o="' + n1(o[0] - p[0]) + ' ' + n1(o[1] - p[1]) + '" style="transform-origin:' + n1(p[0]) + 'px ' + n1(p[1]) + 'px"/>'; }).join('');
      EL.labs = mk('g', 'mrx-labs'); gTop.appendChild(EL.labs);
      markCards(st.type);
      labelsTypes();
    }
    function symR(v){ var g = G; return Math.sqrt(v / 744) * 40 * g.k; }
    function legendSwatch(x, y, cls){ return '<rect class="mrx-sw ' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" width="16" height="16" rx="3"/>'; }
    function labelsTypes(){
      var g = G, f = g.f, t = st.type, o = [], boxes = [], P = g.P, k = g.k;
      // the legend under the map
      var lx = g.leg.x, ly = g.leg.y + 6, fs = f.small, items = [];
      if(t === 'reference') items = [['line', 'River'], ['star', 'Capital'], ['edge', 'Province border']];
      else if(t === 'choropleth') items = SPEC.choropleth.spec.classes.map(function(c, i){ return ['c' + i, c]; });
      else if(t === 'dot') items = [['dot', '1 dot = 20,000 people']];
      else if(t === 'symbol') items = [['sym', 'Circle area = people']];
      else if(t === 'isoline') items = [['star', 'Capital'], ['iso', 'Line: hours to the capital']];
      else items = [['sq', 'Square area = people']];
      var title = t === 'choropleth' ? 'People per km² (invented)' : t === 'reference' ? 'Country A (invented)' : t === 'isoline' ? 'Travel time (invented)' : 'People (invented)';
      o.push(TX(lx, ly + fs, title, 'mrx-legt', null, fs)); boxes.push([lx, ly, lx + tw(title, fs, 800), ly + fs + 4]);
      var x = lx, y = ly + fs + 10;
      items.forEach(function(it){
        var w = 22 + tw(it[1], fs, 700) + 14;
        if(x + w > g.leg.x + g.leg.w){ x = lx; y += fs + 10; }
        if(/^c\d/.test(it[0])) o.push(legendSwatch(x, y, 'mrx-ch ' + it[0]));
        else if(it[0] === 'line') o.push('<path class="mrx-river" d="M' + x + ' ' + n1(y + 8) + 'h16"/>');
        else if(it[0] === 'star') o.push('<path class="mrx-star" d="' + star(x + 8, y + 8, 7) + '"/>');
        else if(it[0] === 'edge') o.push('<rect class="mrx-swe" x="' + x + '" y="' + y + '" width="16" height="16" rx="3"/>');
        else if(it[0] === 'dot') o.push('<circle class="mrx-dot" cx="' + (x + 8) + '" cy="' + (y + 8) + '" r="3"/>');
        else if(it[0] === 'sym') o.push('<circle class="mrx-sym" cx="' + (x + 8) + '" cy="' + (y + 8) + '" r="7"/>');
        else if(it[0] === 'iso') o.push('<path class="mrx-iso" d="M' + x + ' ' + n1(y + 8) + 'h16"/>');
        else o.push('<rect class="mrx-sq" x="' + (x + 1) + '" y="' + (y + 1) + '" width="14" height="14" rx="2"/>');
        o.push(TX(x + 22, y + 8 + fs * 0.36, it[1], 'mrx-legi', null, fs)); boxes.push([x, y, x + w - 10, y + 16]);
        x += w;
      });
      // names or values on the map, where they fit
      var spots = [];
      if(t === 'reference') IDS.forEach(function(id){ var c = cOf(id); spots.push([P(c[0], c[1] + 4), nameOf(id), '']); });
      else if(t === 'choropleth') IDS.forEach(function(id){ var c = cOf(id); spots.push([P(c[0], c[1] + 4), nf(Math.round(DATA.density[id])) + (g.phone ? '' : ' per km²'), '']); });
      else if(t === 'symbol') EL.sym.slice().sort(function(a, b){ return b.v - a.v; }).slice(0, 4).forEach(function(s){ spots.push([[s.p[0], s.p[1] + s.r + 12], nf(s.v) + 'k', '']); });
      else if(t === 'isoline') ISO.lines.forEach(function(l){ var q = l.points[Math.round((l.points.length - 1) * l.labelAt)]; if(q){ var p = P(q[0], q[1]); spots.push([p, l.value + ' h', 'is-iso']); } });
      else if(t === 'cartogram') CART.squares.forEach(function(q){ var p = P(q.x, q.y), nm = nameOf(q.id), sh = SHORTN[q.id]; var t2 = tw(nm, f.pill - 0.5, 900) + 18 < q.s * k ? nm : sh; if(tw(t2, f.pill - 0.5, 900) + 16 < q.s * k + 30) spots.push([p, t2, 'is-sq']); });
      // what this kind hides, at the top of the map
      var hide = 'Hides: ' + HIDES[t];
      o.push(pill(g.map.x + g.map.w / 2, g.map.y + 14, hide, f.pill, 'is-hide', boxes));
      spots.forEach(function(s){ o.push(pill(s[0][0], s[0][1], s[1], f.pill - 0.5, s[2], boxes, AROUND)); });
      EL.labs.innerHTML = o.join('');
      cause.set([{ t: g.phone && t === 'symbol' ? 'Symbol' : SHORT[t], role: 'kind' }, { t: SHOWS[t], role: 'show' }, { t: 'hides ' + HIDE_SHORT[t], role: 'hide' }]);
      takeShow(st.take ? 'Pick the kind of map that fits the data: rates on a choropleth, totals with dots or symbols.' : null);
      live.textContent = SHORT[t] + ' map. Shows ' + SHOWS[t] + '. Hides ' + HIDES[t] + '.';
      svg.setAttribute('aria-label', SHORT[t] + ' map of Country A (invented data): it shows ' + SHOWS[t] + ' and hides ' + HIDES[t]);
    }
    var seen = {};
    function morphType(from, to){
      seen[to] = 1;
      EL.labs.innerHTML = ''; markCards(to);
      cause.set([{ t: SHORT[to], role: 'kind' }, { t: 'drawing…', role: 'show' }]);
      var A = EL.g[from], B = EL.g[to]; A.style.display = ''; B.style.display = '';
      var sq = to === 'cartogram' ? [].slice.call(B.querySelectorAll('.mrx-sq')) : [], cir = to === 'symbol' ? [].slice.call(B.querySelectorAll('.mrx-sym')) : [], iso = to === 'isoline' ? [].slice.call(B.querySelectorAll('.mrx-iso')) : [];
      anim(700, function(e){
        A.setAttribute('opacity', n1(1 - e)); B.setAttribute('opacity', to === 'cartogram' || to === 'symbol' || to === 'isoline' ? 1 : n1(e));
        sq.forEach(function(r){ var o = r.getAttribute('data-o').split(' ').map(Number); r.style.transform = 'translate(' + n1(o[0] * (1 - e)) + 'px,' + n1(o[1] * (1 - e)) + 'px) scale(' + (0.15 + 0.85 * e).toFixed(3) + ')'; });
        if(to === 'cartogram') B.querySelector('.mrx-sheet').setAttribute('opacity', n1(e));
        cir.forEach(function(c){ c.style.transform = 'scale(' + e.toFixed(3) + ')'; });
        iso.forEach(function(l){ l.style.strokeDasharray = '1'; l.style.strokeDashoffset = (1 - e).toFixed(3); });
      }, function(){
        TYPES.forEach(function(t){ EL.g[t].setAttribute('opacity', t === to ? 1 : 0); EL.g[t].style.display = t === to ? '' : 'none'; });
        sq.forEach(function(r){ r.style.transform = ''; }); cir.forEach(function(c){ c.style.transform = ''; }); iso.forEach(function(l){ l.style.strokeDasharray = ''; l.style.strokeDashoffset = ''; });
        if(to === 'cartogram') B.querySelector('.mrx-sheet').removeAttribute('opacity');
        st.take = Object.keys(seen).length >= 5;
        labelsTypes();
      });
    }

    /* ---------------------------------------------------- Projections */
    var PP = {};
    function projFrame(pid){
      // each projection fitted to the map box on its own: pixel coordinates for every outline point
      var g = G, mp = g.map, b = R.projBox(pid), F = R.fitBox(b, mp.w, mp.h, 6);
      function px(lon, lat){ var q = F.P(R.project(pid, lon, lat)); return [q[0] + mp.x, q[1] + mp.y]; }
      var W = WORLD.map(function(f){ return f.rings.map(function(q){ return q.map(function(p){ return px(p[0], p[1]); }); }); });
      var tis = R.tissot().map(function(t){ return t.ring.map(function(p){ return px(p[0], p[1]); }); });
      var gr = R.graticule(pid).map(function(l){ return l.map(function(q){ var r = F.P(q); return [r[0] + mp.x, r[1] + mp.y]; }); });
      var rt = R.greatCircle(R.ROUTE.from.at, R.ROUTE.to.at, 40), route = rt.pts.map(function(p){ return px(p[0], p[1]); });
      var clip = pid === 'azimuthal' ? (function(){ var c = px(0, 90), e = px(0, -58); return { cx: c[0], cy: c[1], r: Math.hypot(e[0] - c[0], e[1] - c[1]) }; })() : (function(){ var a = F.P([b[0], b[3]]), z = F.P([b[2], b[1]]); return { x: a[0] + mp.x, y: a[1] + mp.y, w: z[0] - a[0], h: z[1] - a[1] }; })();
      return { W: W, tis: tis, gr: gr, route: route, km: rt.km, clip: clip };
    }
    function D(pts, close){ var s = 'M'; for(var i = 0; i < pts.length; i++){ s += (i ? 'L' : '') + n1(pts[i][0]) + ' ' + n1(pts[i][1]); } return s + (close ? 'Z' : ''); }
    function lerpPts(a, b, e){ var o = new Array(a.length); for(var i = 0; i < a.length; i++) o[i] = [a[i][0] + (b[i][0] - a[i][0]) * e, a[i][1] + (b[i][1] - a[i][1]) * e]; return o; }
    var GREEN = 'greenland', AFR = {};
    function drawProj(){
      var g = G;
      PP = {}; PROJ.forEach(function(p){ PP[p] = projFrame(p); });
      gBg.innerHTML = '<rect class="mrx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>' + cardsDraw(PROJ.map(function(p){ return { v: p, label: R.PROJS[p].short, aria: R.PROJS[p].name + ' projection', art: projArt(p) }; }));
      gMid.innerHTML = ''; gTop.innerHTML = ''; EL = {};
      EL.ocean = mk('path', 'mrx-ocean'); gMid.appendChild(EL.ocean);
      EL.gr = mk('path', 'mrx-grat'); gMid.appendChild(EL.gr);
      EL.land = WORLD.map(function(f){ var cls = f.id === GREEN ? 'mrx-land is-green' : AFR[f.id] ? 'mrx-land is-afr' : 'mrx-land'; var e = mk('path', cls); gMid.appendChild(e); return e; });
      EL.tis = PP.mercator.tis.map(function(){ var e = mk('path', 'mrx-tis'); gMid.appendChild(e); return e; });
      EL.route = mk('path', 'mrx-route'); gMid.appendChild(EL.route);
      EL.ends = mk('g', 'mrx-ends'); gMid.appendChild(EL.ends);
      EL.labs = mk('g', 'mrx-labs'); gTop.appendChild(EL.labs);
      setProj(PP[st.proj], PP[st.proj], 1);
      markCards(st.proj);
      labelsProj();
    }
    /* While the outlines glide, the frames are painted on a canvas under the svg (thousands of points move each frame;
       a canvas path is far cheaper than rebuilding 175 svg paths; it lies over the picture, which shows no words while
     the outlines move); the svg takes over again with the final outlines. */
    var CV = null;
    function W0dpr(){ return G.W > 900 ? 0.6 : G.W > 640 ? 0.8 : 1; }
    function cvFrame(A, B, e){
      var cv = sceneBox.querySelector('.mrx-cv'); if(!cv) return false;
      var dpr = W0dpr(), W = G.W, H = G.H;
      if(!CV || CV.W !== W || CV.H !== H){ cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = '100%'; cv.style.height = '100%'; var cs = getComputedStyle(stage); CV = { W: W, H: H, c: cv.getContext('2d'), land: cs.getPropertyValue('--mr-land').trim(), line: cs.getPropertyValue('--mr-line').trim(), green: cs.getPropertyValue('--mr-green').trim(), afr: cs.getPropertyValue('--mr-afr').trim(), tis: cs.getPropertyValue('--mr-tis').trim(), route: cs.getPropertyValue('--mr-route').trim(), sea: cs.getPropertyValue('--mr-sea').trim(), ink: cs.getPropertyValue('--mr-ink').trim() }; }
      var c = CV.c; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      // no array per point (the glide moves thousands of points a frame; review 2026-12-23, frame time at 1440)
      function ring(a, b, close){ for(var i = 0, n = a.length; i < n; i++){ var p = a[i], q = b[i], x = p[0] + (q[0] - p[0]) * e, y = p[1] + (q[1] - p[1]) * e; if(i) c.lineTo(x, y); else c.moveTo(x, y); } if(close) c.closePath(); }
      c.globalAlpha = 0.35; c.strokeStyle = CV.ink; c.lineWidth = 0.8; c.beginPath(); A.gr.forEach(function(l, i){ ring(l, B.gr[i]); }); c.stroke(); c.globalAlpha = 1;
      [['rest', CV.land], ['afr', 'color-mix'], ['green', 'color-mix']].forEach(function(gp){
        c.beginPath();
        WORLD.forEach(function(f, i){ var g2 = f.id === GREEN ? 'green' : AFR[f.id] ? 'afr' : 'rest'; if(g2 !== gp[0]) return; A.W[i].forEach(function(q, j){ ring(q, B.W[i][j], true); }); });
        c.fillStyle = gp[0] === 'rest' ? CV.land : gp[0] === 'afr' ? CV.afr : CV.green; c.globalAlpha = gp[0] === 'rest' ? 1 : gp[0] === 'afr' ? 0.55 : 0.8; c.fill(); c.globalAlpha = 1;
        // the borders of the other countries are left off while they move (the fill keeps the coasts); the two shaded
        // countries keep their outlines
        if(gp[0] !== 'rest'){ c.strokeStyle = CV.line; c.lineWidth = 0.6; c.stroke(); }
      });
      c.fillStyle = CV.tis; c.globalAlpha = 0.6; c.beginPath(); A.tis.forEach(function(t, i){ ring(t, B.tis[i], true); }); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = CV.route; c.lineWidth = 3; c.beginPath(); ring(A.route, B.route); c.stroke();
      return true;
    }
    function setProj(A, B, e){
      var moving = e > 0 && e < 1 && A !== B, vis = moving ? 'hidden' : '', top = sceneBox.querySelector('.mrx-topsvg');
      if(gMid.style.visibility !== vis){ gMid.style.visibility = vis; top.style.display = moving ? 'none' : ''; }
      if(moving && cvFrame(A, B, e)){ EL.cur = null; return; }
      var cvv = sceneBox.querySelector('.mrx-cv'); if(cvv && CV) CV.c.clearRect(0, 0, CV.W, CV.H);
      var c = e >= 1 ? B.clip : A.clip.r != null && B.clip.r != null ? B.clip : null;
      var ocean = '';
      if(e >= 1 || e <= 0){ var cc = e >= 1 ? B.clip : A.clip; ocean = cc.r != null ? 'M' + n1(cc.cx - cc.r) + ' ' + n1(cc.cy) + 'a' + n1(cc.r) + ' ' + n1(cc.r) + ' 0 1 0 ' + n1(2 * cc.r) + ' 0a' + n1(cc.r) + ' ' + n1(cc.r) + ' 0 1 0 ' + n1(-2 * cc.r) + ' 0Z' : 'M' + n1(cc.x) + ' ' + n1(cc.y) + 'h' + n1(cc.w) + 'v' + n1(cc.h) + 'h' + n1(-cc.w) + 'Z'; }
      EL.ocean.setAttribute('d', ocean);
      EL.gr.setAttribute('d', A.gr.map(function(l, i){ return D(e >= 1 ? B.gr[i] : lerpPts(l, B.gr[i], e)); }).join(''));
      WORLD.forEach(function(f, i){ EL.land[i].setAttribute('d', A.W[i].map(function(q, j){ return D(e >= 1 ? B.W[i][j] : lerpPts(q, B.W[i][j], e), true); }).join('')); });
      EL.tis.forEach(function(el, i){ el.setAttribute('d', D(e >= 1 ? B.tis[i] : lerpPts(A.tis[i], B.tis[i], e), true)); });
      var rt = e >= 1 ? B.route : lerpPts(A.route, B.route, e);
      EL.route.setAttribute('d', D(rt));
      var a = rt[0], z = rt[rt.length - 1];
      EL.ends.innerHTML = '<circle cx="' + n1(a[0]) + '" cy="' + n1(a[1]) + '" r="4.5"/><circle cx="' + n1(z[0]) + '" cy="' + n1(z[1]) + '" r="4.5"/>';
      EL.cur = { W: WORLD.map(function(f, i){ return e >= 1 ? B.W[i] : A.W[i].map(function(q, j){ return lerpPts(q, B.W[i][j], e); }); }), route: rt };
    }
    function areaPx(rings){ var s = 0; rings.forEach(function(q){ var a = 0; for(var i = 0; i < q.length; i++){ var p = q[i], r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } s += Math.abs(a) / 2; }); return s; }
    function measured(){
      // from what is drawn: Greenland's and Africa's drawn areas, the route's bend, circle sizes
      var cur = EL.cur, gA = 0, aA = 0;
      WORLD.forEach(function(f, i){ if(f.id === GREEN) gA += areaPx(cur.W[i]); else if(AFR[f.id]) aA += areaPx(cur.W[i]); });
      var tisA = EL.tis.map(function(el, i){ return 1; });
      return { ratio: aA / gA, bend: R.bend(cur.route) };
    }
    var TRUE_RATIO = 14; // Africa's land area is about 14 times Greenland's (both on Equal Earth, checked in the test)
    function labelsProj(){
      var g = G, f = g.f, P = PP[st.proj], o = [], boxes = [], m = measured(), pr = R.PROJS[st.proj];
      // names by what they label, where they are drawn now
      var gi = WORLD.map(function(x){ return x.id; }).indexOf(GREEN), gB = box(P.W[gi]);
      o.push(pill((gB[0] + gB[2]) / 2, (gB[1] + gB[3]) / 2, 'Greenland', f.pill, 'is-green', boxes, AROUND));
      var ab = [Infinity, Infinity, -Infinity, -Infinity]; WORLD.forEach(function(x, i){ if(AFR[x.id]){ var b = box(P.W[i]); ab = [Math.min(ab[0], b[0]), Math.min(ab[1], b[1]), Math.max(ab[2], b[2]), Math.max(ab[3], b[3])]; } });
      o.push(pill((ab[0] + ab[2]) / 2, (ab[1] + ab[3]) / 2, 'Africa', f.pill, 'is-afr', boxes, AROUND));
      var a = P.route[0], z = P.route[P.route.length - 1];
      o.push(pill(a[0], a[1] - 16, 'London', f.pill - 0.5, 'is-route', boxes, [[0, 0], [30, -6], [-30, -6], [0, 30], [34, 16], [-44, 18], [52, -22], [-52, -24], [0, -40], [62, 30], [-62, 30], [0, 52]]));
      o.push(pill(z[0], z[1] + 16, 'Los Angeles', f.pill - 0.5, 'is-route', boxes, [[0, 0], [0, -32], [-40, 0], [40, 0], [-30, 22], [-50, -30], [50, 30], [0, 44]]));
      // the four badges: what this projection keeps or stretches
      var B = g.badges, keys = [['Area', pr.area], ['Shape', pr.shape], ['Distance', pr.distance], ['Direction', pr.direction]];
      var cw = B.w / B.cols, rh = B.h / Math.ceil(4 / B.cols);
      keys.forEach(function(kv, i){
        var x = B.x + cw * (i % B.cols), y = B.y + rh * Math.floor(i / B.cols), good = /^True/.test(kv[1]);
        var t1 = kv[0] + ': ', fs = f.small;
        o.push('<g class="mrx-badge ' + (good ? 'is-true' : 'is-off') + '"><rect x="' + n1(x + 2) + '" y="' + n1(y + 2) + '" width="' + n1(cw - 4) + '" height="' + n1(rh - 4) + '" rx="9"/>' + '<text x="' + n1(x + 10) + '" y="' + n1(y + rh / 2 + fs * 0.36) + '" style="font-size:' + fs + 'px"><tspan class="mrx-bk">' + esc(t1) + '</tspan><tspan class="mrx-bv">' + esc(fitText(kv[1], cw - 22 - tw(t1, fs, 900), fs)) + '</tspan></text></g>');
      });
      EL.labs.innerHTML = o.join('');
      var r = m.ratio, drawn = r >= 1.95 ? 'Africa drawn ' + nf(Math.round(r)) + '× Greenland' : r >= 1.05 ? 'Africa drawn ' + nf(Math.round(r * 10) / 10, 1) + '× Greenland' : 'Greenland drawn as big as Africa';
      var bendW = m.bend > 0.06 ? 'the shortest route bends' : 'the shortest route is almost straight';
      cause.set([{ t: pr.name, role: 'kind' }, { t: drawn, role: Math.abs(r / TRUE_RATIO - 1) < 0.12 ? 'show' : 'hide' }, { t: 'true: 14×', role: 'show' }, { t: bendW, role: 'route' }]);
      takeShow(st.take ? 'No flat map keeps area, shape, distance and direction all true: choose the projection for the job.' : null);
      live.textContent = pr.name + ' projection. ' + drawn + '; on the ground Africa is about 14 times larger. ' + bendW + '.';
      svg.setAttribute('aria-label', 'The world on a ' + pr.name + ' projection: ' + drawn + ', ' + bendW);
    }
    function fitText(t, w, fs){ if(tw(t, fs, 800) <= w) return t; var s = t; while(s.length > 4 && tw(s + '…', fs, 800) > w) s = s.slice(0, -1); return s.replace(/\s+$/, '') + '…'; }
    function box(rings){ var b = [Infinity, Infinity, -Infinity, -Infinity]; rings.forEach(function(q){ q.forEach(function(p){ b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }); }); return b; }
    var projSeen = {};
    function morphProj(from, to){
      projSeen[to] = 1;
      EL.labs.innerHTML = ''; markCards(to);
      cause.set([{ t: R.PROJS[to].name, role: 'kind' }, { t: 'redrawing…', role: 'show' }]);
      var A = PP[from], B = PP[to];
      anim(900, function(e){ setProj(A, B, e); }, function(){ setProj(B, B, 1); st.take = Object.keys(projSeen).length >= 3; labelsProj(); });
    }
    function projArt(p){
      return function(x, y, w, h){
        var cx = x + w / 2, cy = y + h / 2, s = Math.min(w / 2.3, h / 1.25), o = '<g class="mrx-art is-proj">';
        if(p === 'mercator'){ o += '<rect class="a-sea" x="' + n1(cx - s) + '" y="' + n1(cy - s * 0.6) + '" width="' + n1(2 * s) + '" height="' + n1(1.2 * s) + '"/>'; [-0.6, -0.35, 0, 0.35, 0.6].forEach(function(d){ o += '<path class="a-g" d="M' + n1(cx - s) + ' ' + n1(cy + d * s) + 'h' + n1(2 * s) + '"/>'; }); [-0.5, 0, 0.5].forEach(function(d){ o += '<path class="a-g" d="M' + n1(cx + d * s) + ' ' + n1(cy - s * 0.6) + 'v' + n1(1.2 * s) + '"/>'; }); o += '<circle class="a-t" cx="' + n1(cx - s * 0.5) + '" cy="' + n1(cy - s * 0.42) + '" r="' + n1(s * 0.16) + '"/><circle class="a-t" cx="' + n1(cx + s * 0.45) + '" cy="' + n1(cy + s * 0.05) + '" r="' + n1(s * 0.07) + '"/>'; }
        else if(p === 'robinson'){ o += '<path class="a-sea" d="M' + n1(cx - s * 0.62) + ' ' + n1(cy - s * 0.5) + 'H' + n1(cx + s * 0.62) + 'Q' + n1(cx + s * 1.02) + ' ' + n1(cy) + ' ' + n1(cx + s * 0.62) + ' ' + n1(cy + s * 0.5) + 'H' + n1(cx - s * 0.62) + 'Q' + n1(cx - s * 1.02) + ' ' + n1(cy) + ' ' + n1(cx - s * 0.62) + ' ' + n1(cy - s * 0.5) + 'Z"/>'; [-0.25, 0, 0.25].forEach(function(d){ o += '<path class="a-g" d="M' + n1(cx - s * 0.9) + ' ' + n1(cy + d * s) + 'h' + n1(1.8 * s) + '"/>'; }); o += '<path class="a-g" d="M' + n1(cx) + ' ' + n1(cy - s * 0.5) + 'v' + n1(s) + '"/><ellipse class="a-t" cx="' + n1(cx - s * 0.4) + '" cy="' + n1(cy - s * 0.3) + '" rx="' + n1(s * 0.11) + '" ry="' + n1(s * 0.09) + '"/>'; }
        else if(p === 'peters'){ o += '<rect class="a-sea" x="' + n1(cx - s * 0.75) + '" y="' + n1(cy - s * 0.55) + '" width="' + n1(1.5 * s) + '" height="' + n1(1.1 * s) + '"/>'; [-0.4, -0.15, 0.15, 0.4].forEach(function(d){ o += '<path class="a-g" d="M' + n1(cx - s * 0.75) + ' ' + n1(cy + d * s) + 'h' + n1(1.5 * s) + '"/>'; }); o += '<ellipse class="a-t" cx="' + n1(cx - s * 0.35) + '" cy="' + n1(cy - s * 0.42) + '" rx="' + n1(s * 0.18) + '" ry="' + n1(s * 0.06) + '"/><ellipse class="a-t" cx="' + n1(cx + s * 0.3) + '" cy="' + n1(cy + s * 0.05) + '" rx="' + n1(s * 0.07) + '" ry="' + n1(s * 0.14) + '"/>'; }
        else { var rr = s * 0.6; o += '<circle class="a-sea" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(rr) + '"/><circle class="a-g" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(rr * 0.5) + '"/>'; [0, 60, 120].forEach(function(a){ var t = a * Math.PI / 180; o += '<path class="a-g" d="M' + n1(cx - rr * Math.cos(t)) + ' ' + n1(cy - rr * Math.sin(t)) + 'L' + n1(cx + rr * Math.cos(t)) + ' ' + n1(cy + rr * Math.sin(t)) + '"/>'; }); o += '<circle class="a-pole" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="2.5"/>'; }
        return o + '</g>';
      };
    }

    /* ---------------------------------------------------- Class breaks */
    function drawBreaks(){
      var g = G;
      gBg.innerHTML = '<rect class="mrx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>' + countryA('');
      cardsEl.innerHTML = '';
      var k = g.k;
      gMid.innerHTML = '<g transform="translate(' + n1(g.ox) + ' ' + n1(g.oy) + ') scale(' + k.toFixed(5) + ')">' + BASE.features.map(function(ft){ return '<path class="mrx-ch" data-id="' + ft.id + '" d="' + ft.d + '"/>'; }).join('') + '</g><g class="mrx-bar"></g>';
      gTop.innerHTML = ''; EL = { prov: {}, bar: gMid.querySelector('.mrx-bar'), labs: mk('g', 'mrx-labs') }; gTop.appendChild(EL.labs);
      [].forEach.call(gMid.querySelectorAll('.mrx-ch'), function(p){ EL.prov[p.getAttribute('data-id')] = p; });
      var tg = g.togs, kk = layer.scale(), bw = (tg.w - 16) / 3;
      [].forEach.call(togEl.children, function(b, i){ b.style.left = n1((tg.x + i * (bw + 8)) * kk) + 'px'; b.style.top = n1(tg.y * kk) + 'px'; b.style.width = n1(bw * kk) + 'px'; b.style.height = n1(tg.h * kk) + 'px'; });
      handles.forEach(function(h, i){ h.value(st.breaks[i]); h.place(); });
      paintBreaks();
    }
    // the shades change by a CSS fill transition (0.35 s); labels wait for it to end
    function animBreaks(){ stopAnim(); paintBreaks(true); if(K.reduced()){ paintBreaks(); return; } busyUntil = performance.now() + 420; setTimeout(function(){ if(st.tab === 'breaks' && performance.now() >= busyUntil - 5){ busyUntil = 0; paintBreaks(); } }, 420); }
    function paintBreaks(moving){
      var g = G, f = g.f, b = st.breaks, B = g.bar, o = [], boxes = [], m = maxV(), counts = [0, 0, 0, 0];
      IDS.forEach(function(id){ var c = classOf(valOf(id)); counts[c]++; var e = EL.prov[id]; e.setAttribute('class', 'mrx-ch c' + c); e.setAttribute('data-c', c); });
      // the bar: four class bands between the breaks, a tick for every province at its value
      var x = function(v){ return B.x + B.w * v / m; }, ys = B.y;
      var bands = [0, b[0], b[1], b[2], m];
      for(var i = 0; i < 4; i++) o.push('<rect class="mrx-band mrx-ch c' + i + '" x="' + n1(x(bands[i])) + '" y="' + n1(ys) + '" width="' + n1(x(bands[i + 1]) - x(bands[i])) + '" height="28"/>');
      o.push('<rect class="mrx-barline" x="' + n1(B.x) + '" y="' + n1(ys) + '" width="' + n1(B.w) + '" height="28" rx="3"/>');
      IDS.slice().sort(function(p, q){ return valOf(p) - valOf(q); }).forEach(function(id){ var v = valOf(id), px = x(v); o.push('<path class="mrx-tick" d="M' + n1(px) + ' ' + n1(ys - 6) + 'v34"/><circle class="mrx-tickd" cx="' + n1(px) + '" cy="' + n1(ys - 9) + '" r="4"/>'); });
      o.push(TX(B.x - 4, ys - 24, (st.totals ? 'Total people (invented), thousands' : 'People per km² (invented)') + ': one tick per province', 'mrx-legt', null, f.small));
      o.push(TX(B.x - 6, ys + 14 + f.small * 0.36, '0', 'mrx-legi', 'end', f.small), TX(B.x + B.w + 6, ys + 14 + f.small * 0.36, nf(m), 'mrx-legi', null, f.small));
      EL.bar.innerHTML = o.join('');
      if(moving){ EL.labs.innerHTML = ''; } else {
        var lab = [], top = IDS.filter(function(id){ return classOf(valOf(id)) === 3; });
        IDS.forEach(function(id){ var c = cOf(id), p = g.P(c[0], c[1] + 4); lab.push(pill(p[0], p[1], fmtV(valOf(id)), f.pill - 0.5, '', boxes, AROUND)); });
        if(st.totals) lab.push(pill(g.map.x + g.map.w / 2, g.map.y + 14, 'Totals: big provinces look high', f.pill, 'is-hide', boxes, [[0, 0], [0, 24]]));
        EL.labs.innerHTML = lab.join('');
      }
      var topN = counts[3], names = IDS.filter(function(id){ return classOf(valOf(id)) === 3; }).map(nameOf);
      var bw = 'Breaks ' + b.map(function(v){ return fmtV(v); }).join(' · ');
      cause.set([{ t: bw, role: 'kind' }, { t: counts.join(', ') + ' per shade', role: 'show' }, { t: topN === 1 ? 'top: ' + names[0] : topN ? 'top: ' + topN + ' provinces' : 'top: none', role: 'hide' }], st.totals ? 'Totals:' : '');
      takeShow(st.take ? 'A choropleth of totals makes big provinces look high. Shade a rate, and put totals on a dot or symbol map.' : null);
      live.textContent = bw + ' ' + unitW() + '. Provinces in each shade, light to dark: ' + counts.join(', ') + '.';
      svg.setAttribute('aria-label', 'Choropleth of Country A (invented): ' + live.textContent);
      if(!moving) handles.forEach(function(h, i){ h.value(st.breaks[i]); h.place(); });
    }

    /* ---------------------------------------------------- layout */
    function layoutNow(force){
      if(!BASE || !WORLD) return;
      var W = Math.round(sceneBox.clientWidth); if(W < 200) return;
      var oldTab = G && G.tab;
      if(!force && W === lastW && G && G.tab === st.tab && Math.abs(availH(W <= 640) - lastH) < 8) return;
      stopAnim();
      G = geo(W); G.tab = st.tab; lastW = W; lastH = availH(W <= 640);
      sceneBox.style.height = G.H + 'px'; ALL.forEach(function(e){ e.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H); });
      if(st.tab !== 'types') TYPES.forEach(function(t){ KL[t].innerHTML = ''; KL[t].setAttribute('opacity', 0); KL[t].style.display = 'none'; });
      cardsEl.hidden = st.tab === 'breaks'; togEl.hidden = st.tab !== 'breaks';
      handles.forEach(function(h){ h.hide(st.tab !== 'breaks'); });
      if(st.tab === 'types') drawTypes(); else if(st.tab === 'proj') drawProj(); else drawBreaks();
      cue.place();
    }
    function refHtml(){
      var hsrc = data.howItWorks || '';
      ref.innerHTML = '<h3 class="ls-title-l">Help and reference</h3><p><button type="button" class="tk2-how mrx-how">Show me how</button></p>' +
        '<h4>Map types</h4><ul><li><b>Reference map</b>: where places are (borders, rivers, cities); no data values.</li><li><b>Choropleth</b>: whole areas shaded by a rate or share (per km², per person, a percent). Never totals: a big area would look high just because it is big.</li><li><b>Dot density</b>: each dot is a set number (here 1 dot = 20,000 people), placed where they are. Shows clusters as counts.</li><li><b>Graduated (proportional) symbol</b>: a circle at each place with its AREA set by the amount. Twice the value is twice the area, not twice the width.</li><li><b>Isoline</b>: lines join places with the same value (elevation, temperature, travel time). Lines close together mean fast change. Between two lines you know only the range.</li><li><b>Cartogram</b>: places redrawn so their size shows the data; shapes and distances are given up.</li></ul>' +
        '<h4>Projections</h4><p>A globe cannot be flattened without stretching. Each projection chooses what to keep:</p><ul><li><b>Mercator</b> (1569): keeps shapes and compass directions (a straight line is a constant compass heading, good for sailing), so area grows toward the poles: Greenland is drawn about as big as Africa, which is about 14 times larger.</li><li><b>Robinson</b> (1963): a compromise for wall maps; area, shape, distance and direction are each a little off, none badly.</li><li><b>Gall-Peters</b>: keeps area (equal-area), so shapes stretch: tall near the equator, squashed near the poles.</li><li><b>Polar azimuthal equidistant</b>: centered on the North Pole; distances and directions from the pole are true, and everything stretches toward the rim.</li></ul><p>The orange circles are all the same size on the ground (1,000 km across): how a projection draws them shows what it stretches (a Tissot indicatrix). The purple line is the shortest route from London to Los Angeles (about ' + nf(R.greatCircle(R.ROUTE.from.at, R.ROUTE.to.at, 4).km) + ' km on a sphere), which crosses Greenland and northern Canada. The course\u2019s other maps use Equal Earth (2018), an equal-area projection.</p>' +
        '<h4>Class breaks</h4><p>A choropleth sorts values into classes. Even widths cut the range into equal steps; equal counts put the same number of places in each class. The breaks you choose decide which places look alike. Always shade a rate; show totals with dots or symbols.</p>' +
        '<h4>What moved</h4><p>Reading the legend, naming a pattern with a place, the limits of each map, maps of the world and of four regions, projections and data at the right scale are practiced in Test yourself.</p>' +
        '<h4>How the maps are made</h4>' + hsrc + '<p class="hug-small">All values for Country A are invented. World outlines: Natural Earth (1:110m); borders are de facto lines and take no position on disputed territory.</p>';
      var how = ref.querySelector('.mrx-how'); if(how) how.addEventListener('click', function(){ startTour(true); });
    }

    /* ---------------------------------------------------- tour */
    function startTour(force){
      if(tour) tour.stop();
      var steps = st.tab === 'breaks' ? [
        { id: 'break', text: 'Drag a break along the legend bar: the provinces on each side change shade.', target: function(){ return handles[0].knob || handles[0].el; } },
        { id: 'togs', text: 'Even widths and Equal counts set the breaks for you. Totals shades the number of people instead.', target: function(){ return togEl; } },
        { id: 'read', text: 'The line under the map counts the provinces in each shade, light to dark.', target: function(){ return cause.el; } }
      ] : [
        { id: 'card', text: st.tab === 'proj' ? 'Tap a projection: every outline slides to where that projection draws it.' : 'Tap a kind of map: the same data are redrawn that way.', target: function(){ return cardsEl.children[1] || cardsEl; } },
        { id: 'look', text: st.tab === 'proj' ? 'The orange circles are all the same size on the ground. Watch how each projection stretches them.' : 'The line at the top of the map says what this kind of map hides.', target: function(){ return sceneBox; } },
        { id: 'read', text: st.tab === 'proj' ? 'The four boxes say what this projection keeps true. The line under the map compares Greenland and Africa.' : 'The line under the map says what this map shows and hides.', target: function(){ return cause.el; } }
      ];
      tour = K.tour({ key: 'aphug-mr-' + st.tab, label: 'Show me how', steps: steps });
      tour.start(force);
    }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- start */
    function begin(){
      Promise.all([bases(['country-a', 'world'])]).then(function(r){
        // Explore glides every outline point on every frame, so it draws a lighter copy of the outlines: a point is kept
        // only when it lies at least 1.1 degrees from the last kept one (the shapes stay; about two thirds of the points go)
        BASE = R.base('country-a'); WORLD = R.worldLL().map(function(f){ return { id: f.id, name: f.name, rings: f.rings.map(function(q){ var out = [q[0]]; for(var i = 1; i < q.length - 1; i++){ var l = out[out.length - 1]; if(Math.abs(q[i][0] - l[0]) + Math.abs(q[i][1] - l[1]) >= 1.1) out.push(q[i]); } out.push(q[q.length - 1]); return out; }).filter(function(q){ return q.length >= 4; }) }; }); R.AFRICA.forEach(function(id){ AFR[id] = 1; });
        prep(); sceneBox.querySelector('.mrx-load').remove(); ready = true;
        layoutNow(true); refHtml();
        if(onScreen) cue.show();
      }).catch(function(e){ try{ console.error(e); }catch(x){} var l = sceneBox.querySelector('.mrx-load'); if(l) l.textContent = 'The maps could not load. Check your connection and reload the page.'; });
    }
    begin();
    var ro = new ResizeObserver(function(){ if(onScreen) layoutNow(false); }); ro.observe(sceneBox);
    window.addEventListener('resize', function(){ if(onScreen) layoutNow(false); });
    refHtml();

    window.__mrx = {
      S: function(){ return JSON.parse(JSON.stringify(st)); }, G: function(){ return ready && G; }, busy: function(){ return !!raf || performance.now() < busyUntil; },
      set: function(o){ stopAnim(); var tab = o.tab && o.tab !== st.tab; Object.keys(o).forEach(function(k){ st[k] = o[k]; }); if(o.totals != null) togEl.querySelector('[data-t="totals"]').setAttribute('aria-pressed', String(st.totals)); if(o.totals != null && !o.breaks) st.breaks = evenBreaks(); if(tab){ tabs.value(st.tab); head.purpose(PURPOSE[st.tab]); } var had = tab && cue.active(); if(had) hideCue(false); layoutNow(true); if(had) cue.show(); },
      measured: function(){ return st.tab === 'proj' ? measured() : null; }, classOf: function(id){ return classOf(valOf(id)); }, valOf: function(id){ return valOf(id); }, ids: IDS, PP: function(){ return PP; }, sym: function(){ return EL.sym; }
    };

    return {
      stage: stage, ref: ref,
      shown: function(m){ onScreen = m === 'explore'; if(!onScreen){ stopAnim(); if(tour) tour.stop(); if(G){ if(st.tab === 'types'){ TYPES.forEach(function(t){ if(EL.g){ EL.g[t].setAttribute('opacity', t === st.type ? 1 : 0); EL.g[t].style.display = t === st.type ? '' : 'none'; } }); } } } else { layoutNow(true); if(ready) cue.show(); } },
      ready: function(s){ LS = s; layoutNow(true); }
    };
  }

  /* ======================================================= TEST YOURSELF */
  function quiz(host, data){
    host.innerHTML = '<p class="bt-loading">Loading the maps…</p>';
    bases(R.basesFor(data.contexts)).then(function(){
      host.innerHTML = '';
      T.drill(host, data, { slug: 'map-reader', noun: 'problem',
        generate: function(r, ctx, type){ return R.generate(r, ctx, type); },
        types: R.TYPES, typeLabel: 'Kind of problem',
        title: function(p){ var t = R.TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Practice problem'; },
        extra: function(el, p){ figure(el, p); },
        onStep: function(s, right, api){ doneLine(host, s, right, api); }
      });
    }).catch(function(e){ try{ console.error(e); }catch(x){} host.innerHTML = '<p class="hug-soon" role="alert">The maps could not load. Check your connection and reload the page.</p>'; });
  }
  function doneLine(host, s, right, api){
    api.firsts = (api.firsts || 0) + (right ? 1 : 0);
    var steps = api.problem.steps, n = steps.length;
    if(s !== steps[n - 1]) return;
    var r = api.firsts, st = studioOf(host);
    api.firsts = 0;
    setTimeout(function(){
      var msg = r === n ? '<b>All ' + n + ' steps right the first time.</b> The worked solution is under Explanation.'
        : '<b>Done: every answer is now in.</b> First tries: ' + r + ' of ' + n + ' right (the misses go to your review queue). The worked solution is under Explanation.';
      if(st){ st.caption(msg, 'quiz'); st.pills([{ html: r + ' of ' + n + ' first try', tone: r === n ? 'good' : 'warn' }], 'left', 'quiz'); }
    }, 0);
  }
  function figure(el, p){
    var g = p.figure, html = '';
    if(g.kind === 'cartogram') html = cartoHtml(g.data, g.title);
    else if(g.kind === 'svg') html = '<figure class="hug-map hug-mr-map hug-mr-projfig">' + g.svg + '<figcaption class="hug-small">' + esc(g.caption || '') + '</figcaption></figure>';
    else if(g.kind === 'maps') html = '<div class="hug-mr-three">' + g.specs.map(function(sp, i){ return mapHtml(sp, { title: 'Map ' + (i + 1) }); }).join('') + '</div>';
    else html = mapHtml(g.spec);
    if(g.table) html += T.dataTable(g.table.cols, g.table.rows, 'Invented data for practice');
    el.innerHTML = '<div class="cd-fig hug-mr-qfig">' + html + '</div>';
  }
})();
