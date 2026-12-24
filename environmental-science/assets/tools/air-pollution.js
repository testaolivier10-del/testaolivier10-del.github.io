/* Air pollution trainer page (docs/apenv-spec.md section 6). OWNED BY THIS TOOL
   ONLY (builder T3). Mounts into #app with ApEnvTools.mount; the model is
   ApEnvMath.airPollution (environmental-science/assets/tools/math/air-pollution.js), the
   content environmental-science/data/tools/air-pollution.json (served filtered as
   assets/tool-data/air-pollution.json). The frame is ApEnvTools.modes (Explore, then
   Test yourself) on the Tool Studio.

   Explore (tools v2, docs/tools-v2-apenv-air-pollution-brief.md; kit assets/course/tool-kit2.js): two tabs, Smog day
   (drag the sun over a valley city; NO, NO2 and ozone as dots of their own colors, the day's curves under it; a
   warm layer from the weather station) and Acid rain (drag a coal plant's smoke; the rain's and the lake's pH on a
   ruler; nine animals that leave below the pH they need; granite or limestone). See explore() below.
   Test yourself: ApEnvTools.drill over the model's generate(), with a figure
   drawn from each problem's own numbers. */
(function(){
  'use strict';
  var EA = window.EconArt;   // the drawn people, buildings and landscape (assets/course/econ-art.js)
  var T = window.ApEnvTools, M = window.ApEnvMath;
  if(!T || !M || !M.airPollution) return;
  var A = M.airPollution, esc = T.esc;
  var SP = [{ k: 'NO', label: 'NO', cls: 'ap-no' }, { k: 'NO2', label: 'NO₂', cls: 'ap-no2' }, { k: 'O3', label: 'O₃', cls: 'ap-o3' }, { k: 'VOC', label: 'VOCs', cls: 'ap-voc' }];
  function n2(x){ return (+x).toFixed(1); }
  function f0(x){ return T.F(x, 0); }
  function f1(x){ return T.F(x, 1); }
  function txt(x, y, s, cls, anchor){ return '<text class="' + (cls || 'ap-t') + '" x="' + n2(x) + '" y="' + n2(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
  function line(x1, y1, x2, y2, cls){ return '<line class="' + cls + '" x1="' + n2(x1) + '" y1="' + n2(y1) + '" x2="' + n2(x2) + '" y2="' + n2(y2) + '"/>'; }

  T.mount('air-pollution', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'air-pollution',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  function mix(a, b, t){ return a.map(function(v, i){ return Math.round(v + (b[i] - v) * t); }); }
  function rgb(c, a){ return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; }
  var NIGHT = [20, 28, 52], DAWN = [242, 170, 120], DAY = [140, 196, 236];
  function skyColor(h){
    var s = A.sunAt(h);
    if(s <= 0) return NIGHT;
    if(s < 0.25) return mix(mix(NIGHT, DAWN, Math.min(1, s / 0.12)), DAY, Math.max(0, (s - 0.12) / 0.13));
    return DAY;
  }
  /* the day's curves */
  function curves(x0, y0, w, h, day, hr, o){
    o = o || {};
    // kept clear of the stage's rounded corners: every axis label inside
    var out = [], L = x0 + 44, R = x0 + w - 26, Tp = y0 + 24, B = y0 + h - 30, ymax = o.ymax || Math.max(80, niceMax(Math.max(day.peaks.NO.value, day.peaks.NO2.value, day.peaks.O3.value) * 1.1));
    function X(t){ return L + t / 24 * (R - L); }
    function Y(v){ return B - v / ymax * (B - Tp); }
    // night shading
    out.push('<rect class="ap-nightbg" x="' + n2(L) + '" y="' + n2(Tp) + '" width="' + n2(X(6) - L) + '" height="' + n2(B - Tp) + '"/><rect class="ap-nightbg" x="' + n2(X(19)) + '" y="' + n2(Tp) + '" width="' + n2(R - X(19)) + '" height="' + n2(B - Tp) + '"/>');
    var step = ymax <= 100 ? 20 : ymax <= 200 ? 50 : 100;
    for(var v = 0; v <= ymax + 0.1; v += step){ out.push(line(L, Y(v), R, Y(v), 'ap-grid')); out.push(txt(L - 4, Y(v) + 4, String(v), 'ap-t ap-tk', 'end')); }
    [0, 6, 12, 18].forEach(function(t){ out.push(txt(X(t), B + 15, t === 0 ? '12 a.m.' : t === 12 ? 'noon' : (t > 12 ? t - 12 + ' p.m.' : t + ' a.m.'), 'ap-t ap-tk', t === 0 ? 'start' : 'middle')); });
    out.push(txt(L, y0 + 12, 'ppb', 'ap-t ap-tk'));
    var legendN = 0;
    (o.species || SP).forEach(function(s, i){
      if(s.k === 'VOC' && !o.voc) return;
      var pts = []; for(var j = 0; j < day.hours.length; j += 2) pts.push(n2(X(day.hours[j])) + ',' + n2(Y(Math.min(ymax, day[s.k][j] * (s.k === 'VOC' ? 0.5 : 1)))));
      out.push('<polyline class="ap-curve ' + s.cls + (o.mono ? ' ap-mono' + i : '') + '" points="' + pts.join(' ') + '"/>');
      // a legend row above the plot, so no label sits on a curve or the clock line
      var lx = R - (3 - legendN) * (w < 520 ? 70 : 84) - (o.voc ? (w < 520 ? 70 : 84) : 0); legendN++;
      out.push('<g class="ap-peaklab ' + s.cls + '">' + line(lx - 22, y0 + 8, lx - 6, y0 + 8, 'ap-curve ' + s.cls + (o.mono ? ' ap-mono' + i : '')) + txt(lx - 2, y0 + 12, o.labels ? o.labels[s.k] : s.label, 'ap-t ap-b ap-cl') + '</g>');
    });
    out.push(line(L, B, R, B, 'ap-axisl'));
    if(hr != null){
      out.push(line(X(hr), Tp - 4, X(hr), B, 'ap-cursor'));
      ['NO', 'NO2', 'O3'].forEach(function(k){ out.push('<circle class="ap-dot ' + SP.filter(function(s){ return s.k === k; })[0].cls + '" cx="' + n2(X(hr)) + '" cy="' + n2(Y(Math.min(ymax, day.at(k, hr)))) + '" r="4.5"/>'); });
    }
    return out.join('');
  }
  function niceMax(v){ var p = Math.pow(10, Math.floor(Math.log10(v))), m = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < m.length; i++) if(v <= m[i] * p) return m[i] * p; return 10 * p; }

  function phColor(ph){ var t = Math.max(0, Math.min(1, (ph - 4) / 3.6)); return rgb(mix([214, 120, 60], [70, 140, 200], t)); }

  /* ======================================================= explore */
  /* ------------------------------------------------------------ explore (tools v2)
     docs/tools-v2-apenv-air-pollution-brief.md; kit assets/course/tool-kit2.js. Two tabs, one idea each:
       Smog day: a city in a valley from dawn to night. Drag the sun along its arc: the cars on the highway follow the
         rush hours, and the air fills with the model's NO (gray), NO2 (brown) and ozone (violet), one dot for every
         2 ppb, up to the height the air mixes to; the day's curves run under the picture with the hour's cursor. A
         quiet knob on the road sets the traffic; a tap on the hilltop weather station puts a warm layer (an
         inversion) over the valley, which holds the dots under it.
       Acid rain: a coal plant upwind, its smoke drifting into the clouds, rain on hills, a lake with nine animals
         from EPA's chart. Drag the plant's smoke: the drops' pH moves on the ruler (clean rain 5.6 named), the
         lake's pH follows, and each animal leaves when the lake drops below the pH it needs (and comes back when
         it rises again). A tap on the rock under the lake swaps granite for limestone, which neutralizes the acid. */
  var DOT = 0.5;   // ppb a drawn dot stands for, in the whole air box; a shallower mixed layer holds fewer dots at the same density
  var SPC = [{ k: 'NO', name: 'NO', long: 'NO from exhaust' }, { k: 'NO2', name: 'NO₂', long: 'NO₂' }, { k: 'O3', name: 'Ozone', long: 'ozone' }];
  var ANIMALS = [{ id: 'snail', name: 'Snails', ph: 6.0 }, { id: 'clam', name: 'Clams', ph: 6.0 }, { id: 'bass', name: 'Bass', ph: 5.5 }, { id: 'cray', name: 'Crayfish', ph: 5.5 }, { id: 'may', name: 'Mayflies', ph: 5.5 },
    { id: 'trout', name: 'Trout', ph: 5.0 }, { id: 'sal', name: 'Salamanders', ph: 5.0 }, { id: 'perch', name: 'Perch', ph: 4.5 }, { id: 'frog', name: 'Frogs', ph: 4.0 }];
  function hClock(h){ return A.clock(Math.round(h * 4) / 4); }
  function hShort(h){ var hh = Math.floor(Math.round(h * 4) / 4), mm = Math.round((Math.round(h * 4) / 4 - hh) * 60), ap = hh >= 12 && hh < 24 ? 'p.m.' : 'a.m.', h12 = hh % 12 || 12; return h12 + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap; }

  function explore(host, data){
    var K = window.LevlKit2, LS = null;
    var st = { tab: 'smog', h: 7, cars: 1, inv: false, f: 0.3, lime: false, mode: 'explore', take: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'smog' || q0 === 'acid') st.tab = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, tour = null, EL = {}, shownF = st.f, raf = 0;
    var stage = document.createElement('div'); stage.className = 'apv';
    var tabs = K.tabs({ label: 'Air pollution', value: st.tab, big: true, items: [{ value: 'smog', label: 'Smog day' }, { value: 'acid', label: 'Acid rain' }], onChange: function(v){ hideCue(false); setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { smog: 'How sunlight turns morning exhaust into afternoon ozone', acid: 'How SO₂ and NOx make rain acidic, and what the rock decides' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'apv-scene';
    sceneBox.innerHTML = '<svg class="apv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="apv-bg"></g><g class="apv-mid"></g><g class="apv-top"></g></svg><div class="apv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.apv-bg'), gMid = svg.querySelector('.apv-mid'), gTop = svg.querySelector('.apv-top'), fade = sceneBox.querySelector('.apv-fade');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'apv-lines';
    var cause = K.cause({ label: 'Why' });
    var player = K.player({ min: 5, max: 21, speed: 2.4, labels: { play: 'Watch the day', again: 'Watch the day' },
      get: function(){ return st.h; }, set: function(v){ st.h = Math.round(v * 20) / 20; sun.value(st.h); st.take = false; paint(); },
      before: function(){ hideCue(true); if(st.h >= 20.95){ st.h = 5; sun.value(5); } return true; },
      onEnd: function(){ st.take = true; paint(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el); lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'apv-ref';

    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function r1(v){ return Math.round(v * 10) / 10; }
    var NS = 'http://www.w3.org/2000/svg';
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function T_(x, y, s, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.W - w - 4); return '<g class="apv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function hash(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
    function day(){ return A.smogDay({ cars: Math.round(st.cars * 20) / 20, inversion: st.inv }); }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 100 : 84;
      if(phone) return clamp(window.innerHeight - lh - 40, 540, 660);
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 420, 760);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640, wide: W >= 900 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 12.5 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      // Smog day: the valley on top, the day's curves in a strip under it
      g.strip = { x: g.phone ? 44 : 64, w: W - (g.phone ? 44 + 16 : 64 + 30), h: g.phone ? 92 : 116 };
      g.strip.y = H - g.strip.h - (g.phone ? 26 : 30);
      g.ground = g.strip.y - (g.phone ? 70 : 84);            // the valley floor (the road)
      g.horizon = g.ground - (g.phone ? 34 : 50);
      g.sky = { cx: W / 2, cy: g.horizon, rx: W * (g.phone ? 0.4 : 0.36), ry: g.phone ? g.horizon - 70 : Math.min(g.horizon - 34, W * 0.3) };
      g.airTop = g.phone ? 54 : 40;                            // the highest the air mixes to on the picture
      g.lid = g.ground - (g.ground - g.airTop) * 0.42;           // an inversion's warm layer sits here
      // Acid rain
      g.lake = { x0: W * (g.phone ? 0.03 : 0.3), x1: g.phone ? W - 64 : W * 0.84, y0: H * (g.phone ? 0.58 : 0.56), y1: H - (g.phone ? 64 : 56) };
      g.ruler = { x: W - (g.phone ? 34 : 54), y0: g.phone ? 72 : 56, y1: H - (g.phone ? 76 : 60) };
      return g;
    }

    /* ---------------------------------------------------- controls on the picture */
    function sunXY(h){ var G0 = G.sky, a = Math.PI * clamp((h - 6) / 13, -0.05, 1.05); return [G0.cx - G0.rx * Math.cos(a), G0.cy - G0.ry * Math.sin(a)]; }
    var sun = K.handle(layer, { key: 'apenv-ap-sun', label: 'The sun: drag it across the sky to move through the day', value: st.h, min: 5, max: 21, step: 0.25,
      at: function(h){ return G ? sunXY(h) : [0, 0]; },
      pick: function(x, y){ if(!G) return null; var G0 = G.sky, a = Math.atan2((G0.cy - y) / G0.ry, (G0.cx - x) / G0.rx); if(a < -Math.PI / 2) a += 2 * Math.PI; return clamp(Math.round((6 + 13 * a / Math.PI) * 4) / 4, 5, 21); },
      dir: function(h){ if(!G) return 0; var a = sunXY(h - 0.2), b = sunXY(h + 0.2); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      valuetext: function(h){ return hClock(h) + ': ozone ' + Math.round(day().at('O3', h)) + ' ppb'; },
      tag: function(h){ return hClock(h); }, tagSide: function(h){ return h > 9 && h < 16 ? 'down' : 'up'; },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ hideCue(true); player.stop(); }, onInput: function(h){ tourDid('sun'); st.h = h; st.take = false; paint(); },
      onEnd: function(){ if(st.h >= 19.5){ st.take = true; paint(); } } });
    var traffic = K.drag(layer, { label: 'Traffic: how many cars use the highway', min: 0.25, max: 1.5, step: 0.05, value: st.cars, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return Math.round(v * 100) + '% of normal traffic'; }, tag: function(v){ return 'Traffic ' + Math.round(v * 100) + '%'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('cars'); st.cars = Math.round(v * 20) / 20; st.take = false; drawn = ''; paint(); } });
    var invTap = K.tap(layer, { label: 'Weather station: put a warm layer (a thermal inversion) over the valley, or take it away', box: [0, 0, 10, 10], pressed: st.inv, chip: false,
      onClick: function(){ hideCue(true); tourDid('inv'); st.inv = !st.inv; invTap.pressed(st.inv); st.take = false; xfade(); drawn = ''; paint(); } });
    var smoke = K.drag(layer, { key: 'apenv-ap-smoke', label: 'SO₂ and NOx from the power plant: drag the smoke', min: 0, max: 1, step: 0.05, value: st.f, chip: true, track: [0, 0, 1, 0],
      valuetext: function(v){ return Math.round(v * 100) + '% of a 1970s coal plant’s SO₂ and NOx'; }, tag: function(v){ return Math.round(v * 100) + '% of 1970s'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('smoke'); st.f = v; st.take = false; ease(); },
      onEnd: function(){ st.take = st.f >= 0.6; paint(); } });
    var rockTap = K.tap(layer, { label: 'The rock under the lake: swap granite and limestone', box: [0, 0, 10, 10], pressed: st.lime, chip: false,
      onClick: function(){ hideCue(true); tourDid('rock'); st.lime = !st.lime; rockTap.pressed(st.lime); st.take = false; xfade(); drawnA = ''; ease(); } });
    var cue = K.cue(layer, { key: 'apenv-ap-sun', text: st.tab === 'acid' ? 'Drag the smoke' : 'Drag the sun', side: 'up', at: function(){ if(!G) return [0, 0]; if(st.tab === 'acid') return [G.stack[0] + 40, G.stack[1] - 50]; var p = sunXY(st.h); return [p[0] + 10, p[1] - 30]; } });
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    function setTab(v){
      player.stop(); cancelAnimationFrame(raf); raf = 0; shownF = st.f; st.tab = v; st.take = false; hideCue(false);
      head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function defsOnce(){
      if(defs.childNodes.length) return;
      defs.innerHTML = '<linearGradient id="apv-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="apv-lid0"/><stop offset="1" class="apv-lid1"/></linearGradient>' +
        '<linearGradient id="apv-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="apv-lake0"/><stop offset="1" class="apv-lake1"/></linearGradient>';
    }

    /* ---------------------------------------------------- Smog day */
    var drawn = '';
    function hillPath(g){
      var W = g.W, y = g.ground, hz = g.horizon;
      return { left: 'M0 ' + r1(y) + ' L0 ' + r1(hz - 40) + ' Q' + r1(W * 0.08) + ' ' + r1(hz - 70) + ' ' + r1(W * 0.18) + ' ' + r1(hz - 10) + ' T' + r1(W * 0.3) + ' ' + r1(y) + ' Z',
        right: 'M' + W + ' ' + r1(y) + ' L' + W + ' ' + r1(hz - 52) + ' Q' + r1(W * 0.9) + ' ' + r1(hz - 80) + ' ' + r1(W * 0.8) + ' ' + r1(hz - 14) + ' T' + r1(W * 0.68) + ' ' + r1(y) + ' Z' };
    }
    function WS(){ var g = G, f = g.f, ws = g.ws, o = [];
      o.push('<line class="apv-mast" x1="' + r1(ws[0]) + '" x2="' + r1(ws[0]) + '" y1="' + r1(ws[1] + 22) + '" y2="' + r1(ws[1] - 8) + '"/><rect class="apv-wsbox" x="' + r1(ws[0] - 13) + '" y="' + r1(ws[1] - 22) + '" width="26" height="18" rx="3"/><path class="apv-thermo" d="M' + r1(ws[0] - 4) + ' ' + r1(ws[1] - 18) + ' v10 M' + r1(ws[0] + 4) + ' ' + r1(ws[1] - 18) + ' v10"/>');
      // on a light chip, so it reads over the buildings (review should fix 11)
      var wl = st.inv ? 'Inversion on' : 'Inversion off', ww = tw(wl, f.small, 900) + 14, wy = ws[1] + 22 + f.small + 2;
      o.push('<rect class="apv-wsbg" x="' + r1(ws[0] - ww / 2) + '" y="' + r1(wy - f.small - 1) + '" width="' + r1(ww) + '" height="' + r1(f.small + 8) + '" rx="' + r1((f.small + 8) / 2) + '"/>');
      o.push(T_(ws[0], wy, wl, 'apv-wsn' + (st.inv ? ' is-on' : ''), 'middle', f.small));
      return o.join('');
    }
    function drawSmogStatic(){
      var g = G, f = g.f, W = g.W, out = [], d = day();
      EL.sky = mk('rect', 'apv-sky', { x: 0, y: 0, width: W, height: g.ground }); gBg.innerHTML = ''; gBg.appendChild(EL.sky);
      var hp = hillPath(g), b = [];
      b.push('<path class="apv-hill" d="' + hp.left + '"/><path class="apv-hill" d="' + hp.right + '"/>');
      // the city: buildings between the hills
      var bx0 = W * 0.27, bx1 = W * 0.73, n = g.phone ? 9 : 14;
      for(var i = 0; i < n; i++){ var bw = (bx1 - bx0) / n, x = bx0 + i * bw, hh = (g.phone ? 26 : 34) + hash(i, 2) * (g.phone ? 36 : 60); var fl = Math.max(2, Math.round(hh / 11)); b.push(hash(i, 7) > 0.8 && hh < 60 ? EA.house(x + 2, g.ground, bw - 4, Math.min(hh, bw * 0.62), { k: i }) : EA.office(x + 1, g.ground, bw - 2, hh, { k: i, rows: fl, cols: bw > 26 ? 4 : 2, lit: Math.round(fl * (bw > 26 ? 4 : 2) * (0.25 + 0.5 * hash(i, 4))) })); }
      // the highway on the valley floor
      b.push('<rect class="apv-road" x="0" y="' + r1(g.ground) + '" width="' + W + '" height="' + r1(g.phone ? 20 : 24) + '"/><line class="apv-lane" x1="0" x2="' + W + '" y1="' + r1(g.ground + (g.phone ? 10 : 12)) + '" y2="' + r1(g.ground + (g.phone ? 10 : 12)) + '"/>');
      b.push('<rect class="apv-soil" x="0" y="' + r1(g.ground + (g.phone ? 20 : 24)) + '" width="' + W + '" height="' + r1(g.strip.y - g.ground - 10) + '"/>');
      var ws = [W * (g.phone ? 0.5 : 0.62), g.ground - (g.phone ? 86 : 118)]; g.ws = ws;
      // the strip: the day's curves, the same colors as the dots
      var S0 = g.strip, mx = Math.max(80, niceMax(Math.max(d.peaks.NO.value, d.peaks.NO2.value, d.peaks.O3.value) * 1.08)), X = function(t){ return S0.x + S0.w * t / 24; }, Y = function(v){ return S0.y + S0.h - S0.h * Math.min(v, mx) / mx; };
      g.sX = X; g.sY = Y; g.sMax = mx;
      b.push('<rect class="apv-strip" x="' + r1(S0.x - (g.phone ? 40 : 58)) + '" y="' + r1(S0.y - (g.phone ? 22 : 26)) + '" width="' + r1(S0.w + (g.phone ? 52 : 80)) + '" height="' + r1(S0.h + (g.phone ? 44 : 50)) + '" rx="10"/>');
      [0, mx / 2, mx].forEach(function(v){ b.push('<line class="apv-grid" x1="' + r1(S0.x) + '" x2="' + r1(S0.x + S0.w) + '" y1="' + r1(Y(v)) + '" y2="' + r1(Y(v)) + '"/>' + T_(S0.x - 6, Y(v) + 4, String(Math.round(v)), 'apv-tk', 'end', f.small)); });
      [6, 12, 18].forEach(function(t){ b.push(T_(X(t), S0.y + S0.h + f.small + 4, t === 12 ? 'noon' : t > 12 ? (t - 12) + ' p.m.' : t + ' a.m.', 'apv-tk', 'middle', f.small)); });
      b.push(T_(S0.x, S0.y - 8, 'The day’s air (ppb)', 'apv-stt', 'start', f.small));
      SPC.forEach(function(s, k){ var pts = []; for(var j = 0; j < d.hours.length; j += 2) pts.push(r1(X(d.hours[j])) + ',' + r1(Y(d[s.k][j]))); b.push('<polyline class="apv-curve is-' + s.k + '" points="' + pts.join(' ') + '"/>'); });
      var lx = S0.x + S0.w; [['O3', 'Ozone'], ['NO2', 'NO₂'], ['NO', 'NO']].forEach(function(s){ var wv = tw(s[1], f.small, 900); b.push('<circle class="apv-d is-' + s[0] + '" cx="' + r1(lx - wv - 9) + '" cy="' + r1(S0.y - 12) + '" r="4.5"/>' + T_(lx, S0.y - 8, s[1], 'apv-leg is-' + s[0], 'end', f.small)); lx -= wv + 26; });
      gBg.insertAdjacentHTML('beforeend', b.join(''));
      // dots: one element per dot, pooled per gas
      gMid.innerHTML = ''; gTop.innerHTML = '';
      EL.lid = mk('g'); gMid.appendChild(EL.lid);
      EL.dots = {}; SPC.forEach(function(s){ var grp = mk('g', 'apv-dots'); gMid.appendChild(grp); EL.dots[s.k] = { g: grp, els: [] }; });
      EL.cars = mk('g'); gMid.appendChild(EL.cars);
      EL.sun = mk('g'); gMid.appendChild(EL.sun);
      EL.cur = mk('g'); gTop.appendChild(EL.cur);
      EL.pills = mk('g'); gTop.appendChild(EL.pills);
      EL.ws = mk('g'); gTop.appendChild(EL.ws); EL.ws.innerHTML = WS();
      invTap.place([ws[0] - 24, ws[1] - 28, 48, 54]);
      traffic.place([W * 0.08, g.ground + (g.phone ? 10 : 12), W * 0.5, g.ground + (g.phone ? 10 : 12)]);
    }
    function dotsTo(k, n, ceil, salt){
      var P = EL.dots[k], g = G, x0 = 8, x1 = g.W - 8, y0 = g.ground - 4;
      while(P.els.length < n){ var i = P.els.length, e = mk('circle', 'apv-d is-' + k, { r: k === 'O3' ? (g.phone ? 3.6 : 4.4) : (g.phone ? 3 : 3.6) }); e._h = [hash(i, salt), hash(i, salt + 7)]; P.g.appendChild(e); P.els.push(e); }
      P.els.forEach(function(e, i){
        var on = i < n; if(e._on !== on){ e._on = on; e.style.display = on ? '' : 'none'; }
        if(on){ var y = y0 - e._h[1] * (y0 - ceil), x = x0 + e._h[0] * (x1 - x0), key = r1(x) + ',' + r1(y); if(e._xy !== key){ e._xy = key; e.setAttribute('cx', r1(x)); e.setAttribute('cy', r1(y)); } }
      });
      return n;
    }
    function paintSmog(){
      var g = G, f = g.f, d = day(), h = st.h, s = A.sunAt(h);
      var key = st.cars + '|' + st.inv + '|' + g.W + 'x' + g.H; if(drawn !== key){ drawn = key; drawSmogStatic(); }
      EL.sky.setAttribute('style', 'fill:' + rgb(skyColor(h)));
      // the air: mixed up to a height that grows on a sunny afternoon, or held under the warm layer
      var mixF = clamp(A.mixAt(h) / 0.75, 0.2, 1), ceil = st.inv ? g.lid + 10 : g.ground - (g.ground - g.airTop) * mixF;
      EL.lid.innerHTML = st.inv ? '<rect class="apv-lidband" x="0" y="' + r1(g.lid - 26) + '" width="' + g.W + '" height="28" fill="url(#apv-lid)"/><line class="apv-lidline" x1="0" x2="' + g.W + '" y1="' + r1(g.lid + 2) + '" y2="' + r1(g.lid + 2) + '"/>' + T_(g.W * 0.03, g.lid - 32, 'Warm layer: a lid', 'apv-lidn', 'start', f.small) : '';
      var frac = (g.ground - ceil) / (g.ground - g.airTop), n = {}, ppb = {};
      SPC.forEach(function(sp, i){ ppb[sp.k] = Math.round(d.at(sp.k, h)); n[sp.k] = dotsTo(sp.k, Math.round(d.at(sp.k, h) / DOT * frac), ceil, 11 + i * 29); });
      g.drawnN = n; g.frac = frac; g.ppb = ppb;
      // cars on the road: as many as the traffic at that hour
      var cn = Math.round(A.trafficAt(h) * st.cars * (g.phone ? 7 : 12)), cs = [];
      for(var c = 0; c < cn; c++){ var cx = g.W * (0.04 + 0.92 * hash(c, 5)), lane = c % 2, cy = g.ground + (lane ? (g.phone ? 14 : 17) : (g.phone ? 5 : 6)); cs.push('<g class="apv-car" transform="translate(' + r1(cx) + ' ' + r1(cy) + ')">' + EA.car(-11, 3, 22, c) + '</g>'); }
      EL.cars.innerHTML = cs.join(''); g.carsN = cn;
      // the sun (or below the hills at night) under the knob
      var sp = sunXY(h), up = s > 0;
      EL.sun.innerHTML = '<circle class="apv-sun' + (up ? '' : ' is-down') + '" cx="' + r1(sp[0]) + '" cy="' + r1(sp[1]) + '" r="' + (g.phone ? 20 : 26) + '"/>';
      // the strip's cursor and the three readings (from the drawn dots)
      var X = g.sX, cu = [], tx = X(h);
      cu.push('<line class="apv-cursor" x1="' + r1(tx) + '" x2="' + r1(tx) + '" y1="' + r1(g.strip.y) + '" y2="' + r1(g.strip.y + g.strip.h) + '"/>');
      SPC.forEach(function(sp2){ cu.push('<circle class="apv-d is-' + sp2.k + ' apv-cdot" cx="' + r1(tx) + '" cy="' + r1(g.sY(d.at(sp2.k, h))) + '" r="4.5"/>'); });
      EL.cur.innerHTML = cu.join('');
      var py = g.phone ? 22 : 24, pl = [], px = g.phone ? 10 : 16;
      // a gas below 0.5 ppb still has a dot when the layer is shallow: say "under 1 ppb", never "0 ppb" (review should fix 10)
      var lab = function(k){ return ppb[k] === 0 && d.at(k, h) > 0 ? 'under 1' : String(ppb[k]); };
      SPC.forEach(function(sp2){ var t = sp2.name + ' ' + lab(sp2.k) + ' ppb', w = tw(t, f.pill, 900) + 16; pl.push(pill(px, py, t, 'is-' + sp2.k, f.pill, 'start')); px += w + 6; });
      EL.pills.innerHTML = pl.join('');
      g.pillsRight = px;
      // the cause line, from the drawn dots
      var o3 = lab('O3'), no = lab('NO'), no2 = lab('NO2'), pre = hShort(h) + ':';
      var pk = d.peaks.O3, parts;
      var ph = g.phone;
      if(s <= 0 && h < 12) parts = [{ t: 'no sun yet', role: 'q' }, { t: 'NO ' + no + ' ppb from exhaust', role: 'NO' }, { t: 'ozone ' + o3 + ' ppb', role: 'O3' }];
      else if(h < 10.5) parts = [{ t: 'rush hour', role: 'q' }, { t: 'NO ' + no + (ph ? ', NO₂ ' : ' ppb, NO₂ ') + no2 + ' ppb', role: 'NO2' }, { t: (ph ? 'low sun: ' : 'low sun splits a little NO₂: ') + 'ozone ' + o3 + ' ppb', role: 'O3' }];
      else if(h < 16.5) parts = [{ t: ph ? 'strong sun on NO₂' : 'strong sun splits NO₂', role: 'q' }, { t: ph ? 'VOCs spare it' : 'VOCs keep NO from using the ozone up', role: 'NO2' }, { t: 'ozone ' + o3 + ' ppb' + (Math.abs(h - pk.hour) <= 1 ? (ph ? ', near peak' : ', near its peak') : ''), role: 'O3' }];
      else if(s > 0) parts = [{ t: 'low sun makes less', role: 'q' }, { t: (ph ? 'NO ' : 'evening NO ') + no + ' ppb uses it up', role: 'NO' }, { t: 'ozone ' + o3 + ' ppb', role: 'O3' }];
      else parts = [{ t: 'no sun, none made', role: 'q' }, { t: ph ? 'new NO reacts with it at once' : 'NO from traffic reacts with it as fast as it comes out', role: 'NO' }, { t: 'ozone ' + o3 + ' ppb', role: 'O3' }];
      if(st.take){ var other = A.smogDay({ cars: Math.round(st.cars * 20) / 20, inversion: !st.inv }).peaks.O3.value;
        cause.take(st.inv ? 'The warm layer held the air in the valley: ozone peaked at ' + Math.round(pk.value) + ' ppb, against ' + Math.round(other) + ' without it. Ozone is made in the air by sunlight; it is not what the cars put out.' : 'Ozone peaked near ' + hShort(pk.hour) + ', hours after the rush: it is made in the air by sunlight, not put out by the cars.'); }
      else cause.set(parts, pre);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- Acid rain */
    var drawnA = '';
    function rainOf(f){ return A.rainPH(f); }
    function lakeOf(f){ return A.lakePH(A.rainPH(f), st.lime); }
    function ease(){
      if(K.reduced() || st.tab !== 'acid'){ shownF = st.f; paint(); return; }
      if(raf){ return; }
      var last = 0;
      function stp(ts){ if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var d = st.f - shownF, sp = 2.2 * dt; shownF = Math.abs(d) <= sp ? st.f : shownF + Math.sign(d) * sp; paint(); if(shownF !== st.f) raf = requestAnimationFrame(stp); else { raf = 0; paint(); } }
      raf = requestAnimationFrame(stp);
    }
    function lakeColor(ph){ var t = Math.max(0, Math.min(1, (ph - 4.5) / 2.3)); return rgb(mix([176, 150, 96], [72, 140, 196], t)); }
    function phY(ph){ var R = G.ruler; return R.y1 - (R.y1 - R.y0) * (ph - 4) / 3.6; }
    function drawAcidStatic(){
      var g = G, f = g.f, W = g.W, H = g.H, out = [], L = g.lake;
      out.push('<rect class="apv-skyd" x="0" y="0" width="' + W + '" height="' + H + '"/>');
      // hills, the plant upwind on the left, the lake in the valley
      out.push('<path class="apv-hill" d="M0 ' + r1(L.y0 - 30) + ' Q' + r1(W * 0.2) + ' ' + r1(L.y0 - 90) + ' ' + r1(W * 0.42) + ' ' + r1(L.y0 - 20) + ' T' + r1(W) + ' ' + r1(L.y0 - 40) + ' V' + H + ' H0 Z"/>');
      var px = g.phone ? W * 0.18 : W * 0.12, py = L.y0 - (g.phone ? 40 : 30), sw = g.phone ? 9 : 12, sh = g.phone ? 70 : 96;
      g.stack = [px + (g.phone ? 26 : 36), py - sh];
      var pbw = g.phone ? 60 : 88, pbh = g.phone ? 32 : 46; out.push('<path class="ea-chim" d="M' + r1(g.stack[0] - sw * 0.7) + ' ' + r1(py) + 'L' + r1(g.stack[0] - sw / 2) + ' ' + r1(g.stack[1]) + 'h' + sw + 'L' + r1(g.stack[0] + sw * 0.7) + ' ' + r1(py) + 'z"/><rect class="ea-chimb" x="' + r1(g.stack[0] - sw * 0.52) + '" y="' + r1(g.stack[1] + 6) + '" width="' + r1(sw * 1.04) + '" height="5"/><rect class="ea-chimb" x="' + r1(g.stack[0] - sw * 0.55) + '" y="' + r1(g.stack[1] + 17) + '" width="' + r1(sw * 1.1) + '" height="5"/>' + EA.factory(px - pbw / 2 - (g.phone ? 4 : 8), py, pbw * 0.86, pbh, { cols: 4, rows: 1, lit: 4, part: 0.8 }));
      out.push(T_(px, py + f.small + 6, 'Coal power plant', 'apv-plantn', 'middle', f.small));
      // the rock under the lake: limestone (layered) or granite (speckled)
      var rk = [L.x0, L.y1 - 6, L.x1 - L.x0, H - L.y1 + 6];
      out.push('<rect class="apv-rock ' + (st.lime ? 'is-lime' : 'is-granite') + '" x="' + r1(rk[0]) + '" y="' + r1(rk[1]) + '" width="' + r1(rk[2]) + '" height="' + r1(rk[3]) + '" rx="4"/>');
      for(var i = 0; i < (st.lime ? 4 : 40); i++){ if(st.lime) out.push('<line class="apv-strata" x1="' + r1(rk[0] + 4) + '" x2="' + r1(rk[0] + rk[2] - 4) + '" y1="' + r1(rk[1] + 6 + i * (rk[3] - 10) / 4) + '" y2="' + r1(rk[1] + 6 + i * (rk[3] - 10) / 4) + '"/>'); else out.push('<circle class="apv-speck is-' + (i % 3) + '" cx="' + r1(rk[0] + 6 + hash(i, 3) * (rk[2] - 12)) + '" cy="' + r1(rk[1] + 5 + hash(i, 9) * (rk[3] - 10)) + '" r="1.8"/>'); }
      out.push(T_(rk[0] + rk[2] / 2, rk[1] + rk[3] - 6, st.lime ? 'Limestone bedrock' : 'Granite bedrock', 'apv-rockn', 'middle', f.small));
      rockTap.place([rk[0] + rk[2] * 0.2, rk[1], rk[2] * 0.6, rk[3]]);
      // the pH ruler
      var R = g.ruler;
      out.push('<rect class="apv-ruler" x="' + r1(R.x - 7) + '" y="' + r1(R.y0) + '" width="14" height="' + r1(R.y1 - R.y0) + '" rx="7"/>');
      for(var v = 4; v <= 7.5 + 1e-9; v += 0.5){ out.push('<line class="apv-rtick" x1="' + r1(R.x - 7) + '" x2="' + r1(R.x + 7) + '" y1="' + r1(phY(v)) + '" y2="' + r1(phY(v)) + '"/>'); if(Math.abs(v - Math.round(v)) < 1e-9) out.push(T_(R.x + 12, phY(v) + 4, v.toFixed(0), 'apv-tk', 'start', f.small)); }
      out.push('<line class="apv-clean" x1="' + r1(R.x - 16) + '" x2="' + r1(R.x + 7) + '" y1="' + r1(phY(5.6)) + '" y2="' + r1(phY(5.6)) + '"/>');
      out.push(T_(R.x + 4, R.y0 - 10, 'pH', 'apv-stt', 'middle', f.small));
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      EL.smoke = mk('g'); gMid.appendChild(EL.smoke);
      EL.cloud = mk('g'); gMid.appendChild(EL.cloud);
      EL.rain = mk('g'); gMid.appendChild(EL.rain);
      EL.lake = mk('path', 'apv-lakew'); gMid.appendChild(EL.lake);
      EL.an = mk('g'); gMid.appendChild(EL.an);
      EL.marks = mk('g'); gTop.appendChild(EL.marks);
      // the lake's outline and its nine animals (one element each)
      var lx0 = L.x0, lx1 = L.x1, ly0 = L.y0, ly1 = L.y1 - 6;
      EL.lake.setAttribute('d', 'M' + r1(lx0) + ' ' + r1(ly0) + ' H' + r1(lx1) + ' Q' + r1(lx1 - 10) + ' ' + r1(ly1) + ' ' + r1(lx1 - 40) + ' ' + r1(ly1) + ' H' + r1(lx0 + 40) + ' Q' + r1(lx0 + 10) + ' ' + r1(ly1) + ' ' + r1(lx0) + ' ' + r1(ly0) + ' Z');
      EL.anEl = ANIMALS.map(function(a, i){
        var cols = g.phone ? 3 : 5, row = Math.floor(i / cols), col = i % cols, rows = Math.ceil(ANIMALS.length / cols);
        var x = lx0 + (lx1 - lx0) * (col + 0.5 + (row % 2 ? 0.25 : 0)) / (cols + 0.3), y = ly0 + 16 + (ly1 - ly0 - 30) * (row + 0.5) / rows;
        var e = mk('g', 'apv-an'); e.innerHTML = animalArt(a.id, g.phone ? 0.8 : 1) + T_(0, (g.phone ? 18 : 22) + f.small, a.name, 'apv-ann', 'middle', f.small);
        e.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ')'); e._xy = [x, y];
        EL.an.appendChild(e); return e; });
    }
    function animalArt(id, k){
      var t = 'scale(' + k + ')';
      if(id === 'bass' || id === 'trout' || id === 'perch') return '<g transform="' + t + '"><path class="apv-fish is-' + id + '" d="M-18 0 C-10 -10 8 -10 14 0 C8 10 -10 10 -18 0 Z M12 0 L22 -8 L20 0 L22 8 Z"/>' + (id === 'perch' ? '<path class="apv-bars" d="M-6 -7 V7 M0 -8 V8 M6 -6 V6"/>' : id === 'trout' ? '<path class="apv-spots" d="M-8 -3 h1 M-2 2 h1 M4 -4 h1"/>' : '') + '<circle class="apv-eye" cx="-12" cy="-2" r="1.6"/></g>';
      if(id === 'snail') return '<g transform="' + t + '"><path class="apv-snailb" d="M-14 6 Q-4 2 12 6 L14 9 H-14 Z"/><circle class="apv-shell" cx="0" cy="-2" r="9"/><path class="apv-spiral" d="M0 -2 m-5 0 a5 5 0 1 1 5 5 a3 3 0 1 1 -3 -3"/></g>';
      if(id === 'clam') return '<g transform="' + t + '"><path class="apv-shell" d="M-13 6 Q-12 -10 0 -10 Q12 -10 13 6 Z"/><path class="apv-spiral" d="M-6 5 L-3 -8 M0 5 V-9 M6 5 L3 -8"/></g>';
      if(id === 'cray') return '<g transform="' + t + '"><path class="apv-cray" d="M-14 0 Q-4 -6 10 -2 L16 -6 L14 0 L16 6 L10 2 Q-4 6 -14 0 Z M-12 -2 L-20 -9 M-12 2 L-20 9"/></g>';
      if(id === 'may') return '<g transform="' + t + '"><path class="apv-may" d="M-10 0 Q0 -3 10 0 Q0 3 -10 0 Z M10 0 L16 -4 M10 0 L16 4 M-2 -2 L-6 -9 M2 -2 L4 -9"/></g>';
      if(id === 'sal') return '<g transform="' + t + '"><path class="apv-sal" d="M-18 2 Q-10 -2 0 0 Q8 -4 14 -2 Q18 0 14 2 Q8 4 0 2 Q-10 4 -18 2 Z M-6 1 L-9 7 M4 1 L6 7"/><circle class="apv-eye" cx="12" cy="-1" r="1.3"/></g>';
      return '<g transform="' + t + '"><ellipse class="apv-frog" cx="0" cy="0" rx="12" ry="8"/><circle class="apv-frog" cx="-6" cy="-7" r="3.5"/><circle class="apv-frog" cx="6" cy="-7" r="3.5"/><circle class="apv-eye" cx="-6" cy="-7" r="1.4"/><circle class="apv-eye" cx="6" cy="-7" r="1.4"/></g>';
    }
    function paintAcid(){
      var g = G, f = g.f, F = shownF, rain = rainOf(F), lake = lakeOf(F), L = g.lake;
      var key = st.lime + '|' + g.W + 'x' + g.H; if(drawnA !== key){ drawnA = key; drawAcidStatic(); }
      // the smoke: thicker with the load, drifting toward the clouds
      var sm = [], np = Math.round(2 + F * 10);
      for(var i = 0; i < np; i++){ var t = i / Math.max(1, np - 1), x = g.stack[0] + 10 + t * (g.W * 0.32), y = g.stack[1] - 10 - t * 30 - Math.sin(t * 5) * 6; sm.push('<circle class="apv-smoke" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1((g.phone ? 5 : 7) + t * (g.phone ? 10 : 16) * (0.4 + F)) + '"/>'); }
      EL.smoke.innerHTML = sm.join('');
      smoke.place([g.stack[0], g.stack[1] - 12, g.stack[0] + g.W * (g.phone ? 0.36 : 0.26), g.stack[1] - 12 - (g.phone ? 40 : 30)]);
      // the cloud over the lake and its rain, tinted by the rain's pH
      var cx = (L.x0 + L.x1) / 2, cy = g.phone ? 70 : 74, cw = (L.x1 - L.x0) * 0.7;
      EL.cloud.innerHTML = '<path class="apv-cloud" d="M' + r1(cx - cw / 2) + ' ' + r1(cy + 16) + ' Q' + r1(cx - cw / 2 - 10) + ' ' + r1(cy - 10) + ' ' + r1(cx - cw / 4) + ' ' + r1(cy - 12) + ' Q' + r1(cx - cw / 8) + ' ' + r1(cy - 34) + ' ' + r1(cx + cw / 8) + ' ' + r1(cy - 18) + ' Q' + r1(cx + cw / 2 + 10) + ' ' + r1(cy - 24) + ' ' + r1(cx + cw / 2) + ' ' + r1(cy + 16) + ' Z"/>';
      var dr = [], col = phColor(rain);
      for(var j = 0; j < (g.phone ? 18 : 30); j++){ var x2 = cx - cw * 0.45 + hash(j, 4) * cw * 0.9, y2 = cy + 26 + hash(j, 8) * (L.y0 - cy - 40); dr.push('<path class="apv-drop" style="fill:' + col + '" d="M' + r1(x2) + ' ' + r1(y2) + ' q3 6 0 8 q-3 -2 0 -8 Z"/>'); }
      EL.rain.innerHTML = dr.join('');
      EL.lake.setAttribute('style', 'fill:' + lakeColor(lake));
      // the animals: each one is in the lake while the drawn pH is at or above what it needs
      var here = 0, gone = [];
      ANIMALS.forEach(function(a, i){ var ok = lake >= a.ph - 1e-9, e = EL.anEl[i]; if(e._ok !== ok){ e._ok = ok; e.classList.toggle('is-gone', !ok); } if(ok) here++; else gone.push(a.name); });
      g.here = here;
      // the marks on the ruler: rain and lake
      var R = g.ruler, mk2 = [];
      mk2.push('<path class="apv-rmark is-rain" style="fill:' + col + '" d="M' + r1(R.x - 14) + ' ' + r1(phY(rain) - 8) + ' q6 9 0 14 q-6 -5 0 -14 Z"/>');
      mk2.push('<rect class="apv-rmark is-lake" style="fill:' + lakeColor(lake) + '" x="' + r1(R.x - 20) + '" y="' + r1(phY(lake) - 5) + '" width="13" height="10" rx="3"/>');
      var cx2 = (L.x0 + L.x1) / 2, cw2 = (L.x1 - L.x0) * 0.7, cyy = g.phone ? 70 : 74;
      mk2.push(pill(cx2 - cw2 / 2 - 6, cyy + 30, 'Rain ' + rain.toFixed(1), 'is-rain', f.pill, 'end'));
      mk2.push(g.phone ? pill((L.x0 + L.x1) / 2 + 6, L.y0 - f.pill, 'Lake ' + lake.toFixed(1), 'is-lake', f.pill, 'middle') : pill(L.x0 + 8, L.y0 - f.pill, 'Lake ' + lake.toFixed(1), 'is-lake', f.pill, 'start'));
      if(Math.abs(phY(5.6) - phY(rain)) > 12 && Math.abs(phY(5.6) - phY(lake)) > 12) mk2.push(T_(R.x - 20, phY(5.6) + 4, 'clean rain 5.6', 'apv-cleann', 'end', f.small));
      EL.marks.innerHTML = mk2.join('');
      g.shownRain = rain; g.shownLake = lake;
      if(st.take) cause.take(st.lime ? 'Limestone (CaCO₃) neutralizes the acid: the same rain at pH ' + rain.toFixed(1) + ' leaves the lake at pH ' + lake.toFixed(1) + '.' : 'SO₂ and NOx turn into sulfuric and nitric acid in the clouds. On granite nothing neutralizes it: the lake fell to pH ' + lake.toFixed(1) + ' and ' + gone.length + ' of 9 kinds of animals are gone.');
      else cause.set([{ t: 'SO₂ and NOx ' + Math.round(F * 100) + '% of 1970s', role: 'q' }, { t: 'rain pH ' + rain.toFixed(1), role: 'rain' }, { t: (st.lime ? 'limestone' : 'granite') + ' lake pH ' + lake.toFixed(1), role: 'lake' }, { t: gone.length ? gone.length + ' of 9 animals gone' : 'all 9 animals live', role: 'an' }]);
      live.textContent = cause.text();
    }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      if(drawnTab !== st.tab){ drawnTab = st.tab; EL = {}; drawn = ''; drawnA = ''; defsOnce(); }
      var smogT = st.tab === 'smog';
      sun.hide(!smogT); traffic.hide(!smogT); invTap.el.hidden = !smogT; player.el.hidden = !smogT;
      smoke.hide(smogT); rockTap.el.hidden = smogT;
      if(smogT){ paintSmog(); sun.place(); } else paintAcid();
      if(cue.active()) cue.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = '';
      paint();
      if(cue.active()) cue.place();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'smog' ? [
        { id: 'sun', text: 'Drag the sun across the sky. Gray NO comes out with the morning rush; as the sun climbs, violet ozone builds and peaks after midday.', target: function(){ return sun.knob || sun.el; } },
        { id: 'inv', text: 'Tap the weather station to put a warm layer over the valley: the air cannot rise through it, so everything stays low and builds up.', target: function(){ return invTap.el; } },
        { id: 'cars', text: 'This quiet knob on the road sets the traffic: fewer cars, less NO and less ozone.', target: function(){ return knobEl(traffic); } }]
        : [{ id: 'smoke', text: 'Drag the smoke to set the plant’s SO₂ and NOx: the rain’s pH falls on the ruler, and the lake follows.', target: function(){ return knobEl(smoke); } },
           { id: 'rock', text: 'Tap the rock under the lake to swap granite for limestone, which neutralizes acid.', target: function(){ return rockTap.el; } }];
      tour = K.tour({ key: 'apenv-ap-' + st.tab, label: 'Show me how', steps: steps });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="apv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Smog: made in the air by sunlight</h3>' +
        '<p>Car engines put out <b>NO</b> (nitrogen and oxygen from the air combine in the hot engine) and VOCs, most of it in the morning rush. NO turns into <b>NO₂</b> in the air. Sunlight splits NO₂: NO₂ + light → NO + O, then O + O₂ → <b>O₃</b>, ozone. NO destroys ozone again (NO + O₃ → NO₂ + O₂), but radicals from VOCs turn NO into NO₂ without using ozone, so through a sunny morning ozone piles up and peaks in the early afternoon. After sunset nothing makes it, and the evening rush’s NO uses it up. Ozone is a <b>secondary</b> pollutant; NO, CO, SO₂ and VOCs are <b>primary</b>. Ozone high in the stratosphere shields us from UV; ozone at the ground harms lungs and plants.</p>' +
        '<p>The dots are the model’s values: their density is the concentration (each dot is ' + DOT + ' ppb over the whole air box), in the layer the air mixes through, deep on a sunny afternoon, shallow at night, and held under the lid in an inversion. The model is a one-box model of a city’s air fitted to the classic timing; the numbers are illustrative, not a forecast.</p>' +
        '<h3 class="ls-title-l">A thermal inversion</h3>' +
        '<p>Normally air cools with height (about 6.5 °C per km), so warm air near the ground rises and carries pollution up and away. In an <b>inversion</b> a warm layer sits over cooler, denser air, which cannot rise through it: pollution is trapped under the lid. Valleys and basins (Salt Lake City, Los Angeles, Mexico City) on calm, clear nights are where they form most.</p>' +
        '<h3 class="ls-title-l">Acid rain and the rock</h3>' +
        '<p>Clean rain is already slightly acidic, about <b>pH 5.6</b>, because CO₂ forms weak carbonic acid. <b>SO₂</b> (from burning coal) and <b>NOx</b> (from engines and power plants) form sulfuric and nitric acid and lower it further. Each 1 pH unit is 10 times the hydrogen ions. <b>Limestone</b> (CaCO₃) neutralizes acid; <b>granite</b> has almost none, so lakes on it acidify. VOCs and particulates do not cause acid rain, and SO₂ is not a greenhouse gas.</p>' +
        T.dataTable(['Animal', 'Lowest pH it lives in'], ANIMALS.map(function(a){ return [a.name, a.ph.toFixed(1)]; }), 'The lowest pH each animal tolerates (EPA)') +
        '<p>The rain’s pH is worked out from the hydrogen ions the plant’s SO₂ and NOx add to clean rain; the lake’s response to granite or limestone is illustrative. Sources: EPA, “Ground-level ozone basics” and “Effects of acid rain”; USGS (pH of rain).</p>';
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
      if(s.mode() === 'explore') cue.show();
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }

    window.__apv = { G: function(){ return G; }, S: function(){ return st; }, busy: function(){ return !!raf || player.playing(); }, day: day, shownF: function(){ return shownF; },
      set: function(o){ player.stop(); cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.h != null){ st.h = o.h; sun.value(o.h); }
        if(o.cars != null){ st.cars = o.cars; traffic.value(o.cars); drawn = ''; }
        if(o.inv != null && o.inv !== st.inv){ st.inv = o.inv; invTap.pressed(st.inv); drawn = ''; }
        if(o.f != null){ st.f = o.f; shownF = o.f; smoke.value(o.f); }
        if(o.lime != null && o.lime !== st.lime){ st.lime = o.lime; rockTap.pressed(st.lime); drawnA = ''; }
        st.take = !!o.take; paint(); },
      smoke: function(v){ st.f = v; smoke.value(v); ease(); } };
    return {
      studio: studio,
      stop: function(){ player.stop(); cancelAnimationFrame(raf); raf = 0; shownF = st.f; },
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { player.stop(); cancelAnimationFrame(raf); raf = 0; shownF = st.f; stopTour(); hideCue(false); }
      }
    };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'air-pollution', noun: 'drill',
      generate: function(r, ctx, type){ return A.generate(r, ctx, type); },
      types: [{ value: 'smog', label: 'Read the smog curves' }, { value: 'inversion', label: 'Thermal inversion' }, { value: 'ph', label: 'Acid rain and pH' }, { value: 'reduce', label: 'Match the fix to the pollutant' }, { value: 'pct', label: 'Percent change in emissions' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { smog: 'Which curve is which?', inversion: 'A lid on the valley', ph: 'How much more acidic?', reduce: 'The right fix', pct: 'How much did emissions change?' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; api.st.try = null; figure(api.fig, api.problem, api.st); },
      // a wrong 'how many times' is drawn on the pH scale: where that factor would put the rain
      onTry: function(s, att, api){ if(s.key === 'times'){ api.st.try = att.value; figure(api.fig, api.problem, api.st); } },
      refit: function(api){ figure(api.fig, api.problem, api.st); }
    });
  }
  function figure(el, p, st){
    var g = p.figure, phone = (window.innerWidth || 1280) <= 640, W = phone ? 360 : 640, H = phone ? 280 : 300, inner = '', label = '';
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'smog' || g.kind === 'inversion' || g.kind === 'pct') H = T.figSize(W, H, { max: 0.72 })[1];
    if(g.kind === 'smog'){
      var d = A.smogDay({ cars: g.cars, sun: g.sun == null ? 1 : g.sun, rush: g.rush }), labs = {}, sp = SP.filter(function(s){ return s.k !== 'VOC'; }), ask = p.given && p.given.ask || 'O3';
      g.order.forEach(function(k, i){ labs[k] = st.o3 && k === ask ? ({ O3: 'O₃', NO: 'NO', NO2: 'NO₂' })[k] : st.first && k !== 'O3' && ask === 'O3' ? ({ NO: 'NO', NO2: 'NO₂' })[k] : 'Curve ' + (i + 1); });
      var ordered = g.order.map(function(k){ return sp.filter(function(s){ return s.k === k; })[0]; });
      inner = curves(0, 0, W, H, d, null, { labels: labs, species: ordered.map(function(s, i){ return st.o3 && s.k === ask ? s : { k: s.k, label: s.label, cls: 'ap-neutral ap-n' + i }; }) });
      label = 'Three pollutant curves through a day, labeled curve 1, 2 and 3; they peak at ' + g.order.map(function(k, i){ return 'curve ' + (i + 1) + ' ' + A.clock(d.peaks[k].hour); }).join(', ') + '.';
    } else if(g.kind === 'inversion'){
      // the problem's own balloon readings, drawn as temperature against height; the warm layer is shaded once read
      var pts = g.pts || A.inversionProfile(!!g.on).pts, tmin = Math.floor(Math.min.apply(null, pts.map(function(q){ return q[1]; })) / 2) * 2 - 2, tmax = Math.ceil(Math.max.apply(null, pts.map(function(q){ return q[1]; })) / 2) * 2 + 2;
      var Li = 60, Ri = W - 20, Ti = 26, Bi = H - 34, Xi = function(t){ return Li + (t - tmin) / (tmax - tmin) * (Ri - Li); }, Yi = function(z){ return Bi - z / 900 * (Bi - Ti); }, oi = [];
      [0, 300, 600, 900].forEach(function(z){ oi.push(line(Li, Yi(z), Ri, Yi(z), 'ap-grid')); oi.push(txt(Li - 6, Yi(z) + 4, z + ' m', 'ap-t ap-tk', 'end')); });
      for(var tt = tmin; tt <= tmax; tt += (tmax - tmin > 16 ? 4 : 2)) oi.push(txt(Xi(tt), Bi + 16, String(tt).replace('-', '−') + '°', 'ap-t ap-tk', 'middle'));
      if(st.layer && g.on) oi.push('<rect class="ap-lidband" x="' + n2(Li) + '" y="' + n2(Yi(g.top)) + '" width="' + n2(Ri - Li) + '" height="' + n2(Yi(g.base) - Yi(g.top)) + '"/>' + txt(Li + 6, Yi(g.top) - 6, 'Warm layer: the lid', 'ap-t ap-s ap-b ap-on-lid'));
      oi.push('<polyline class="ap-prof" points="' + pts.map(function(q){ return n2(Xi(q[1])) + ',' + n2(Yi(q[0])); }).join(' ') + '"/>');
      pts.filter(function(q){ return q[0] % 100 === 0; }).forEach(function(q){ oi.push('<circle class="ap-dot ap-o3" cx="' + n2(Xi(q[1])) + '" cy="' + n2(Yi(q[0])) + '" r="3.2"/>'); });
      oi.push(line(Li, Bi, Ri, Bi, 'ap-axisl')); oi.push(txt(Li, Ti - 10, 'Height above the city', 'ap-t ap-s ap-b')); oi.push(txt(Ri, Bi + 30, 'Temperature (°C)', 'ap-t ap-s ap-b', 'end'));
      inner = oi.join(''); label = 'Temperature against height over the city: ' + pts.filter(function(q){ return q[0] % 300 === 0; }).map(function(q){ return q[0] + ' m ' + q[1] + ' °C'; }).join(', ') + '.';
    } else if(g.kind === 'ph'){
      var hasBuf = p.steps.some(function(x){ return x.key === 'buffer'; });
      H = hasBuf ? 380 : 200;
      var L = 20, R = W - 20, y = hasBuf ? 64 : H * 0.45, X = function(v){ return L + v / 14 * (R - L); }, o = [];
      for(var v = 0; v < 14; v++) o.push('<rect x="' + n2(X(v)) + '" y="' + n2(y - 14) + '" width="' + n2(X(1) - X(0)) + '" height="28" style="fill:' + phColor(v + 0.5) + '"/>' + txt(X(v + 0.5), y + 30, String(v + (v ? 0 : 0)), 'ap-t ap-tk', 'middle'));
      o.push(txt(X(14), y + 30, '14', 'ap-t ap-tk', 'middle'));
      [[p.given.a, p.given.lake ? 'Lake now' : 'Rain here'], [p.given.b, p.given.lake ? 'Lake before' : p.given.b === 5.6 ? 'Clean rain' : 'Cleaner rain']].forEach(function(m, k){ o.push(line(X(m[0]), y - 26, X(m[0]), y + 16, 'ap-cursor')); o.push(txt(X(m[0]), y - 32 - k * 16, m[1] + ' ' + m[0].toFixed(1), 'ap-t ap-b', 'middle')); });
      o.push(txt(L, y + 54, 'More acidic', 'ap-t ap-s ap-b')); o.push(txt(R, y + 54, 'More basic', 'ap-t ap-s ap-b', 'end'));
      if(st.try != null && isFinite(st.try) && st.try > 0 && !st.times){
        // factor f = 10^(b - pH), so the student's factor puts the rain at pH b - log10(f)
        var tp = Math.max(0, Math.min(14, p.given.b - Math.log10(st.try)));
        o.push(line(X(tp), y - 26, X(tp), y + 16, 'ap-trym') + txt(X(tp), y + 70, 'Your ' + T.F(st.try, 0) + '× puts it at pH ' + T.F(tp, 1), 'ap-t ap-b ap-try-t', 'middle'));
      }
      if(st.times) o.push(txt((X(p.given.a) + X(p.given.b)) / 2, y + 78, '10^' + T.F(p.given.b - p.given.a, 1) + ' = ' + T.F(p.given.times, 0) + ' times', 'ap-t ap-b ap-c-o3', 'middle'));
      if(hasBuf){
        // the same rain on two lakes: granite (no buffer) and limestone; their pH shows once the buffer step is done
        var gy2 = y + 128, lw2 = (W - 60) / 2;
        [[false, 'Granite'], [true, 'Limestone']].forEach(function(b, k){
          var x0 = 20 + k * (lw2 + 20), lp = A.lakePH(p.given.a, b[0]), shown = st.buffer;
          o.push('<rect class="' + (b[0] ? 'ap-lime' : 'ap-granite') + '" x="' + n2(x0) + '" y="' + n2(gy2) + '" width="' + n2(lw2) + '" height="' + n2(H - gy2 - 8) + '" rx="8"/>');
          for(var r2 = 0; r2 < 8; r2++){ var rx2 = x0 + lw2 * 0.2 + r2 * lw2 * 0.085; o.push('<line class="ap-drop" x1="' + n2(rx2) + '" y1="' + n2(gy2 - 34 + (r2 % 2) * 8) + '" x2="' + n2(rx2 - 4) + '" y2="' + n2(gy2 - 20 + (r2 % 2) * 8) + '" style="stroke:' + phColor(p.given.a) + '"/>'); }
          o.push(txt(x0 + lw2 / 2, gy2 - 42, 'Rain pH ' + p.given.a.toFixed(1), 'ap-t ap-s ap-b', 'middle'));
          o.push('<path class="ap-lake" style="fill:' + (shown ? phColor(lp) : 'var(--paper)') + '" d="M' + n2(x0 + 14) + ' ' + n2(gy2) + ' C' + n2(x0 + 24) + ' ' + n2(gy2 + 90) + ' ' + n2(x0 + lw2 - 24) + ' ' + n2(gy2 + 90) + ' ' + n2(x0 + lw2 - 14) + ' ' + n2(gy2) + 'Z"/>');
          o.push('<g class="ap-tag"><rect x="' + n2(x0 + lw2 / 2 - 50) + '" y="' + n2(gy2 + 20) + '" width="100" height="24" rx="12"/>' + txt(x0 + lw2 / 2, gy2 + 37, shown ? 'Lake pH ' + f1(lp) : 'Lake pH ?', 'ap-t ap-b ap-tag-t', 'middle') + '</g>');
          o.push(txt(x0 + 10, H - 18, b[1] + ' bedrock', 'ap-t ap-s ap-on-rock'));
        });
      }
      inner = o.join(''); label = 'A pH scale from 0 to 14 with the rain at pH ' + p.given.a.toFixed(1) + ' and the comparison at ' + p.given.b.toFixed(1) + '.' + (hasBuf ? ' Below it the same rain falls on a lake on granite and a lake on limestone' + (st.buffer ? ': the granite lake reaches pH ' + f1(A.lakePH(p.given.a, false)) + ', the limestone lake ' + f1(A.lakePH(p.given.a, true)) + '.' : '.') : '');
    } else if(g.kind === 'reduce'){
      // the pollutant's real source, drawn; its fix appears on it once answered
      var P = A.POLL[g.id], o2 = [], stack = g.id === 'SO2' || g.id === 'PM', pump = g.id === 'VOC', gy = 150;
      H = 190;
      o2.push('<rect class="ap-ground2" x="0" y="' + gy + '" width="' + W + '" height="40"/>');
      if(stack){
        o2.push('<rect class="ap-bldg" x="40" y="80" width="120" height="70" rx="3"/><rect class="ap-stack" x="128" y="18" width="20" height="62"/>');
        if(st.fix) o2.push('<rect class="ap-fixbox" x="164" y="60" width="78" height="54" rx="6"/>' + txt(203, 92, g.id === 'SO2' ? 'Scrubber' : 'Precipitator', 'ap-t ap-s ap-b', 'middle') + line(148, 70, 164, 80, 'ap-pipe') + line(242, 80, 262, 46, 'ap-pipe'));
        for(var q = 0; q < 4; q++) o2.push('<circle class="ap-plume" cx="' + n2((st.fix ? 266 : 140) + q * 22) + '" cy="' + n2(14 - q * 3) + '" r="' + n2(8 + q * 4) + '" opacity="' + (st.fix ? 0.12 : 0.5) + '"/>');
      } else if(pump){
        o2.push('<rect class="ap-pump" x="70" y="62" width="54" height="88" rx="6"/><rect class="ap-pumpwin" x="80" y="74" width="34" height="22" rx="3"/><path class="ap-hose" d="M124 90 q30 6 34 40"/><rect class="ap-nozzle" x="150" y="128" width="18" height="10" rx="3"/>');
        o2.push('<g class="ap-car" transform="translate(180 108) scale(4)"><rect x="0" y="0" width="14" height="6" rx="2"/><circle cx="3" cy="6" r="1.8"/><circle cx="11" cy="6" r="1.8"/></g>');
        for(var vq = 0; vq < 3; vq++) o2.push('<path class="ap-vapor" d="M' + (162 + vq * 8) + ' 124 q-6 -10 0 -20 t0 -20" opacity="' + (st.fix ? 0.12 : 0.7) + '"/>');
        if(st.fix) o2.push(txt(159, 158 + 18, 'Vapor recovery', 'ap-t ap-s ap-b', 'middle'));
      } else {
        o2.push('<g class="ap-car" transform="translate(60 96) scale(8)"><rect x="0" y="0" width="14" height="6" rx="2"/><circle cx="3" cy="6" r="1.8"/><circle cx="11" cy="6" r="1.8"/></g>');
        o2.push('<rect class="ap-pipe2" x="20" y="134" width="44" height="6" rx="3"/>');
        if(st.fix) o2.push(g.id === 'Pb' ? txt(44, 176, 'Unleaded gasoline', 'ap-t ap-s ap-b') : '<rect class="ap-fixbox" x="36" y="126" width="30" height="20" rx="5"/>' + txt(44, 176, 'Catalytic converter', 'ap-t ap-s ap-b'));
        for(var e2 = 0; e2 < 3; e2++) o2.push('<circle class="ap-exh2" cx="' + (14 - e2 * 10) + '" cy="' + (136 - e2 * 6) + '" r="' + (5 + e2 * 3) + '" opacity="' + (st.fix ? 0.15 : 0.6) + '"/>');
      }
      var tx = Math.max(W * 0.5, 290);
      var hide = p.given && p.given.back && !st.fix;
      o2.push(txt(tx, 50, hide ? 'Which pollutant?' : esc(P.name), 'ap-t ap-b'));
      if(!hide) o2.push(txt(tx, 72, 'From ' + esc(P.src), 'ap-t ap-s ap-muted'));
      if(st.fix && W > 500) o2.push(txt(tx, 100, 'Fix: ' + esc(P.fix.split(' (')[0].split(', ')[0].replace(/^a /, '')), 'ap-t ap-s ap-b ap-c-o3'));
      inner = o2.join(''); label = 'The source of ' + P.name + ': ' + P.src + (st.fix ? ', with its fix: ' + P.fix : '') + '.';
    } else if(g.kind === 'pct'){
      var S = g.S, L2 = 70, R2 = W - 30, B2 = H - 40, T2 = 30, mx = S.from * 1.15, o3 = [];
      var Y2 = function(v){ return B2 - v / mx * (B2 - T2); };
      o3.push(txt(L2, 16, esc(S.unit), 'ap-t ap-tk'));
      [[S.y0, S.from], [S.y1, S.to]].forEach(function(b, k){ var x = L2 + (R2 - L2) * (0.2 + k * 0.45), bw = (R2 - L2) * 0.22; o3.push('<rect class="ap-bar' + (k ? ' is-new' : '') + '" x="' + n2(x) + '" y="' + n2(Y2(b[1])) + '" width="' + n2(bw) + '" height="' + n2(B2 - Y2(b[1])) + '" rx="4"/>' + txt(x + bw / 2, Y2(b[1]) - 6, String(b[1]), 'ap-t ap-b', 'middle') + txt(x + bw / 2, B2 + 18, String(b[0]), 'ap-t ap-tk', 'middle')); });
      o3.push(line(L2, B2, R2, B2, 'ap-axisl'));
      if(st.pct) o3.push(txt((L2 + R2) / 2 + 40, T2 + 20, T.F(p.given.pc, 1) + '%', 'ap-t ap-b ap-c-o3', 'middle'));
      inner = o3.join(''); label = 'Bar chart: ' + S.from + ' ' + S.unit + ' in ' + S.y0 + ' and ' + S.to + ' in ' + S.y1 + '.';
    }
    el.innerHTML = '<figure class="cd-fig ap-qfig"><svg class="ap-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg></figure>';
  }
})();
