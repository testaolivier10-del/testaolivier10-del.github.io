/* Scale lab page (docs/aphug-spec.md sections 3.3 and 6; tools v2: docs/tools-v2-aphug-scale-lab-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit, assets/course/tool-kit2.js); the
   model is ApHugMath.scaleLab (human-geography/assets/tools/math/scale-lab.js), the content
   human-geography/data/tools/scale-lab.json (served filtered as assets/tool-data/scale-lab.json).

   EXPLORE (free play, nothing graded), two tabs:
     Scale of analysis: one invented data set drawn on real outlines (the world, Natural Earth) and on Country A
       (invented). The knob under the map has four stops, Global, Regional, National, Local: the units split in place
       and each one recolors to its own value (the world's one shade breaks into ten regions; Country A's one shade
       cracks into its eight provinces). The color ramp under the map is also the range line: one dot per unit, at its
       value, in the color it is drawn in, so one dot fans out into many as the units get smaller. "Other data" draws
       a new invented data set.
     Map scale: an invented town and its region drawn to scale. Drag the ratio knob from 1:5,000 to 1:5,000,000: the
       map zooms out on every frame, houses give way to streets, streets to a town patch, the town to a dot; the scale
       bar and the ratio change together and are worked out from the same number.
   Every word on the picture is read from what is drawn at that moment: the cause line and the labels wait for a
   split to finish, and the map scale words name the detail that is actually drawn.
   TEST YOURSELF: ApHugTools.drill over the model's generate() (kinds identify, across, chain, limit, mapscale;
   record ids scale-lab:<context>:<step>); a map drill draws its map on the stage.
   Base maps are fetched once from ../figures/base/. hug-map.js is on the tool page's script list. */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath;
  if(!T || !M || !M.scaleLab || M.scaleLab.stub) return;
  var S = M.scaleLab, esc = T.esc;
  var BASES = {};
  function base(){ return window.ApHugBase || '../'; }

  function loadBases(ids){
    return Promise.all(ids.filter(function(id){ return !BASES[id]; }).map(function(id){
      return fetch(base() + 'figures/base/' + id + '.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(b){ BASES[id] = b; });
    }));
  }

  T.mount('scale-lab', function(app, data){
    var ready = loadBases(['world', 'country-a'].concat(S.REGION_BASES));
    T.kit2(app, { slug: 'scale-lab',
      explore: function(host){ return explore(host, data, ready); },
      quiz: function(host){ ready.then(function(){ quiz(host, data); }); } });
  });

  /* ------------------------------------------------------------ a map (Test yourself) */
  function svgUri(svg){ return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function mapFig(spec, extra){
    var b = BASES[spec.base];
    if(!b || !window.ApHugMap) return '<p class="bt-small">Loading the map…</p>';
    var Mp = window.ApHugMap;
    var over = Mp.overlay(spec, b).filter(function(o){ return o.x != null; }).map(function(o){
      return '<span class="hug-map-' + o.kind + (o.low ? ' is-low' : '') + '" style="left:' + o.x + '%;top:' + o.y + '%">' + esc(o.text) + '</span>';
    }).join('');
    return '<figure class="hug-map hug-sl-map" data-render="' + esc(spec.render) + '"><div class="hug-map-pic"><img src="' + svgUri(Mp.svg(spec, b)) + '" alt="' + esc(spec.label) + '" width="' + b.width + '" height="' + b.height + '" decoding="async">' +
      (over ? '<div class="hug-map-over" aria-hidden="true">' + over + '</div>' : '') + (extra || '') + '</div>' + Mp.legendHtml(spec, b) +
      '<figcaption class="hug-small"><span class="hug-src">Invented data for practice.</span> <span class="hug-border-note">' + esc(Mp.note(b)) + '</span>' + (b.invented ? '' : ' <span class="hug-base-src">Base map: Natural Earth.</span>') + '</figcaption></figure>';
  }

  /* ============================================================ EXPLORE */
  var SCALES = S.SCALES;                       // global, regional, national, local
  var STOP_NAME = ['Global', 'Regional', 'National', 'Local'];
  var UNIT_N = { global: 'the whole world', regional: 'a world region', national: 'one country', local: 'one province' };
  // The color ramp (also the range line): light sand to deep teal; the dark theme uses a darker sand.
  var RAMP_L = [[246, 236, 200], [196, 222, 190], [104, 178, 170], [34, 112, 128], [16, 62, 84]];
  var RAMP_D = [[150, 126, 80], [118, 150, 98], [66, 158, 148], [86, 188, 198], [170, 225, 235]];
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function ramp(v){
    var R = dark() ? RAMP_D : RAMP_L, t = Math.max(0, Math.min(1, v / 100)) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(t)), f = t - i;
    return 'rgb(' + R[i].map(function(c, k){ return Math.round(c + (R[i + 1][k] - c) * f); }).join(',') + ')';
  }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  // Map scale: the notional printed map, 1 cm = 37.8 CSS px (a CSS centimeter), so px per ground meter = 3780 / D.
  var CM = 37.8, DMIN = 5000, DMAX = 5000000;
  function dOf(f){ return Math.exp(Math.log(DMIN) + f * (Math.log(DMAX) - Math.log(DMIN))); }
  function fOf(d){ return (Math.log(d) - Math.log(DMIN)) / (Math.log(DMAX) - Math.log(DMIN)); }
  function niceD(d){ var p = Math.pow(10, Math.floor(Math.log10(d))), m = d / p; return (m < 1.5 ? 1 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10) * p; }
  function sig3(d){ var p = Math.pow(10, Math.floor(Math.log10(d)) - 2); return Math.round(d / p) * p; }
  function dist(m){ return m >= 1000 ? S.km(m / 1000) + ' km' : S.grp(Math.round(m)) + ' m'; }
  /* Detail drawn at a scale: each layer's opacity from px per meter (k). One function, so the words that name the
     detail and the picture read the same number. */
  function lod(k){ return S.lod(k); }
  function showsOf(L){ return S.showsOf(L); }

  function explore(host, data, ready){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var st = { tab: 'analysis', scale: 3, f: fOf(25000), mode: 'explore', take: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'map' || q0 === 'analysis') st.tab = q0; }catch(e){}
    var seed = 7, ds = S.dataset(M.rng(seed), 'walk'), varI = 0;
    var G = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, okBases = false, raf = 0, anim = null, shownF = st.f, fRaf = 0;

    var stage = document.createElement('div'); stage.className = 'slx';
    var tabs = K.tabs({ label: 'Scale lab', value: st.tab, big: true, items: [{ value: 'analysis', label: 'Scale of analysis', short: 'Analysis' }, { value: 'map', label: 'Map scale' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { analysis: 'Smaller units show what an average hides', map: 'A large scale map shows a small area in detail' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'slx-scene';
    sceneBox.innerHTML = '<svg class="slx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Scale lab picture" data-ls-text="keep"><g class="slx-bg"></g><g class="slx-map"></g><g class="slx-top"></g></svg><div class="slx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.slx-bg'), gMap = svg.querySelector('.slx-map'), gTop = svg.querySelector('.slx-top'), fade = sceneBox.querySelector('.slx-fade');
    var layer = K.layer(sceneBox);
    var stopsEl = document.createElement('div'); stopsEl.className = 'slx-stops'; stopsEl.setAttribute('role', 'group'); stopsEl.setAttribute('aria-label', 'Scale of analysis');
    STOP_NAME.forEach(function(n, i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'slx-stop'; b.textContent = n; b.setAttribute('data-i', i); stopsEl.appendChild(b); });
    layer.el.appendChild(stopsEl);
    var other = document.createElement('button'); other.type = 'button'; other.className = 'slx-other'; other.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg><span>Other data</span>';
    other.setAttribute('aria-label', 'Other data: a new invented data set');
    layer.el.appendChild(other);
    var lines = document.createElement('div'); lines.className = 'slx-lines';
    var cause = K.cause({ label: 'What this scale shows' });
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec slx-ref';

    var NS = 'http://www.w3.org/2000/svg';
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pillSvg(x, y, t, fs, cls){ var w = tw(t, fs, 900) + 14, h = fs + 10, x0 = clamp(x - w / 2, 4, G.W - w - 4); return '<g class="slx-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }

    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 100 : 84;
      if(phone) return clamp(window.innerHeight - lh - 40, 520, 640);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 420, 720);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12, small: 11.5, pill: 12.5, big: 22 } : { lab: 13.5, small: 12.5, pill: 13.5, big: 28 };
      // Scale of analysis: title row, the map (as tall as Country A drawn at full width, so no empty bands), the ramp
      // (range line) with its row above, the stop track and its names. The scene is as tall as that content.
      g.mapTop = g.phone ? 80 : 66;
      var below = g.phone ? 176 : 184, mw = W - 24;
      g.mapH = Math.max(150, Math.min(H - g.mapTop - below, mw * 400 / 600));
      g.map = { x: 12, y: g.mapTop, w: mw, h: g.mapH };
      g.rowY = g.mapTop + g.mapH + 26;
      g.ramp = { x0: g.phone ? 22 : Math.max(48, W * 0.1), x1: g.phone ? W - 22 : Math.min(W - 48, W * 0.9), y: g.rowY + 26, h: 12 };
      g.stopY = g.ramp.y + (g.phone ? 70 : 74);
      g.track = [g.phone ? 46 : Math.max(70, W * 0.16), g.stopY, g.phone ? W - 46 : Math.min(W - 70, W * 0.84), g.stopY];
      g.Ha = g.stopY + 16 + 34 + 10;
      g.Hm = H;
      // Map scale: the map window over most of the stage, the knob under it
      g.win = { x: 10, y: 10, w: W - 20, h: H - (g.phone ? 92 : 96) };
      g.H = st.tab === 'analysis' ? g.Ha : g.Hm;
      g.ztrack = [g.phone ? 34 : Math.max(60, W * 0.14), H - (g.phone ? 40 : 42), g.phone ? W - 34 : Math.min(W - 60, W * 0.86), H - (g.phone ? 40 : 42)];
      return g;
    }

    /* ---------------------------------------------------- controls */
    var scaleKnob = K.drag(layer, { key: 'aphug-sl-units', label: 'Scale of analysis: the size of the unit each value describes', min: 0, max: 3, step: 1, value: st.scale, track: [0, 0, 1, 0], chip: false,
      valuetext: function(v){ return STOP_NAME[v] + ': each value describes ' + UNIT_N[SCALES[v]]; },
      onInput: function(v){ hideCue(true); tourDid('units'); goScale(v); } });
    var zoomKnob = K.drag(layer, { key: 'aphug-sl-zoom', label: 'Map scale: drag to zoom the map out (to a smaller scale) or in (to a larger scale)', min: 0, max: 1, step: 0.005, value: st.f, track: [0, 0, 1, 0], chip: false,
      valuetext: function(f){ var d = dOf(f); return S.ratio(Math.round(niceRatio(d))) + ': 1 cm on the map is ' + dist(niceRatio(d) / 100) + ' on the ground'; },
      tag: function(f){ return S.ratio(Math.round(niceRatio(dOf(f)))); }, tagSide: 'up',
      onInput: function(f){ hideCue(true); tourDid('zoom'); st.f = f; st.take = false; easeF(); },
      onEnd: function(){ st.take = st.f <= 0.001 || st.f >= 0.999; paint(); } });
    // ratios on the knob read as round numbers (1:25,000, not 1:24,817); the map draws that exact ratio
    function niceRatio(d){ var p = Math.pow(10, Math.floor(Math.log10(d))), m = d / p, steps = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10], best = 1; steps.forEach(function(s){ if(Math.abs(Math.log(s / m)) < Math.abs(Math.log(best / m))) best = s; }); return best * p; }
    stopsEl.addEventListener('click', function(e){ var b = e.target.closest('.slx-stop'); if(!b) return; hideCue(true); tourDid('units'); var i = +b.getAttribute('data-i'); scaleKnob.value(i); goScale(i); });
    other.addEventListener('click', function(){ hideCue(true); tourDid('other'); varI = (varI + 1) % S.VARIABLES.length; seed = 8 + Math.floor(Math.random() * 90000); ds = S.dataset(M.rng(seed), S.VARIABLES[varI].id); xfade(); drawnA = ''; settleScale(); });
    // the cue sits on the track beside the knob (never over the names under it or the numbers above): left of the
    // units knob (it starts at Local, the right end), right of the zoom knob (it starts near the large-scale end)
    var cueA = K.cue(layer, { key: 'aphug-sl-units', text: 'Drag to change the scale', side: 'left',
      at: function(){ if(!G || !G.track) return [0, 0]; var t2 = G.track; return [t2[0] + (t2[2] - t2[0]) * st.scale / 3 - 26, t2[1]]; } });
    var cueM = K.cue(layer, { key: 'aphug-sl-units', text: 'Drag to change the scale', side: 'right',
      at: function(){ if(!G || !G.ztrack) return [0, 0]; var t = G.ztrack; return [t[0] + (t[2] - t[0]) * st.f + 26, t[1]]; } });
    // with the units knob in the left half (Global or Regional) the cue sits to its right, so it never runs off the left
    // edge of a phone (review 2026-12-23, should fix 15)
    var cueR = K.cue(layer, { key: 'aphug-sl-units', text: 'Drag the scale', side: 'right',
      at: function(){ if(!G || !G.track) return [0, 0]; var t2 = G.track; return [t2[0] + (t2[2] - t2[0]) * st.scale / 3 + 26, t2[1]]; } });
    var cues = [cueA, cueR, cueM];
    var cue = { active: function(){ return cues.some(function(c){ return c.active(); }); },
      place: function(){ var want = st.tab === 'map' ? cueM : st.scale < 2 ? cueR : cueA, was = cues.filter(function(c){ return c.active(); })[0];
        if(was && was !== want && st.tab !== 'map' && was !== cueM){ was.hide(false); want.show(); }
        cues.forEach(function(c){ if(c.active()) c.place(); }); },
      show: function(){ return (st.tab === 'map' ? cueM : st.scale < 2 ? cueR : cueA).show(); }, hide: function(u){ cues.forEach(function(c){ if(c.active()) c.hide(u); }); } };
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    function setTab(v){
      stopAnim(); var had = cue.active(); st.tab = v; st.take = false; hideCue(false);
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml();
      if(had) cue.show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }

    /* ---------------------------------------------------- Scale of analysis */
    // The units at a scale and their values: { id, name, value } (global and national: one unit)
    function unitsAt(i){
      var sc = SCALES[i];
      if(sc === 'global') return [{ id: 'world', name: 'The world', value: ds.world }];
      if(sc === 'regional') return ds.regions.map(function(g){ return { id: g.id, name: g.name, value: g.value }; });
      if(sc === 'national') return [{ id: 'country-a', name: 'Country A', value: Math.round(ds.national) }];
      return ds.provinces.map(function(p){ return { id: p.id, name: p.name, value: p.value }; });
    }
    function onWorld(i){ return i <= 1; }
    var drawnA = '', EL = {};
    /* cur: what is drawn now. Each unit group's value (world: by region; Country A: by province), the map shown
       (world or Country A, with its opacity), the dots on the ramp. A change animates from the drawn values. */
    var cur = null;
    function targetOf(i){
      var t = { scale: i, world: {}, prov: {}, dots: unitsAt(i).map(function(u){ return { id: u.id, v: u.value }; }) };
      ds.regions.forEach(function(g){ t.world[g.id] = i === 0 ? ds.world : g.value; });
      ds.provinces.forEach(function(p){ t.prov[p.id] = i === 2 ? Math.round(ds.national) : p.value; });
      t.mapA = onWorld(i) ? 0 : 1;
      return t;
    }
    function worldFit(g){ var b = BASES.world, k = Math.min(g.map.w / b.width, g.map.h / b.height); return { k: k, x: g.map.x + (g.map.w - b.width * k) / 2, y: g.map.y + (g.map.h - b.height * k) / 2, w: b.width * k, h: b.height * k }; }
    function aFit(g){ var b = BASES['country-a'], k = Math.min(g.map.w / b.width, g.map.h / b.height); return { k: k, x: g.map.x + (g.map.w - b.width * k) / 2, y: g.map.y + (g.map.h - b.height * k) / 2, w: b.width * k, h: b.height * k }; }
    function drawAnalysisStatic(){
      var g = G, f = g.f, W = g.W;
      gBg.innerHTML = '<rect class="slx-paper" x="0" y="0" width="' + W + '" height="' + g.H + '"/>';
      gMap.innerHTML = ''; gTop.innerHTML = '';
      EL = {};
      // the world: one group per world region, so a region recolors as one unit
      var wb = BASES.world, wf = worldFit(g);
      EL.wf = wf;
      var w = mk('g', 'slx-world'); w.setAttribute('transform', 'translate(' + r1(wf.x) + ' ' + r1(wf.y) + ') scale(' + wf.k.toFixed(5) + ')');
      w.innerHTML = '<rect class="slx-ocean" x="0" y="0" width="' + wb.width + '" height="' + wb.height + '" rx="30"/>';
      EL.reg = {};
      S.REGIONS.forEach(function(rg){ var gr = mk('g', 'slx-reg'); gr.innerHTML = wb.features.filter(function(ft){ return ft.r === rg.id; }).map(function(ft){ return '<path d="' + ft.d + '"/>'; }).join(''); w.appendChild(gr); EL.reg[rg.id] = gr; });
      gMap.appendChild(w); EL.world = w;
      // Country A: the sea, its neighbors, its provinces, rivers, lake, hills
      var ab = BASES['country-a'], af = aFit(g), sc = ab.scenery;
      EL.af = af;
      var a = mk('g', 'slx-ca'); a.setAttribute('transform', 'translate(' + r1(af.x) + ' ' + r1(af.y) + ') scale(' + af.k.toFixed(5) + ')');
      var h = '<rect class="slx-nbr" x="0" y="0" width="' + ab.width + '" height="' + ab.height + '" rx="20"/><path class="slx-sea" d="' + sc.sea + '"/>';
      h += sc.borders.map(function(d){ return '<path class="slx-nbrline" d="' + d + '"/>'; }).join('');
      a.innerHTML = h;
      EL.prov = {};
      ab.features.forEach(function(ft){ var p = mk('path', 'slx-prov', { d: ft.d }); a.appendChild(p); EL.prov[ft.id] = p; });
      var deco = mk('g', 'slx-deco');
      deco.innerHTML = '<path class="slx-lake" d="' + sc.lake + '"/>' + sc.rivers.map(function(d){ return '<path class="slx-river" d="' + d + '"/>'; }).join('') +
        sc.hills.map(function(p){ return '<path class="slx-hill" d="M' + (p[0] - 11) + ' ' + (p[1] + 5) + 'L' + p[0] + ' ' + (p[1] - 8) + 'L' + (p[0] + 11) + ' ' + (p[1] + 5) + '"/>'; }).join('') +
        sc.trees.map(function(p){ return '<circle class="slx-tree" cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>'; }).join('');
      a.appendChild(deco);
      EL.provLines = mk('g', 'slx-provlines'); EL.provLines.innerHTML = ab.features.map(function(ft){ return '<path d="' + ft.d + '"/>'; }).join(''); a.appendChild(EL.provLines);
      gMap.appendChild(a); EL.ca = a;
      // the ramp (the range line) and its axis
      var R = g.ramp, stops = [];
      for(var v = 0; v <= 100; v += 10) stops.push('<stop offset="' + v + '%" stop-color="' + ramp(v) + '"/>');
      var top = '<defs><linearGradient id="slx-rampg" x1="0" x2="1" y1="0" y2="0">' + stops.join('') + '</linearGradient></defs>' +
        '<rect class="slx-ramp" x="' + r1(R.x0) + '" y="' + r1(R.y - R.h / 2) + '" width="' + r1(R.x1 - R.x0) + '" height="' + R.h + '" rx="6" fill="url(#slx-rampg)"/>' +
        [0, 50, 100].map(function(t){ var x = R.x0 + (R.x1 - R.x0) * t / 100; return T_(x, R.y + R.h / 2 + f.small + 5, t + '%', 'slx-tk', t === 0 ? 'start' : t === 100 ? 'end' : 'middle', f.small); }).join('') +
        T_(R.x0, g.rowY + f.small * 0.36, 'Each dot: one value', 'slx-rt', 'start', f.small);
      gBg.insertAdjacentHTML('beforeend', top);
      EL.dots = mk('g', 'slx-dots'); gTop.appendChild(EL.dots);
      EL.span = mk('rect', 'slx-span', { rx: 7 }); EL.dots.appendChild(EL.span);
      EL.title = mk('g', 'slx-title'); gTop.appendChild(EL.title);
      EL.pills = mk('g'); gTop.appendChild(EL.pills);
      EL.dotEls = [];
      scaleKnob.place(g.track);
      placeStops();
    }
    function placeStops(){
      var g = G, k = layer.scale(), t = g.track;
      [].forEach.call(stopsEl.children, function(b, i){ var x = t[0] + (t[2] - t[0]) * i / 3; b.style.left = r1(x * k) + 'px'; b.style.top = r1((t[1] + 16) * k) + 'px'; b.classList.toggle('is-on', i === st.scale); b.setAttribute('aria-pressed', String(i === st.scale)); });
      other.style.left = r1(g.ramp.x1 * k) + 'px'; other.style.top = r1((g.rowY - 18) * k) + 'px';
    }
    function dotX(v){ var R = G.ramp; return R.x0 + (R.x1 - R.x0) * clamp(v, 0, 100) / 100; }
    function paintDrawn(){
      var c = cur, g = G;
      for(var id in EL.reg) EL.reg[id].style.fill = ramp(c.world[id]);
      for(var p in EL.prov) EL.prov[p].style.fill = ramp(c.prov[p]);
      EL.world.style.opacity = String(1 - c.mapA); EL.ca.style.opacity = String(c.mapA);
      EL.world.style.display = c.mapA >= 0.999 ? 'none' : ''; EL.ca.style.display = c.mapA <= 0.001 ? 'none' : '';
      // region borders show only while each region is its own unit; province lines strengthen with the split
      EL.world.classList.toggle('is-one', c.scale === 0);
      EL.provLines.style.opacity = String(c.split == null ? (c.scale === 3 ? 1 : 0.25) : 0.25 + 0.75 * c.split);
      // the dots: one per unit drawn, in its drawn color
      while(EL.dotEls.length < c.dots.length){ var e = mk('circle', 'slx-dot', { r: g.phone ? 7 : 8 }); EL.dots.appendChild(e); EL.dotEls.push(e); }
      var xs = [];
      EL.dotEls.forEach(function(e, i){ var d = c.dots[i]; if(!d){ e.style.display = 'none'; return; } e.style.display = ''; e.style.opacity = d.o == null ? '1' : String(d.o); var x = dotX(d.v); xs.push(x); e.setAttribute('cx', r1(x)); e.setAttribute('cy', r1(g.ramp.y)); e.style.fill = ramp(d.v); });
      var lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs);
      EL.span.setAttribute('x', r1(lo - 10)); EL.span.setAttribute('width', r1(Math.max(20, hi - lo + 20))); EL.span.setAttribute('y', r1(g.ramp.y - 10)); EL.span.setAttribute('height', '20');
      EL.span.style.opacity = c.dots.length > 1 && hi - lo > 4 ? '1' : '0';
    }
    // labels and the cause line: only for a settled picture (they wait for the split)
    function labels(){
      var g = G, f = g.f, i = cur.scale, sc = SCALES[i], units = unitsAt(i), vals = units.map(function(u){ return u.value; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      var title = onWorld(i) ? 'The world' : 'Country A (invented)', sub = ds.name;
      var sub2 = sub + ', invented data', lines2 = [sub2], maxW = g.W - 28;
      if(tw(sub2, f.small, 800) > maxW){ var ws = sub2.split(' '), l1 = ''; while(ws.length && tw((l1 + ' ' + ws[0]).trim(), f.small, 800) <= maxW) l1 = (l1 + ' ' + ws.shift()).trim(); lines2 = [l1, ws.join(' ')]; }
      EL.title.innerHTML = T_(14, g.phone ? 20 : 22, title, 'slx-mt', 'start', f.lab + 1) + lines2.map(function(l, i){ return T_(14, (g.phone ? 20 : 22) + f.lab + 13 + (f.small + 9) * i, l, 'slx-ms', 'start', f.small); }).join('');
      var pl = [];
      if(sc === 'global'){ var wf = EL.wf; pl.push(pillSvg(wf.x + wf.w / 2, wf.y + wf.h * 0.55, 'World ' + S.pct(ds.world), f.pill, 'is-big')); }
      else if(sc === 'national'){ var af = EL.af, c0 = BASES['country-a'].features.filter(function(ft){ return ft.id === 'capital'; })[0].c; pl.push(pillSvg(af.x + c0[0] * af.k, af.y + c0[1] * af.k, 'Country A ' + S.pct(Math.round(ds.national)), f.pill, 'is-big')); }
      else if(sc === 'local'){ var af2 = EL.af; BASES['country-a'].features.forEach(function(ft){ var p = ds.provinces.filter(function(x){ return x.id === ft.id; })[0]; pl.push(pillSvg(af2.x + ft.c[0] * af2.k, af2.y + ft.c[1] * af2.k, S.pct(p.value), f.pill)); }); }
      else { var wf2 = EL.wf, tr = S.top(ds.regions), br = S.bottom(ds.regions);
        // the two pills never touch (review 2026-12-23, should fix 12): the second moves above or below the first
        var pb = [];
        [[tr, 'is-hi'], [br, 'is-lo']].forEach(function(x){ var c = regionC(x[0].id), t = shortReg(x[0].name) + ' ' + S.pct(x[0].value), px = wf2.x + c[0] * wf2.k, py = wf2.y + c[1] * wf2.k, w = tw(t, f.pill, 900) + 14, h = f.pill + 10;
          var bx = function(yy){ var x0 = clamp(px - w / 2, 4, G.W - w - 4); return [x0, yy - h / 2, x0 + w, yy + h / 2]; }, hit = function(b){ return pb.some(function(o){ return !(b[2] + 6 <= o[0] || o[2] + 6 <= b[0] || b[3] + 6 <= o[1] || o[3] + 6 <= b[1]); }); };
          if(hit(bx(py)) && pb.length){ var o = pb[0], down = py >= (o[1] + o[3]) / 2; py = down ? o[3] + 6 + h / 2 : o[1] - 6 - h / 2; }
          pb.push(bx(py)); pl.push(pillSvg(px, py, t, f.pill, x[1])); }); }
      EL.pills.innerHTML = pl.join('');
      EL.pills.classList.remove('is-in'); void EL.pills.getBBox; EL.pills.classList.add('is-in');
      var gap = hi - lo, n = units.length;
      var parts;
      if(sc === 'global') parts = [{ t: 'Global: 1 value', role: 'unit' }, { t: 'world ' + S.pct(lo), role: 'val' }, { t: 'every difference between places hidden', role: 'hide' }];
      else if(sc === 'regional') parts = [{ t: 'Regional: 10 values', role: 'unit' }, { t: S.pct(lo) + ' to ' + S.pct(hi), role: 'val' }, { t: 'countries inside a region hidden', role: 'hide' }];
      else if(sc === 'national') parts = [{ t: 'National: 1 value', role: 'unit' }, { t: 'Country A ' + S.pct(lo), role: 'val' }, { t: 'its provinces hidden', role: 'hide' }];
      else parts = [{ t: 'Local: 8 values', role: 'unit' }, { t: S.pct(lo) + ' to ' + S.pct(hi), role: 'val' }, { t: 'the national ' + S.pct(Math.round(ds.national)) + ' hid a ' + gap + ' point gap', role: 'hide' }];
      if(st.take) cause.take('A pattern at one scale can vanish or appear at another: the national ' + S.pct(Math.round(ds.national)) + ' hid provinces from ' + S.pct(lo) + ' to ' + S.pct(hi) + '.');
      else cause.set(parts);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', (onWorld(i) ? 'World map' : 'Map of Country A, an invented country') + ' at the ' + S.SCALE_WORD[sc] + ' scale: ' + n + (n === 1 ? ' value, ' + S.pct(lo) : ' values from ' + S.pct(lo) + ' to ' + S.pct(hi)) + '. ' + ds.name + ', invented data.');
      cur.labeled = true;
    }
    function shortReg(n){ return ({ 'Latin America and the Caribbean': 'Latin America', 'North Africa and Southwest Asia': 'N. Africa and SW Asia', 'Russia and Central Asia': 'Russia and C. Asia', 'Australia and Oceania': 'Oceania' })[n] || n; }
    var regC = {};
    function regionC(id){
      if(regC[id]) return regC[id];
      // the label sits on the region's largest country, so it is on land
      var fs = BASES.world.features.filter(function(ft){ return ft.r === id; }), best = null, bl = -1;
      fs.forEach(function(ft){ if(ft.d.length > bl){ bl = ft.d.length; best = ft; } });
      return (regC[id] = best ? best.c : [500, 220]);
    }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; if(anim){ cur = anim.to; anim = null; } cancelAnimationFrame(fRaf); fRaf = 0; shownF = st.f; }
    function goScale(i){
      if(!G || !okBases){ st.scale = i; return; }
      if(i === st.scale && !anim) return;
      st.scale = i; st.take = false; placeStops();
      var from = cur, to = targetOf(i);
      // dots: a split fans out from the dot(s) it came from; a change of map fades them
      var same = onWorld(from.scale) === onWorld(i);
      var fromDots = to.dots.map(function(d){
        if(!same) return { id: d.id, v: d.v, o: 0 };
        var src = from.dots.filter(function(x){ return x.id === d.id; })[0] || (from.dots.length === 1 ? from.dots[0] : null);
        if(!src){ var near = from.dots.slice().sort(function(a, b){ return Math.abs(a.v - d.v) - Math.abs(b.v - d.v); })[0]; src = near; }
        return { id: d.id, v: src ? src.v : d.v, o: 1 };
      });
      var oldDots = same ? null : from.dots.map(function(d){ return { id: d.id, v: d.v }; });
      cur.labeled = false; EL.pills.innerHTML = ''; EL.title.classList.add('is-dim');
      if(K.reduced()){ xfade(); cur = to; cur.split = null; paintDrawn(); labels(); EL.title.classList.remove('is-dim'); return; }
      var t0 = 0, dur = same ? 0.75 : 0.85;
      anim = { to: to };
      function step(ts){
        if(!t0) t0 = ts; var t = clamp((ts - t0) / 1000 / dur, 0, 1), e = ease(t);
        var c = { scale: i, world: {}, prov: {}, mapA: from.mapA + (to.mapA - from.mapA) * e, split: null };
        for(var id in to.world) c.world[id] = from.world[id] + (to.world[id] - from.world[id]) * e;
        for(var p in to.prov) c.prov[p] = from.prov[p] + (to.prov[p] - from.prov[p]) * e;
        if(i === 3 || from.scale === 3) c.split = from.scale === 3 && i !== 3 ? 1 - e : i === 3 ? e : null;
        if(same) c.dots = to.dots.map(function(d, k){ return { id: d.id, v: fromDots[k].v + (d.v - fromDots[k].v) * e }; });
        else c.dots = (t < 0.5 ? oldDots.map(function(d){ return { id: d.id, v: d.v, o: 1 - t * 2 }; }) : to.dots.map(function(d){ return { id: d.id, v: d.v, o: (t - 0.5) * 2 }; }));
        cur = c; paintDrawn();
        if(t < 1) raf = requestAnimationFrame(step);
        else { raf = 0; anim = null; cur = to; cur.split = null; paintDrawn(); labels(); EL.title.classList.remove('is-dim'); }
      }
      raf = requestAnimationFrame(step);
    }
    function settleScale(){ if(!G || !okBases) return; stopAnim(); cur = targetOf(st.scale); paintAll(); }

    /* ---------------------------------------------------- Map scale */
    var drawnM = '', ME = {};
    /* The invented town and its region, in ground meters with the town center at 0,0 (x east, y south). Built once:
       a zoom only changes the group's scale and the layers' opacity. */
    function hsh(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
    var LAND = null;
    function land(){
      if(LAND) return LAND;
      var o = { houses: [], blocks: [], streets: [], towns: [] };
      // the town: a street grid 110 m apart inside 1.9 km, a river through it, a park and a school
      var sp = 110, R0 = 1900;
      for(var gx = -17; gx <= 17; gx++) for(var gy = -17; gy <= 17; gy++){
        var cx = gx * sp, cy = gy * sp, d = Math.hypot(cx, cy);
        if(d > R0 * (0.82 + 0.18 * hsh(gx * 31 + gy, 3))) continue;
        if(Math.abs(cy - riverY(cx)) < 80) continue;
        var park = gx >= 1 && gx <= 2 && gy >= -3 && gy <= -2, school = gx === -2 && gy === 1;
        o.blocks.push([cx + 9, cy + 9, sp - 18, sp - 18, park ? 1 : school ? 2 : 0]);
        if(!park && !school && d < 950) for(var h = 0; h < 6; h++){ var hx = cx + 14 + (h % 3) * 28, hy = cy + 16 + Math.floor(h / 3) * 44; o.houses.push([hx, hy, 18 + hsh(gx * 7 + h, gy) * 4, 15]); }
      }
      // the region: other towns (radius m, distance and bearing), highways to them, a lake and the coast
      [[1400, 26000, 0.3], [900, 41000, 2.2], [2600, 88000, 3.6], [700, 18000, 4.6], [1100, 64000, 5.4], [1800, 150000, 1.1], [600, 33000, 1.7], [3400, 240000, 4.1], [1000, 120000, 2.8], [500, 52000, 0.9]].forEach(function(t, i){
        o.towns.push({ x: Math.cos(t[2]) * t[1], y: Math.sin(t[2]) * t[1], r: t[0], name: TOWNS[i] });
      });
      // villages, woods and fields around the town (what a map shows between a street map and a road map)
      o.villages = []; o.woods = []; o.fields = [];
      for(var v = 0; v < 16; v++){ var dv = 3800 + hsh(v, 41) * 13000, av = v / 16 * Math.PI * 2 + hsh(v, 43) * 0.3; o.villages.push({ x: Math.cos(av) * dv, y: Math.sin(av) * dv, r: 260 + hsh(v, 47) * 320 }); }
      for(var wd = 0; wd < 12; wd++){ var dw = 5000 + hsh(wd, 51) * 26000, aw = wd / 12 * Math.PI * 2 + 0.4; o.woods.push({ x: Math.cos(aw) * dw, y: Math.sin(aw) * dw, r: 700 + hsh(wd, 53) * 2200, s: wd + 3 }); }
      for(var fx = -12; fx <= 12; fx++) for(var fy = -12; fy <= 12; fy++){ var fd = Math.hypot(fx, fy) * 1000; if(fd < 2600 || fd > 12500) continue; if(Math.abs(fy * 1000 - riverY(fx * 1000)) < 500) continue; o.fields.push([fx * 1000 - 500, fy * 1000 - 500, (hsh(fx * 13 + fy, 61) * 3) | 0]); }
      LAND = o; return o;
    }
    var TOWNS = ['Millbrook', 'Ashford', 'Port Ellen', 'Fairview', 'Kingsley', 'Westmere', 'Hollin', 'Bayport', 'Stonebridge', 'Linden'];
    function riverY(x){ return 220 * Math.sin(x / 2600) + 0.12 * x; }
    function riverPath(x0, x1, n){ var pts = []; for(var i = 0; i <= n; i++){ var x = x0 + (x1 - x0) * i / n; pts.push(r1(x) + ' ' + r1(riverY(x))); } return 'M' + pts.join(' L'); }
    function drawMapStatic(){
      var g = G, f = g.f, W = g.W, L0 = land(), wn = g.win;
      gBg.innerHTML = '<defs><clipPath id="slx-clip"><rect x="' + wn.x + '" y="' + wn.y + '" width="' + wn.w + '" height="' + wn.h + '" rx="12"/></clipPath></defs><rect class="slx-paper" x="0" y="0" width="' + W + '" height="' + g.H + '"/>';
      gMap.innerHTML = ''; gTop.innerHTML = ''; ME = {};
      var clip = mk('g', '', { 'clip-path': 'url(#slx-clip)' });
      clip.appendChild(mk('rect', 'slx-land', { x: wn.x, y: wn.y, width: wn.w, height: wn.h }));
      var z = mk('g', 'slx-zoom'); ME.z = z;
      var h = [];
      // sea to the east beyond 190 km, a lake to the north, a border line to the west
      h.push('<path class="slx-sea2" d="M190000 -900000 C 175000 -200000, 215000 0, 185000 220000 S 200000 600000, 190000 900000 L 900000 900000 L 900000 -900000 Z"/>');
      h.push('<ellipse class="slx-lake2" cx="-9000" cy="-24000" rx="7000" ry="3800"/>');
      h.push('<path class="slx-border2" d="M-260000 -900000 L -230000 -300000 L -280000 100000 L -240000 900000"/>');
      // the town patch and the other towns' patches (built-up land)
      h.push('<g class="slx-fields">' + L0.fields.map(function(c){ return '<rect x="' + c[0] + '" y="' + c[1] + '" width="940" height="940" class="is-' + c[2] + '"/>'; }).join('') + '</g>');
      h.push('<g class="slx-woods">' + L0.woods.map(function(w){ return '<path d="' + blob(w.x, w.y, w.r, w.s) + '"/>'; }).join('') + '</g>');
      h.push('<g class="slx-patch">' + '<path d="' + blob(0, 0, 2050, 7) + '"/>' + L0.towns.map(function(t, i){ return '<path d="' + blob(t.x, t.y, t.r, i) + '"/>'; }).join('') + L0.villages.map(function(t, i){ return '<path d="' + blob(t.x, t.y, t.r, i + 30) + '"/>'; }).join('') + '</g>');
      ME.patch = null;
      // highways from the town to the others
      // highways leave from the edge of the town (inside it, the street grid is the road map)
      h.push('<g class="slx-roads">' + L0.towns.map(function(t){ var d0 = Math.hypot(t.x, t.y), ux = t.x / d0, uy = t.y / d0, sx = ux * 2100, sy = uy * 2100, mx = t.x * 0.5 + t.y * 0.08, my = t.y * 0.5 - t.x * 0.08; return '<path d="M' + r1(sx) + ' ' + r1(sy) + ' Q' + r1(mx) + ' ' + r1(my) + ' ' + r1(t.x) + ' ' + r1(t.y) + '"/>'; }).join('') + '</g>');
      // the river, as wide as it is (80 m) and as a line once it is too thin to see
      h.push('<path class="slx-riverw" d="' + riverPath(-300000, 190000, 400) + '"/><path class="slx-riverl" d="' + riverPath(-300000, 190000, 400) + '"/>');
      // streets: the grid's lines; blocks; houses
      var st2 = L0.blocks.map(function(b){ return '<rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(b[2]) + '" height="' + r1(b[3]) + '" class="' + (b[4] === 1 ? 'is-park' : b[4] === 2 ? 'is-school' : '') + '"/>'; }).join('');
      h.push('<g class="slx-blocks">' + st2 + '</g>');
      h.push('<g class="slx-houses">' + L0.houses.map(function(o2){ return '<rect x="' + r1(o2[0]) + '" y="' + r1(o2[1]) + '" width="' + r1(o2[2]) + '" height="' + r1(o2[3]) + '" rx="2"/>'; }).join('') + '</g>');
      z.innerHTML = h.join('');
      clip.appendChild(z);
      ME.dots = mk('g', 'slx-tdots'); clip.appendChild(ME.dots);
      gMap.appendChild(clip);
      gMap.appendChild(mk('rect', 'slx-frame', { x: wn.x, y: wn.y, width: wn.w, height: wn.h, rx: 12 }));
      ME.fields = z.querySelector('.slx-fields');
      ME.blocks = z.querySelector('.slx-blocks'); ME.houses = z.querySelector('.slx-houses'); ME.riverw = z.querySelector('.slx-riverw'); ME.riverl = z.querySelector('.slx-riverl'); ME.patchG = z.querySelector('.slx-patch');
      ME.labels = mk('g'); gTop.appendChild(ME.labels);
      ME.bar = mk('g', 'slx-bar'); gTop.appendChild(ME.bar);
      ME.card = mk('g', 'slx-card'); gTop.appendChild(ME.card);
      // the track's two ends
      var t = g.ztrack;
      gTop.insertAdjacentHTML('beforeend', T_(t[0] - 4, t[1] + 30, g.phone ? 'Large scale' : 'Large scale: more detail', 'slx-end is-large', 'start', f.small) + T_(t[2] + 4, t[1] + 30, g.phone ? 'Small scale' : 'Small scale: more area', 'slx-end is-small', 'end', f.small));
      zoomKnob.place(t);
    }
    function blob(cx, cy, r, s){ var pts = []; for(var i = 0; i < 14; i++){ var a = i / 14 * Math.PI * 2, rr = r * (0.78 + 0.32 * hsh(i + s * 17, s)); pts.push(r1(cx + Math.cos(a) * rr) + ' ' + r1(cy + Math.sin(a) * rr)); } return 'M' + pts.join(' L') + ' Z'; }
    function easeF(){
      if(K.reduced() || st.tab !== 'map'){ shownF = st.f; paint(); return; }
      if(fRaf) return;
      var last = 0;
      function stp(ts){ if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var d = st.f - shownF, sp = Math.max(1.6 * dt, Math.abs(d) * 10 * dt); shownF = Math.abs(d) <= sp ? st.f : shownF + Math.sign(d) * sp; paint(); if(shownF !== st.f) fRaf = requestAnimationFrame(stp); else { fRaf = 0; paint(); } }
      fRaf = requestAnimationFrame(stp);
    }
    function paintMap(){
      // settled: the round ratio on the knob; while easing, the drawn ratio to 3 figures (the picture uses that same number)
      var g = G, f = g.f, wn = g.win, D = shownF === st.f ? niceRatio(dOf(st.f)) : sig3(dOf(shownF)), k = CM * 100 / D, Lv = lod(k), L0 = land();
      var cx = wn.x + wn.w / 2, cy = wn.y + wn.h / 2;
      ME.z.setAttribute('transform', 'translate(' + r1(cx) + ' ' + r1(cy) + ') scale(' + k.toPrecision(5) + ')');
      ME.houses.style.opacity = (Lv.house >= 0.5 ? Lv.house : 0).toFixed(3); ME.houses.style.display = Lv.house >= 0.5 ? '' : 'none';
      ME.blocks.style.opacity = Lv.street.toFixed(3); ME.blocks.style.display = Lv.street > 0.001 ? '' : 'none';
      ME.riverw.style.opacity = String(clamp((k * 80 - 1.5) / 2, 0, 1)); ME.riverl.style.opacity = String(1 - clamp((k * 80 - 1.5) / 2, 0, 1));
      ME.patchG.style.opacity = String(0.25 + 0.75 * Lv.patch);
      var fo = clamp((k - 0.0035) / 0.0045, 0, 1); ME.fields.style.opacity = fo.toFixed(3); ME.fields.style.display = fo > 0.001 ? '' : 'none';
      // towns too small to see as a patch get a dot (the map's symbol for a town)
      var dots = [], labs = [], all = [{ x: 0, y: 0, r: 2050, name: 'Riverton' }].concat(L0.towns);
      all.forEach(function(t, i){
        var x = cx + t.x * k, y = cy + t.y * k;
        if(x < wn.x + 6 || x > wn.x + wn.w - 6 || y < wn.y + 6 || y > wn.y + wn.h - 6) return;
        if(t.r * k < 4){ dots.push('<circle class="slx-tdot' + (i === 0 ? ' is-home' : '') + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (i === 0 ? 5.5 : 4) + '"/>'); }
        if(i === 0 || t.r * k < 60) labs.push({ x: x, y: y + (t.r * k < 4 ? 0 : t.r * k * 0.2), t: t.name, home: i === 0, big: t.r * k >= 4 });
      });
      ME.dots.innerHTML = dots.join('');
      // labels: the home town always (unless it fills the window), other towns where there is room
      var lh = [], boxes = [], fs = f.small;
      function free(b){ return boxes.every(function(o){ return b[2] + 4 <= o[0] || o[2] + 4 <= b[0] || b[3] + 4 <= o[1] || o[3] + 4 <= b[1]; }); }
      var bar = barSpec(k), cardB = cardBox();
      boxes.push(cardB); boxes.push(bar.box);
      if(Lv.street >= 0.5){
        // close in: name what each layer is
        // Streets sits on the street grid itself: 700 m west and 500 m north of the town's center (review 2026-12-23,
        // should fix 11), in ground meters, so it stays on the blocks at every ratio where it shows
        var nm = Lv.house >= 0.5 ? [['Houses', 0.18, 0.3], ['Park', 0.62, 0.22], ['River', 0.5, 0.62]] : [['Streets', -700, -500], ['River', 0.62, 0.6]];
        nm.forEach(function(n){ var gm = n[0] === 'Streets', x = gm ? clamp(cx + n[1] * k, wn.x + 50, wn.x + wn.w - 50) : wn.x + wn.w * n[1], y = gm ? clamp(cy + n[2] * k, wn.y + 30, wn.y + wn.h - 30) : wn.y + wn.h * n[2] + 10, w = tw(n[0], fs, 900) + 14, b = [x - w / 2, y - fs - 4, x + w / 2, y + 6]; if(n[0] === 'River'){ var ry = cy + riverY((x - cx) / k) * k; y = ry - 4 * 0; b = [x - w / 2, ry - fs / 2 - 6, x + w / 2, ry + fs / 2 + 6]; y = ry + fs * 0.36; }
          if(free(b)){ boxes.push(b); lh.push('<g class="slx-lab"><rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(b[2] - b[0]) + '" height="' + r1(b[3] - b[1]) + '" rx="' + r1((b[3] - b[1]) / 2) + '"/>' + T_(x, n[0] === 'River' ? y : y - 2, n[0], '', 'middle', fs) + '</g>'); } });
      } else {
        labs.forEach(function(l){ var w = tw(l.t, fs, 900) + 12, x = clamp(l.x, wn.x + w / 2 + 4, wn.x + wn.w - w / 2 - 4), y = l.big ? l.y : l.y - 10, b = [x - w / 2, y - fs - 3, x + w / 2, y + 5];
          if(b[1] < wn.y + 4){ b[1] += 26; b[3] += 26; y += 26; }
          if(free(b)){ boxes.push(b); lh.push('<g class="slx-lab' + (l.home ? ' is-home' : '') + '"><rect x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(w) + '" height="' + r1(b[3] - b[1]) + '" rx="' + r1((b[3] - b[1]) / 2) + '"/>' + T_(x, y - 2, l.t, '', 'middle', fs) + '</g>'); } });
      }
      ME.labels.innerHTML = lh.join('');
      ME.bar.innerHTML = bar.html;
      var ratio = S.ratio(Math.round(D)), per = dist(D / 100);
      ME.card.innerHTML = '<rect x="' + r1(cardB[0]) + '" y="' + r1(cardB[1]) + '" width="' + r1(cardB[2] - cardB[0]) + '" height="' + r1(cardB[3] - cardB[1]) + '" rx="10"/>' +
        T_(cardB[0] + 12, cardB[1] + f.big + 6, ratio, 'slx-ratio', 'start', f.big) + T_(cardB[0] + 12, cardB[1] + f.big + f.small + (G.phone ? 20 : 28), '1 cm = ' + per, 'slx-per', 'start', f.small);
      G.drawnD = D; G.drawnK = k; G.lod = Lv; G.bar = bar;
      var shows = showsOf(Lv);
      if(st.take) cause.take(st.f <= 0.5 ? 'Large scale means a big fraction: 1/5,000 is far bigger than 1/5,000,000, so a small area shows in detail.' : 'Small scale means a small fraction: 1/5,000,000 shrinks the ground so much that a whole region fits, with little detail.');
      else cause.set([{ t: ratio, role: 'ratio' }, { t: '1 cm = ' + per, role: 'per' }, { t: shows, role: 'shows' }]);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'A map of the invented town of Riverton at ' + ratio + ': ' + shows + '. Scale bar: ' + bar.label + '.');
    }
    function cardBox(){ var g = G, f = g.f, w = Math.max(tw('1:5,000,000', f.big, 900), tw('1 cm = 50 km', f.small, 800)) + 26; return [g.win.x + 10, g.win.y + 10, g.win.x + 10 + w, g.win.y + 10 + f.big + f.small + (g.phone ? 30 : 38)]; }
    // the scale bar: a round distance whose length on the screen is that distance times px per meter
    function barSpec(k){
      var g = G, f = g.f, target = g.phone ? 90 : 120, m = niceD(target / k), px = m * k;
      if(px > target * 1.6){ m = m / 2; px = m * k; }
      var x0 = g.win.x + 16, y0 = g.win.y + g.win.h - 18, lab = dist(m);
      var w = Math.max(px, tw(lab, f.small, 900)) + 24;
      var html = '<rect class="slx-barbg" x="' + r1(x0 - 8) + '" y="' + r1(y0 - f.small - 18) + '" width="' + r1(w) + '" height="' + r1(f.small + 30) + '" rx="8"/>' +
        '<rect class="slx-barA" x="' + r1(x0) + '" y="' + r1(y0 - 4) + '" width="' + r1(px / 2) + '" height="6"/><rect class="slx-barB" x="' + r1(x0 + px / 2) + '" y="' + r1(y0 - 4) + '" width="' + r1(px / 2) + '" height="6"/>' +
        '<line class="slx-bart" x1="' + r1(x0) + '" x2="' + r1(x0) + '" y1="' + r1(y0 - 8) + '" y2="' + r1(y0 + 2) + '"/><line class="slx-bart" x1="' + r1(x0 + px) + '" x2="' + r1(x0 + px) + '" y1="' + r1(y0 - 8) + '" y2="' + r1(y0 + 2) + '"/>' +
        T_(x0, y0 - 11, lab, 'slx-barl', 'start', f.small);
      return { html: html, m: m, px: px, label: lab, box: [x0 - 8, y0 - f.small - 18, x0 - 8 + w, y0 + 12] };
    }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G || !okBases) return;
      var an = st.tab === 'analysis';
      scaleKnob.hide(!an); stopsEl.hidden = !an; other.hidden = !an; zoomKnob.hide(an);
      if(an){
        var key = 'a|' + G.W + 'x' + G.H + '|' + dark();
        if(drawnTab !== key){ drawnTab = key; drawAnalysisStatic(); if(!cur || anim){ stopAnim(); } cur = targetOf(st.scale); paintDrawn(); labels(); }
      } else {
        var key2 = 'm|' + G.W + 'x' + G.H + '|' + dark();
        if(drawnTab !== key2){ drawnTab = key2; drawMapStatic(); }
        paintMap();
      }
      if(cue.active()) cue.place();
    }
    function paintAll(){ drawnTab = ''; paint(); }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      stopAnim();
      paintAll();
      if(st.tab === 'analysis' && okBases) placeStops();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'analysis' ? [
        { id: 'units', text: 'Drag the knob from Global to Local. Each unit splits into smaller ones and takes its own color.', target: function(){ return knobEl(scaleKnob); } },
        { id: 'dots', text: 'Each dot on the color bar is one value. One dot means an average that hides the spread; many dots show it.', target: function(){ var r = sceneBox.getBoundingClientRect(), k = layer.scale(); return { left: r.left + G.ramp.x0 * k, top: r.top + (G.ramp.y - 14) * k, width: (G.ramp.x1 - G.ramp.x0) * k, height: 28 * k, right: r.left + G.ramp.x1 * k, bottom: r.top + (G.ramp.y + 14) * k }; } },
        { id: 'other', text: 'Try other invented data: the same thing happens every time.', target: function(){ return other; } }]
        : [{ id: 'zoom', text: 'Drag the knob right to zoom out: the ratio’s second number grows, so it is a smaller scale, and the map covers more ground with less detail.', target: function(){ return knobEl(zoomKnob); } },
           { id: 'bar', text: 'The scale bar always stays honest: its length on the map is the distance it names on the ground.', target: function(){ var r = sceneBox.getBoundingClientRect(), k = layer.scale(), b = G.bar.box; return { left: r.left + b[0] * k, top: r.top + b[1] * k, right: r.left + b[2] * k, bottom: r.top + b[3] * k, width: (b[2] - b[0]) * k, height: (b[3] - b[1]) * k }; } }];
      tour = K.tour({ key: 'aphug-sl-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var lad = S.ladder();
      ref.innerHTML = '<p class="slx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Two meanings of scale</h3>' +
        '<p><b>Scale of analysis</b> is the size of the unit each value describes: <b>global</b> (the whole world), <b>regional</b> (a group of countries), <b>national</b> (one country) or <b>local</b> (part of a country, also called subnational). <b>Map scale</b> is the ratio between a distance on the map and the same distance on the ground.</p>' +
        '<p>Name the scale of analysis from the data, not from the map. A map of all of Country A with one value per province shows local (subnational) data, even though it shows the whole country.</p>' +
        '<h3 class="ls-h">What a larger unit hides</h3>' +
        '<p>A value for a large unit is an average of the places inside it. Country A’s national figure weights each province by its people, so a province far above or below it disappears into one number. Each province is still an average too: it hides its towns and neighborhoods. Geographers call the way the units change a pattern the modifiable areal unit problem.</p>' +
        '<h3 class="ls-h">Large and small map scale</h3>' +
        '<p>1:25,000 means 1 cm on the map stands for 25,000 cm (250 m) on the ground. The fraction 1/25,000 is larger than 1/5,000,000, so 1:25,000 is the <b>larger scale</b>: it shows a <b>small area in detail</b>. A small-scale map shows a large area with little detail. Many students swap the two: the words describe the fraction, not the area. “Large” and “small” compare maps; there is no single cutoff.</p>' +
        T.dataTable(['Map scale', '1 cm on the map', 'A map 10 cm across shows', 'Detail on this screen'], lad.map(function(l){ return [S.ratio(l.denom), dist(l.kmPerCm * 1000), l.shows, l.what]; }), 'Map scale ladder') +
        '<p>A printed 1:25,000 map often shows single buildings. On a screen the same ratio draws a house only a few pixels wide, so Riverton shows streets and blocks there and each house only from about 1:13,000.</p>' +
        '<p class="ls-sub">On a screen the ratio assumes 1 cm = 37.8 pixels (a CSS centimeter); screens differ, which is why online maps show a scale bar instead of a ratio. Riverton, its towns and Country A are invented. The data are invented for practice. On the regional map France’s shade includes French Guiana in South America, an overseas region of France. ' + esc(window.ApHugMap ? window.ApHugMap.BORDER_NOTE : '') + ' Base map: Natural Earth.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });

    /* ---------------------------------------------------- life cycle */
    var rz = 0;
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    try{ new MutationObserver(function(){ if(onScreen){ stopAnim(); paintAll(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    ready.then(function(){ okBases = true; refHtml(); if(onScreen){ layoutNow(true); cue.show(); } }).catch(function(){ sceneBox.insertAdjacentHTML('beforeend', '<p class="hug-soon slx-err" role="alert">The map could not load. Check your connection and reload the page.</p>'); });
    refHtml();
    function shown(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); if(okBases) cue.show(); }, 40); startTour(false); }
      else { stopAnim(); if(cur && anim == null && G && okBases && st.tab === 'analysis' && !cur.labeled){ cur = targetOf(st.scale); } stopTour(); hideCue(false); }
    }
    function ready_(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); }

    var api = { stage: stage, ref: ref, shown: shown, ready: ready_ };
    window.__slx = { G: function(){ return okBases ? G : null; }, S: function(){ return st; }, busy: function(){ return !!raf || !!fRaf; }, ds: function(){ return ds; }, cur: function(){ return cur; }, shownF: function(){ return shownF; },
      set: function(o){ stopAnim(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.data != null){ varI = o.data % S.VARIABLES.length; seed = o.seed || 8 + o.data; ds = S.dataset(M.rng(seed), S.VARIABLES[varI].id); drawnTab = ''; }
        if(o.f != null){ st.f = o.f; shownF = o.f; zoomKnob.value(o.f); }
        st.take = !!o.take;
        if(o.scale != null){ st.scale = o.scale; scaleKnob.value(o.scale); cur = targetOf(o.scale); if(G) placeStops(); }
        paintAll(); },
      go: function(i){ scaleKnob.value(i); goScale(i); }, zoom: function(f){ st.f = f; zoomKnob.value(f); easeF(); }, lod: lod, dOf: dOf, niceRatio: niceRatio, ramp: ramp, unitsAt: unitsAt };
    return api;
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'scale-lab', noun: 'drill',
      generate: function(r, ctx, type){ return S.generate(r, ctx, type, BASES); },
      types: S.TYPES.map(function(t){ return { value: t, label: S.TYPE_LABEL[t] }; }),
      typeLabel: 'Problems to practice',
      title: function(p){ return S.TYPE_LABEL[p.type]; },
      extra: function(el, p){
        if(p.map) el.innerHTML = '<div class="hug-sl-drill">' + mapFig(p.map) + '</div>';
        else if(p.table) el.innerHTML = '<div class="hug-sl-drill">' + T.dataTable(p.table.cols, p.table.rows, p.table.caption) + '</div>';
      }
    });
  }
})();
