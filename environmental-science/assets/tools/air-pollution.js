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
  var FX = window.LevlFx, FA = FX.art;   // drawn scenery and motion (assets/course/scene-fx.js)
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
  var DOT = 5;   // ppb a drawn molecule stands for, in the whole air box; a shallower mixed layer holds fewer at the same density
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
    sceneBox.innerHTML = '<svg class="apv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="apv-bg"></g></svg><svg class="apv-svg apv-over" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="apv-mid"></g><g class="apv-top"></g></svg><div class="apv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), over = sceneBox.querySelector('.apv-over'), gBg = svg.querySelector('.apv-bg'), gMid = over.querySelector('.apv-mid'), gTop = over.querySelector('.apv-top'), fade = sceneBox.querySelector('.apv-fade');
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
    /* the sky by the hour: [top, bottom] */
    var SKY = { night: ['#0A1130', '#22305F'], dawn: ['#6C82BE', '#F9BE8E'], day: ['#4FA3E3', '#CFEAF9'], dusk: ['#4A4C92', '#F2905E'] };
    function skyAt(h){ var s = A.sunAt(h), low = h < 12 ? SKY.dawn : SKY.dusk, t; if(s <= 0){ t = h < 12 ? clamp((h - 5) / 1, 0, 1) : clamp(1 - (h - 19) / 1.2, 0, 1); return [mixC(SKY.night[0], low[0], t * 0.7), mixC(SKY.night[1], low[1], t * 0.7)]; } t = clamp(s / 0.42, 0, 1); return [mixC(mixC(SKY.night[0], low[0], 0.7 + 0.3 * clamp(s * 8, 0, 1)), SKY.day[0], t), mixC(mixC(SKY.night[1], low[1], 0.7 + 0.3 * clamp(s * 8, 0, 1)), SKY.day[1], t)]; }
    function toRgb(c){ if(c[0] === '#'){ var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; } return c.match(/\d+/g).map(Number); }
    function mixC(a, b, t){ a = toRgb(a); b = toRgb(b); return 'rgb(' + a.map(function(v, i){ return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }
    /* one tower: a lit side and a shaded side, glass by day; its lit windows go in the night group */
    function tower(x, y, w, h, i, lit){
      var P = [['#D9B48F', '#B98E68'], ['#A9BDD0', '#8099B0'], ['#C7CDD4', '#9FA8B3'], ['#D8C7A8', '#B5A07B'], ['#93A9BF', '#6F879F'], ['#C98F78', '#A56C57']][i % 6], cols = w > 38 ? 5 : w > 26 ? 4 : 3, rows = Math.max(2, Math.floor((h - 8) / 11)), gx = w * 0.72 / cols, o = '', y0 = y - h;
      o += '<rect x="' + r1(x) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + P[0] + '"/><rect x="' + r1(x + w * 0.76) + '" y="' + r1(y0) + '" width="' + r1(w * 0.24) + '" height="' + r1(h) + '" fill="' + P[1] + '"/><rect x="' + r1(x - 1.5) + '" y="' + r1(y0 - 3) + '" width="' + r1(w + 3) + '" height="4" fill="' + P[1] + '"/>';
      if(i % 3 === 0) o += '<rect x="' + r1(x + w * 0.2) + '" y="' + r1(y0 - 10) + '" width="' + r1(w * 0.26) + '" height="8" fill="' + P[1] + '"/>'; if(i % 4 === 1) o += '<path d="M' + r1(x + w * 0.4) + ' ' + r1(y0 - 3) + 'v-13" stroke="#5E6B78" stroke-width="1.6"/>';
      var d = ''; for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++){ var wx = x + w * 0.05 + c * gx, wy = y0 + 6 + r * 11; d += 'M' + r1(wx) + ' ' + r1(wy) + 'h' + r1(gx * 0.62) + 'v6h-' + r1(gx * 0.62) + 'z'; if(hash(i * 31 + r * 7 + c, 4) > 0.46) lit.push('M' + r1(wx) + ' ' + r1(wy) + 'h' + r1(gx * 0.62) + 'v6h-' + r1(gx * 0.62) + 'z'); }
      return o + '<path d="' + d + '" fill="#DDF0FA" opacity=".85"/>';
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
      var g = G, f = g.f, W = g.W, d = day(), y = g.ground, hz = g.horizon, b = [], lit = [], ph = g.phone;
      b.push('<defs>' + FA.grad('apv-sk', [[0, '#4FA3E3'], [1, '#CFEAF9']]) + FA.grad('apv-m1', [[0, '#8FA9C6'], [1, '#C3D5E4']]) + FA.grad('apv-m2', [[0, '#5F8A78'], [1, '#9DBE9A']]) + FA.grad('apv-hl', [[0, '#5C9A4E'], [1, '#8CBD62']]) + '</defs>');
      b.push('<rect class="apv-sky" x="0" y="0" width="' + W + '" height="' + r1(y) + '" fill="url(#apv-sk)"/><g class="apv-stars">' + FA.stars(W, hz * 0.8, ph ? 40 : 80, 3) + '</g><g class="apv-sunw"></g>');
      b.push('<g class="apv-dayc">' + FA.cloud(W * 0.1, ph ? 88 : 62, ph ? 70 : 120, { i: 1, op: 0.85 }) + FA.cloud(W * 0.72, ph ? 112 : 84, ph ? 80 : 150, { i: 0, op: 0.9 }) + (ph ? '' : FA.cloud(W * 0.44, 40, 90, { i: 3, op: 0.7 })) + '</g>');
      // the valley: far peaks, wooded ridges, then the two hills that hold the air in
      b.push('<path fill="url(#apv-m1)" d="' + FA.ridge(0, W, hz - 6, ph ? 60 : 104, ph ? 7 : 11, 4, y) + '"/><path fill="url(#apv-m2)" d="' + FA.ridge(0, W, hz + 14, ph ? 34 : 52, ph ? 6 : 9, 9, y, true) + '"/>');
      b.push('<path fill="url(#apv-hl)" d="M0 ' + r1(y) + 'V' + r1(hz - 48) + 'C' + r1(W * 0.1) + ' ' + r1(hz - 74) + ' ' + r1(W * 0.17) + ' ' + r1(hz - 18) + ' ' + r1(W * 0.22) + ' ' + r1(hz + 12) + 'S' + r1(W * 0.3) + ' ' + r1(y - 4) + ' ' + r1(W * 0.34) + ' ' + r1(y) + 'z"/><path fill="url(#apv-hl)" d="M' + W + ' ' + r1(y) + 'V' + r1(hz - 60) + 'C' + r1(W * 0.9) + ' ' + r1(hz - 84) + ' ' + r1(W * 0.83) + ' ' + r1(hz - 22) + ' ' + r1(W * 0.78) + ' ' + r1(hz + 12) + 'S' + r1(W * 0.7) + ' ' + r1(y - 4) + ' ' + r1(W * 0.66) + ' ' + r1(y) + 'z"/>');
      var tr = ph ? 7 : 15, slope = function(q){ return q < 0.1 ? hz - 50 : hz - 50 + (y - hz + 50) * Math.pow((q - 0.1) / 0.2, 0.8); };
      for(var t = 0; t < tr; t++){ var q = 0.015 + 0.235 * hash(t, 21), yy = Math.min(y - 3, slope(q) + 10 + hash(t, 22) * 34), th = (ph ? 20 : 30) + hash(t, 23) * 12; b.push(FA.tree(W * q, yy, th, t % 3 ? 'pine' : 'oak', 1, t)); b.push(FA.tree(W * (1 - q * 0.98), Math.min(y - 3, yy - 6), th, t % 3 === 1 ? 'oak' : 'pine', 1, t + 40)); }
      // the city: a far skyline, then the towers
      var bx0 = W * (ph ? 0.2 : 0.26), bx1 = W * (ph ? 0.82 : 0.76), n = ph ? 9 : 15, bw = (bx1 - bx0) / n, i, wsx = W * (ph ? 0.5 : 0.62);
      for(i = 0; i < n + 2; i++){ var fh = (ph ? 34 : 50) + hash(i, 12) * (ph ? 40 : 62); b.push('<rect x="' + r1(bx0 + (i - 0.8) * bw * 0.92) + '" y="' + r1(y - fh) + '" width="' + r1(bw * 0.86) + '" height="' + r1(fh) + '" fill="#8FA5B8" opacity=".75"/>'); }
      for(i = 0; i < n; i++){ var x = bx0 + i * bw, hh = (ph ? 26 : 36) + hash(i, 2) * (ph ? 34 : 56), has = wsx >= x && wsx < x + bw; if(has) hh = ph ? 64 : 96; b.push(!has && (i === 0 || i === n - 1) ? EA.house(x + 2, y, bw - 4, Math.min(hh, bw * 0.75), { k: i }) : tower(x + 1, y, bw - 2.5, hh, i + 2, lit)); }
      b.push(FA.tree(bx0 - 10, y, ph ? 24 : 36, 'oak', 1, 71) + FA.tree(bx1 + 12, y, ph ? 26 : 40, 'oak', 1, 72));
      b.push('<rect class="apv-nshade" x="0" y="0" width="' + W + '" height="' + r1(y) + '" fill="#0B1236"/><path class="apv-nlit" fill="#FFE08A" d="' + lit.join('') + '"/>');
      // the highway on the valley floor
      b.push('<rect class="apv-road" x="0" y="' + r1(g.ground) + '" width="' + W + '" height="' + r1(g.phone ? 20 : 24) + '"/><line class="apv-lane" x1="0" x2="' + W + '" y1="' + r1(g.ground + (g.phone ? 10 : 12)) + '" y2="' + r1(g.ground + (g.phone ? 10 : 12)) + '"/>');
      b.push('<rect class="apv-soil" x="0" y="' + r1(g.ground + (g.phone ? 20 : 24)) + '" width="' + W + '" height="' + r1(g.strip.y - g.ground - 10) + '"/>');
      b.push('<path stroke="#E9EDF0" stroke-width="1.6" opacity=".8" d="M0 ' + r1(g.ground + 1.5) + 'H' + W + '"/>' + FA.grass(0, W, g.ground + (g.phone ? 22 : 26), 5, ph ? 60 : 150, 5));
      var ws = [wsx, g.ground - (g.phone ? 86 : 118)]; g.ws = ws;
      // the strip: the day's curves, the same colors as the dots
      var S0 = g.strip, mx = Math.max(80, niceMax(Math.max(d.peaks.NO.value, d.peaks.NO2.value, d.peaks.O3.value) * 1.08)), X = function(t){ return S0.x + S0.w * t / 24; }, Y = function(v){ return S0.y + S0.h - S0.h * Math.min(v, mx) / mx; };
      g.sX = X; g.sY = Y; g.sMax = mx;
      b.push('<rect class="apv-strip" x="' + r1(S0.x - (g.phone ? 40 : 58)) + '" y="' + r1(S0.y - (g.phone ? 22 : 26)) + '" width="' + r1(S0.w + (g.phone ? 52 : 80)) + '" height="' + r1(S0.h + (g.phone ? 44 : 50)) + '" rx="10"/>');
      [0, mx / 2, mx].forEach(function(v){ b.push('<line class="apv-grid" x1="' + r1(S0.x) + '" x2="' + r1(S0.x + S0.w) + '" y1="' + r1(Y(v)) + '" y2="' + r1(Y(v)) + '"/>' + T_(S0.x - 6, Y(v) + 4, String(Math.round(v)), 'apv-tk', 'end', f.small)); });
      [6, 12, 18].forEach(function(t){ b.push(T_(X(t), S0.y + S0.h + f.small + 4, t === 12 ? 'noon' : t > 12 ? (t - 12) + ' p.m.' : t + ' a.m.', 'apv-tk', 'middle', f.small)); });
      b.push(T_(S0.x, S0.y - 8, 'The day’s air (ppb)', 'apv-stt', 'start', f.small));
      SPC.forEach(function(s, k){ var pts = []; for(var j = 0; j < d.hours.length; j += 2) pts.push(r1(X(d.hours[j])) + ',' + r1(Y(d[s.k][j]))); b.push('<polyline class="apv-curve is-' + s.k + '" points="' + pts.join(' ') + '"/>'); });
      var lx = S0.x + S0.w; [['O3', 'Ozone'], ['NO2', 'NO₂'], ['NO', 'NO']].forEach(function(s){ var wv = tw(s[1], f.small, 900); b.push('<circle class="apv-d is-' + s[0] + '" cx="' + r1(lx - wv - 9) + '" cy="' + r1(S0.y - 12) + '" r="4.5"/>' + T_(lx, S0.y - 8, s[1], 'apv-leg is-' + s[0], 'end', f.small)); lx -= wv + 26; });
      gBg.innerHTML = b.join('');
      EL.stop0 = gBg.querySelectorAll('#apv-sk stop')[0]; EL.stop1 = gBg.querySelectorAll('#apv-sk stop')[1];
      ['stars', 'sunw', 'dayc', 'nshade', 'nlit'].forEach(function(k){ EL[k] = gBg.querySelector('.apv-' + k); });
      // the molecules: one element each, pooled per gas
      gMid.innerHTML = ''; gTop.innerHTML = '';
      EL.lid = mk('g'); gMid.appendChild(EL.lid);
      EL.dots = {}; SPC.forEach(function(s){ var grp = mk('g', 'apv-dots'); gMid.appendChild(grp); EL.dots[s.k] = { g: grp, els: [] }; });
      EL.cars = mk('g'); gMid.appendChild(EL.cars);
      EL.carEls = []; 
      EL.cur = mk('g'); gTop.appendChild(EL.cur);
      EL.pills = mk('g'); gTop.appendChild(EL.pills);
      EL.ws = mk('g'); gTop.appendChild(EL.ws); EL.ws.innerHTML = WS();
      invTap.place([ws[0] - 24, ws[1] - 28, 48, 54]);
      traffic.place([W * 0.08, g.ground + (g.phone ? 10 : 12), W * 0.5, g.ground + (g.phone ? 10 : 12)]);
    }
    /* a molecule of each gas in the gas's own color: NO two atoms, NO2 and ozone three */
    var MOL = {}; function molArt(k){ if(MOL[k]) return MOL[k]; var u = G.phone ? 0.78 : 1; return (MOL[k] = k === 'NO' ? FA.mol([[-4 * u, 1, 5 * u, '#A3ABB5'], [4 * u, -1, 5.4 * u, '#6C7480']]) : k === 'NO2' ? FA.mol([[-6.6 * u, 3 * u, 5.2 * u, '#A0522D'], [6.6 * u, 3 * u, 5.2 * u, '#A0522D'], [0, -2.4 * u, 5.6 * u, '#D08A5A']]) : FA.mol([[-6.8 * u, 3.2 * u, 5.6 * u, '#7B4FD6'], [6.8 * u, 3.2 * u, 5.6 * u, '#7B4FD6'], [0, -2.6 * u, 5.8 * u, '#A88AF0']])); }
    function dotsTo(k, n, ceil, salt){
      var P = EL.dots[k], g = G, x0 = 16, x1 = g.W - 16, y0 = g.ground - 10, pad = Math.min(12, (y0 - ceil) * 0.2);
      while(P.els.length < n){ var i = P.els.length, e = mk('g', 'apv-d is-off is-' + k); e.innerHTML = '<g class="fx-float" style="--fx-d:' + r1(9 + hash(i, salt + 3) * 8) + 's;--fx-l:-' + r1(hash(i, salt + 5) * 16) + 's;--fx-x:' + (g.phone ? 10 : 18) + 'px"><g class="apv-dm">' + molArt(k) + '</g></g>'; e._h = [hash(i, salt), hash(i, salt + 7)]; P.g.appendChild(e); P.els.push(e); }
      P.els.forEach(function(e, i){
        var on = i < n; if(e._on !== on){ e._on = on; if(on) void e.getBoundingClientRect(); e.classList.toggle('is-off', !on); }
        if(on){ var y = y0 - e._h[1] * (y0 - ceil - pad), x = x0 + e._h[0] * (x1 - x0), key = r1(x) + ',' + r1(y); if(e._xy !== key){ e._xy = key; e._p = [x, y]; e.setAttribute('cx', r1(x)); e.setAttribute('cy', r1(y)); e.style.transform = 'translate(' + r1(x) + 'px,' + r1(y) + 'px)'; } }
      });
      return n;
    }
    /* ---- the air itself, on a canvas between the city and the molecules: haze that thickens with the model's NO2 and
       ozone and stops at the layer's top, sunbeams that split NO2, exhaust, and (acid rain) the plume, cloud and rain */
    var air = null, exh = [], beams = [], tBeam = 0, plume = new FX.Smoke({ rate: 13, life: 7, r0: 9, r1: 66, vx: 62, vy: -13, spread: 7, color: '#8D8780', alpha: 0.8 }), rainFx = new FX.Rain({ speed: 330, len: 11, slant: -0.12, w: 2, alpha: 0.85 });
    function startAir(){ if(air){ air.kick(); return; } FX.live(sceneBox); air = FX.canvas(sceneBox, { before: over, step: airStep, draw: function(c, w, h, t, dt){ if(!G) return; if(dt) airStep(dt, t); if(st.tab === 'smog') drawHaze(c, w, h, t); else drawStorm(c, w, h, t); } }); }
    function airStep(dt, t){
      if(!G) return; var g = G;
      if(st.tab === 'smog'){
        // the cars drive (two lanes, two ways); each leaves a little gray exhaust
        (EL.carEls || []).forEach(function(c){ if(!c.on) return; c.x += c.v * dt; if(c.x > g.W + 40) c.x = -40; if(c.x < -40) c.x = g.W + 40; c.el.setAttribute('transform', 'translate(' + r1(c.x) + ' ' + r1(c.y) + ')'); if(Math.random() < dt * 5 && exh.length < 90) exh.push({ x: c.x - Math.sign(c.v) * 17, y: c.y - 2, a: 0, v: c.v * 0.25, r: 0.7 + Math.random() * 0.6 }); });
        for(var i = exh.length - 1; i >= 0; i--){ var q = exh[i]; q.a += dt / 2.6; q.x += q.v * (1 - q.a) * dt; q.y -= (10 + 16 * q.a) * dt; if(q.a >= 1) exh.splice(i, 1); }
        for(i = beams.length - 1; i >= 0; i--){ beams[i].a += dt * 1.5; if(beams[i].a >= 1) beams.splice(i, 1); }
        var s = A.sunAt(st.h); tBeam += dt * s * Math.min(4, (g.ppb ? g.ppb.NO2 : 0) / 14);
        if(tBeam > 1){ tBeam = 0; var L = EL.dots && EL.dots.NO2 ? EL.dots.NO2.els.filter(function(e){ return e._on; }) : []; if(L.length){ var e = L[Math.floor(Math.random() * L.length)]; beams.push({ to: e._p, a: 0 }); } }
      } else if(g.stack){
        var F = shownF; plume.step(dt, g.stack[0], g.stack[1] - 4, { rate: 3 + F * 17, r1: (g.phone ? 34 : 52) * (0.55 + F * 0.8), r0: g.phone ? 6 : 9, vx: g.W * (g.phone ? 0.075 : 0.062), life: g.phone ? 5 : 7 });
        var L2 = g.lake, cx = (L2.x0 + L2.x1) / 2, cw = (L2.x1 - L2.x0) * 0.8; rainFx.step(dt, g.phone ? 70 : 170, cx - cw / 2, cx + cw / 2, g.cloudY + 10, function(x){ return L2.y0 + 1; });
      }
    }
    function drawHaze(c, W, H, t){
      var g = G, s = A.sunAt(st.h), day_ = clamp(s * 5 + 0.25, 0.25, 1), no2 = g.ppb ? g.ppb.NO2 : 0, o3 = g.ppb ? g.ppb.O3 : 0, y0 = g.ground, ce = g.ceil == null ? g.airTop : g.ceil, i;
      c.save(); c.beginPath(); c.rect(0, 0, W, y0); c.clip();
      // light through the air
      if(s > 0.05){ var sp = sunXY(st.h); c.globalCompositeOperation = 'lighter'; for(i = 0; i < 6; i++){ var a = Math.PI * (0.18 + 0.13 * i) + Math.sin(t * 0.12 + i) * 0.03, R = H, wd = 0.035 + 0.02 * hash(i, 2), gr = c.createRadialGradient(sp[0], sp[1], 10, sp[0], sp[1], R * 0.8); gr.addColorStop(0, 'rgba(255,236,170,' + (0.2 * Math.min(1, s * 1.6)) + ')'); gr.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(sp[0], sp[1]); c.lineTo(sp[0] + Math.cos(a - wd) * R, sp[1] + Math.sin(a - wd) * R); c.lineTo(sp[0] + Math.cos(a + wd) * R, sp[1] + Math.sin(a + wd) * R); c.fill(); } c.globalCompositeOperation = 'source-over'; }
      var k = clamp((no2 + 0.55 * o3) / 170, 0, 1), top = ce - 8, gd = c.createLinearGradient(0, top, 0, y0), cb = day_ > 0.6 ? '176,112,58' : '104,72,58', co = day_ > 0.6 ? '196,178,214' : '92,84,130';
      var an = clamp(no2 / 190, 0, 0.6) * (day_ > 0.6 ? 1 : 0.8), ao = clamp(o3 / 300, 0, 0.42) * (day_ > 0.6 ? 1 : 0.7);
      gd.addColorStop(0, 'rgba(' + cb + ',' + (st.inv ? an * 0.75 : 0) + ')'); gd.addColorStop(0.25, 'rgba(' + cb + ',' + an * 0.62 + ')'); gd.addColorStop(1, 'rgba(' + cb + ',' + an + ')'); c.fillStyle = gd; c.fillRect(0, top, W, y0 - top);
      gd = c.createLinearGradient(0, top, 0, y0); gd.addColorStop(0, 'rgba(' + co + ',' + (st.inv ? ao : 0) + ')'); gd.addColorStop(0.4, 'rgba(' + co + ',' + ao + ')'); gd.addColorStop(1, 'rgba(' + co + ',' + ao * 0.5 + ')'); c.fillStyle = gd; c.fillRect(0, top, W, y0 - top);
      c.beginPath(); c.rect(0, top, W, y0 - top); c.clip();
      var N = g.phone ? 26 : 46, sb = FX.puff(day_ > 0.6 ? '#B8763F' : '#6E4D3E'), sv = FX.puff(day_ > 0.6 ? '#D2C2E6' : '#6A6098');
      for(i = 0; i < N; i++){ var r = (g.phone ? 95 : 190) * (0.7 + hash(i, 3) * 0.8), span = W + r * 2, x = ((hash(i, 1) * span + t * (5 + hash(i, 5) * 9)) % span) - r, y = top + (y0 - top) * (0.12 + 0.85 * hash(i, 2)) + Math.sin(t * 0.25 + i) * 5; c.globalAlpha = clamp(k * 0.75, 0, 0.5) * (0.55 + 0.45 * hash(i, 6)); c.drawImage(i % 3 === 2 && o3 > no2 * 0.4 ? sv : sb, x - r, y - r * 0.55, r * 2, r * 1.1); }
      c.restore(); c.save(); c.beginPath(); c.rect(0, 0, W, g.strip.y - 26); c.clip();
      var se = FX.puff('#8B9199'); exh.forEach(function(q){ var r = (3 + q.a * 15) * q.r; c.globalAlpha = 0.75 * Math.pow(1 - q.a, 0.8); c.drawImage(se, q.x - r, q.y - r, r * 2, r * 2); });
      // a ray reaches an NO2 molecule and splits it
      var sp2 = sunXY(st.h); beams.forEach(function(b){ var u = Math.min(1, b.a * 1.9), dx = b.to[0] - sp2[0], dy = b.to[1] - sp2[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = 46; c.globalAlpha = b.a < 0.53 ? 0.95 : (1 - b.a) * 2; c.strokeStyle = '#FFE066'; c.lineWidth = 2.4; c.lineJoin = 'round'; if(b.a < 0.53){ c.beginPath(); for(var j = 0; j <= 12; j++){ var v = clamp(u - (12 - j) * m / 12 / L, 0, 1), wv = Math.sin(v * L / 4.2) * 4; c[j ? 'lineTo' : 'moveTo'](sp2[0] + dx * v + nx * wv, sp2[1] + dy * v + ny * wv); } c.stroke(); } else { var rr = 6 + (b.a - 0.53) * 34; c.beginPath(); for(j = 0; j < 8; j++){ var an2 = j * Math.PI / 4; c.moveTo(b.to[0] + Math.cos(an2) * rr * 0.55, b.to[1] + Math.sin(an2) * rr * 0.55); c.lineTo(b.to[0] + Math.cos(an2) * rr, b.to[1] + Math.sin(an2) * rr); } c.stroke(); } });
      c.restore();
    }
    function paintSmog(){
      var g = G, f = g.f, d = day(), h = st.h, s = A.sunAt(h);
      var key = st.cars + '|' + st.inv + '|' + g.W + 'x' + g.H; if(drawn !== key){ drawn = key; drawSmogStatic(); }
      var sk = skyAt(h), dark = s <= 0 ? 1 - (h < 12 ? clamp((h - 5) * 0.5, 0, 0.5) : clamp(1 - (h - 19), 0, 1) * 0.6) : clamp(0.42 - s * 1.7, 0, 0.42);
      EL.stop0.setAttribute('stop-color', sk[0]); EL.stop1.setAttribute('stop-color', sk[1]);
      EL.stars.style.opacity = clamp(dark * 1.5 - 0.5, 0, 1); EL.dayc.style.opacity = 1 - dark * 0.8; EL.nshade.style.opacity = dark * 0.6; EL.nlit.style.opacity = clamp(dark * 2 - 0.2, 0, 1);
      // the air: mixed up to a height that grows on a sunny afternoon, or held under the warm layer
      var mixF = clamp(A.mixAt(h) / 0.75, 0.2, 1), ceil = st.inv ? g.lid + 10 : g.ground - (g.ground - g.airTop) * mixF; g.ceil = ceil;
      EL.lid.innerHTML = st.inv ? '<rect class="apv-lidband" x="0" y="' + r1(g.lid - 26) + '" width="' + g.W + '" height="28" fill="url(#apv-lid)"/>' + FA.wave(0, g.W, g.lid - 9, 3, 60, null, 'fill="none" stroke="#FFC48A" stroke-width="2" opacity=".85"', { d: 5 }) + FA.wave(0, g.W, g.lid - 18, 3, 80, null, 'fill="none" stroke="#FFD9B0" stroke-width="1.6" opacity=".7"', { d: 8, back: true }) + '<line class="apv-lidline" x1="0" x2="' + g.W + '" y1="' + r1(g.lid + 2) + '" y2="' + r1(g.lid + 2) + '"/>' + T_(g.W * 0.03, g.lid - 32, 'Warm layer: a lid', 'apv-lidn', 'start', f.small) : '';
      var frac = (g.ground - ceil) / (g.ground - g.airTop), n = {}, ppb = {};
      SPC.forEach(function(sp, i){ ppb[sp.k] = Math.round(d.at(sp.k, h)); n[sp.k] = dotsTo(sp.k, Math.round(d.at(sp.k, h) / DOT * frac), ceil, 11 + i * 29); });
      g.drawnN = n; g.frac = frac; g.ppb = ppb;
      // cars on the road: as many as the traffic at that hour
      var cn = Math.round(A.trafficAt(h) * st.cars * (g.phone ? 7 : 12)), CE = EL.carEls;
      while(CE.length < cn){ var ci = CE.length, lane = ci % 2, ce2 = mk('g', 'apv-car'); ce2.innerHTML = '<g transform="scale(' + (lane ? 1 : -1) + ' 1)">' + EA.car(-17, 0, 34, ci) + '</g>'; EL.cars.appendChild(ce2); var co2 = { el: ce2, x: g.W * hash(ci, 5), y: g.ground + (lane ? (g.phone ? 18 : 22) : (g.phone ? 8 : 9)), v: (lane ? 1 : -1) * (34 + 26 * hash(ci, 6)) }; CE.push(co2); ce2.setAttribute('transform', 'translate(' + r1(co2.x) + ' ' + r1(co2.y) + ')'); }
      CE.forEach(function(c, i){ c.on = i < cn; c.el.style.opacity = c.on ? 1 : 0; }); g.carsN = cn;
      // the sun (or below the hills at night) under the knob
      var sp = sunXY(h), up = s > 0;
      EL.sunw.innerHTML = FA.sun(sp[0], sp[1], g.phone ? 21 : 28, { glow: 3.4 }); EL.sunw.style.opacity = up ? 1 : 0.25;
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
    function lakeColor(ph){ return phColor(ph); }
    function phY(ph){ var R = G.ruler; return R.y1 - (R.y1 - R.y0) * (ph - 4) / 3.6; }
    function drawAcidStatic(){
      var g = G, f = g.f, W = g.W, H = g.H, out = [], L = g.lake, ph = g.phone, i;
      g.cloudY = ph ? 66 : 76;
      out.push('<defs>' + FA.grad('apv-as', [[0, '#7F9DB6'], [0.55, '#B9CDD9'], [1, '#E3E6DC']]) + FA.grad('apv-am1', [[0, '#7C93A8'], [1, '#B4C6D2']]) + FA.grad('apv-am2', [[0, '#5D8272'], [1, '#93B28F']]) + FA.grad('apv-ah', [[0, '#7FAE5B'], [1, '#4F8646']]) + FA.grad('apv-soilg', [[0, '#7A5637'], [1, '#5A3F2B']]) + FA.grad('apv-wat', [[0, '#7CC4E4', 0.96], [0.5, '#3C8FC0', 0.97], [1, '#1F5F92', 0.98]]) + FA.grad('apv-tw', [[0, '#C9CFD2'], [0.5, '#EDF0F0'], [1, '#A6AEB3']], { x2: 1, y2: 0 }) + FA.grad('apv-brk', [[0, '#A85A44'], [1, '#7C3F31']], { x2: 1, y2: 0 }) + '</defs>');
      out.push('<rect class="apv-skyd2" x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#apv-as)"/>');
      if(!ph) out.push(FA.cloud(W * 0.05, 46, 110, { i: 1, op: 0.55, foot: '#B4C3CE' }));
      out.push('<path fill="url(#apv-am1)" d="' + FA.ridge(0, W, L.y0 - (ph ? 34 : 44), ph ? 70 : 128, ph ? 7 : 11, 14, H) + '"/><path fill="url(#apv-am2)" d="' + FA.ridge(0, W, L.y0 - 14, ph ? 40 : 58, ph ? 6 : 9, 23, H, true) + '"/>');
      EL.woodsAt = []; var nT = ph ? 9 : 26; for(i = 0; i < nT; i++){ var u = (i + 0.3 + hash(i, 31) * 0.5) / nT, tx = ph ? W * (0.36 + 0.6 * u) : W * (0.27 + 0.68 * u); if(tx > g.ruler.x - 26 && !ph) continue; EL.woodsAt.push([tx, L.y0 - 5 - hash(i, 32) * (ph ? 12 : 18), (ph ? 34 : 54) + hash(i, 33) * (ph ? 18 : 34), i]); }
      EL.woodsAt.sort(function(a, b){ return a[1] - b[1]; });
      out.push('<g class="apv-woods"></g>');
      // the ground: grass over soil, cut away so the lake and the rock under it show
      out.push('<path fill="url(#apv-soilg)" d="M0 ' + r1(L.y0 - 4) + 'H' + W + 'V' + H + 'H0z"/><path fill="url(#apv-ah)" d="M0 ' + r1(L.y0 - (ph ? 22 : 16)) + 'Q' + r1(L.x0 * 0.5) + ' ' + r1(L.y0 - (ph ? 24 : 22)) + ' ' + r1(L.x0) + ' ' + r1(L.y0 - 3) + 'H' + r1(L.x1) + 'Q' + r1((L.x1 + W) / 2) + ' ' + r1(L.y0 - 14) + ' ' + W + ' ' + r1(L.y0 - 14) + 'V' + r1(L.y0 + 10) + 'H0z"/>' + FA.grass(0, L.x0, L.y0 + 1, 9, ph ? 6 : 60, 41) + FA.grass(L.x1, W, L.y0 + 1, 9, ph ? 8 : 30, 43));
      // the coal plant upwind: boiler house, tall stack, cooling tower, coal pile
      var px = ph ? W * 0.18 : W * 0.12, py = L.y0 - (ph ? 20 : 14), k = ph ? 0.62 : clamp(W / 1180, 0.7, 1.08), sh = ph ? 104 : 168 * k;
      g.stack = [px + 40 * k, py - sh];
      var B = function(x, y, w, h, fill){ return '<rect x="' + r1(px + x * k) + '" y="' + r1(py + y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" fill="' + fill + '"/>'; }, sx = g.stack[0], sy = g.stack[1];
      out.push('<path fill="url(#apv-tw)" d="M' + r1(px - 118 * k) + ' ' + r1(py) + 'C' + r1(px - 96 * k) + ' ' + r1(py - 44 * k) + ' ' + r1(px - 100 * k) + ' ' + r1(py - 66 * k) + ' ' + r1(px - 108 * k) + ' ' + r1(py - 88 * k) + 'H' + r1(px - 58 * k) + 'C' + r1(px - 66 * k) + ' ' + r1(py - 66 * k) + ' ' + r1(px - 70 * k) + ' ' + r1(py - 44 * k) + ' ' + r1(px - 48 * k) + ' ' + r1(py) + 'z"/><ellipse cx="' + r1(px - 83 * k) + '" cy="' + r1(py - 88 * k) + '" rx="' + r1(25 * k) + '" ry="' + r1(4 * k) + '" fill="#7E878C"/>');
      out.push('<path fill="url(#apv-brk)" d="M' + r1(sx - 10 * k) + ' ' + r1(py) + 'L' + r1(sx - 6 * k) + ' ' + r1(sy) + 'h' + r1(12 * k) + 'L' + r1(sx + 10 * k) + ' ' + r1(py) + 'z"/>' + [0, 26, 52].map(function(d, j){ return '<path fill="' + (j % 2 ? '#C94A3A' : '#F1ECE4') + '" d="M' + r1(sx - (6.3 + d * 0.026) * k) + ' ' + r1(sy + (d * 0.55 + 2) * k) + 'h' + r1((12.6 + d * 0.052) * k) + 'v' + r1(13 * k) + 'h' + r1(-(12.6 + d * 0.052) * k) + 'z"/>'; }).join('') + '<circle class="fx-twinkle" cx="' + r1(sx) + '" cy="' + r1(sy - 1) + '" r="' + r1(2.4 * k) + '" fill="#FF5A46"/>');
      out.push(B(-46, -62, 72, 62, '#C9BCA6') + B(8, -62, 18, 62, '#A8997F') + B(-48, -66, 76, 5, '#8E806A') + B(26, -36, 54, 36, '#D6CBB7') + B(24, -39, 58, 4, '#8E806A') + B(-34, -14, 14, 14, '#5E6B74'));
      for(i = 0; i < 8; i++) out.push(B(-40 + (i % 4) * 11.5, -54 + Math.floor(i / 4) * 16, 7.5, 9, i % 3 ? '#FFDE8A' : '#7D97A8')); for(i = 0; i < 3; i++) out.push(B(54 + i * 8.6 - 4, -27, 6, 8, '#FFDE8A'));
      out.push('<path fill="#33363A" d="M' + r1(px - 60 * k) + ' ' + r1(py + 2) + 'q' + r1(9 * k) + ' ' + r1(-20 * k) + ' ' + r1(20 * k) + ' ' + r1(-19 * k) + 't' + r1(19 * k) + ' ' + r1(19 * k) + 'z"/>');
      out.push('<g class="apv-plantl"><rect x="' + r1(Math.max(4, px - tw('Coal power plant', f.small, 900) / 2 - 7)) + '" y="' + r1(py + 5) + '" width="' + r1(tw('Coal power plant', f.small, 900) + 14) + '" height="' + r1(f.small + 7) + '" rx="' + r1((f.small + 7) / 2) + '"/>' + T_(Math.max(4 + tw('Coal power plant', f.small, 900) / 2 + 7, px), py + f.small + 7, 'Coal power plant', '', 'middle', f.small) + '</g>');
      // the rock under the lake: limestone (pale layers with fossils) or granite (pink, speckled, jointed)
      var rk = [L.x0, L.y1 - 6, L.x1 - L.x0, H - L.y1 + 6], ry = rk[1] - (ph ? 10 : 14), rb = '';
      out.push('<path fill="' + (st.lime ? '#E2D9BE' : '#B9A09C') + '" d="M0 ' + r1(ry + 12) + 'Q' + r1(W * 0.2) + ' ' + r1(ry - 6) + ' ' + r1(W * 0.45) + ' ' + r1(ry + 6) + 'T' + W + ' ' + r1(ry + 2) + 'V' + H + 'H0z"/>');
      if(st.lime){ for(i = 0; i < 5; i++){ var yy = ry + 14 + i * (H - ry - 8) / 5; rb += '<path fill="none" stroke="#BFB28D" stroke-width="1.6" d="M0 ' + r1(yy) + 'Q' + r1(W * 0.25) + ' ' + r1(yy - 6) + ' ' + r1(W * 0.5) + ' ' + r1(yy) + 'T' + W + ' ' + r1(yy) + '"/>'; for(var j = 0; j < (ph ? 5 : 11); j++) rb += '<path stroke="#CDBF9A" stroke-width="1.4" d="M' + r1(W * (j + (i % 2) * 0.5) / (ph ? 5 : 11)) + ' ' + r1(yy) + 'v' + r1((H - ry - 8) / 5) + '"/>'; } for(i = 0; i < (ph ? 4 : 9); i++) rb += '<g transform="translate(' + r1(W * (0.06 + 0.9 * hash(i, 51))) + ' ' + r1(H - 8 - hash(i, 52) * 18) + ')"><path fill="none" stroke="#A79A74" stroke-width="1.6" d="M0 0a5 5 0 1 1 5 5a3 3 0 1 1-3-3"/></g>'; }
      else { for(i = 0; i < (ph ? 90 : 260); i++) rb += '<path fill="' + ['#3D3536', '#EFE3DE', '#C57B6C', '#8B7672'][i % 4] + '" d="M' + r1(hash(i, 3) * W) + ' ' + r1(ry + 14 + hash(i, 9) * (H - ry - 14)) + 'l3 -1.6l1.6 2.6l-3 1.4z"/>'; for(i = 0; i < 6; i++) rb += '<path fill="none" stroke="#7E6966" stroke-width="1.6" opacity=".7" d="M' + r1(W * (0.08 + i * 0.16)) + ' ' + r1(ry + 12) + 'l' + r1(10 - hash(i, 4) * 20) + ' 18l' + r1(6 - hash(i, 5) * 14) + ' 40"/>'; }
      out.push(rb + '<rect x="' + r1(rk[0] + rk[2] / 2 - tw('Limestone bedrock', f.small, 900) / 2 - 9) + '" y="' + r1(H - f.small - 12) + '" width="' + r1(tw('Limestone bedrock', f.small, 900) + 18) + '" height="' + r1(f.small + 8) + '" rx="' + r1((f.small + 8) / 2) + '" fill="#fff" opacity=".88"/>' + T_(rk[0] + rk[2] / 2, H - 9, st.lime ? 'Limestone bedrock' : 'Granite bedrock', 'apv-rockn', 'middle', f.small));
      rockTap.place([rk[0] + rk[2] * 0.2, rk[1], rk[2] * 0.6, rk[3]]);
      // the pH ruler
      var R = g.ruler;
      out.push('<rect class="apv-rcard" x="' + r1(R.x - (g.phone ? 24 : 28)) + '" y="' + r1(R.y0 - 30) + '" width="' + (g.phone ? 54 : 66) + '" height="' + r1(R.y1 - R.y0 + 42) + '" rx="12"/>');
      out.push('<rect class="apv-ruler" x="' + r1(R.x - 7) + '" y="' + r1(R.y0) + '" width="14" height="' + r1(R.y1 - R.y0) + '" rx="7"/>');
      for(var v = 4; v <= 7.5 + 1e-9; v += 0.5){ out.push('<line class="apv-rtick" x1="' + r1(R.x - 7) + '" x2="' + r1(R.x + 7) + '" y1="' + r1(phY(v)) + '" y2="' + r1(phY(v)) + '"/>'); if(Math.abs(v - Math.round(v)) < 1e-9) out.push(T_(R.x + 12, phY(v) + 4, v.toFixed(0), 'apv-tk', 'start', f.small)); }
      out.push('<line class="apv-clean" x1="' + r1(R.x - 16) + '" x2="' + r1(R.x + 7) + '" y1="' + r1(phY(5.6)) + '" y2="' + r1(phY(5.6)) + '"/>');
      out.push(T_(R.x + 4, R.y0 - 10, 'pH', 'apv-stt', 'middle', f.small));
      gBg.innerHTML = out.join('');
      gMid.innerHTML = ''; gTop.innerHTML = '';
      EL.woods = gBg.querySelector('.apv-woods'); EL.woodsH = null;
      var lw = mk('g'); gBg.appendChild(lw); EL.lake = mk('path', 'apv-lakew'); lw.appendChild(EL.lake);
      EL.wtint = mk('path', 'apv-wtint'); lw.appendChild(EL.wtint); EL.weeds = mk('g', 'apv-weeds'); lw.appendChild(EL.weeds);
      EL.an = mk('g'); lw.appendChild(EL.an); EL.wtop = mk('g'); lw.appendChild(EL.wtop);
      EL.marks = mk('g'); gTop.appendChild(EL.marks);
      // the lake's outline and its nine animals (one element each)
      var lx0 = L.x0, lx1 = L.x1, ly0 = L.y0, ly1 = L.y1 - 6;
      var LD = 'M' + r1(lx0) + ' ' + r1(ly0) + ' H' + r1(lx1) + ' C' + r1(lx1 - 6) + ' ' + r1(ly0 + (ly1 - ly0) * 0.7) + ' ' + r1(lx1 - 26) + ' ' + r1(ly1) + ' ' + r1(lx1 - 60) + ' ' + r1(ly1) + ' H' + r1(lx0 + 60) + ' C' + r1(lx0 + 26) + ' ' + r1(ly1) + ' ' + r1(lx0 + 6) + ' ' + r1(ly0 + (ly1 - ly0) * 0.7) + ' ' + r1(lx0) + ' ' + r1(ly0) + ' Z';
      EL.lake.setAttribute('d', LD); EL.lake.setAttribute('fill', 'url(#apv-wat)'); EL.wtint.setAttribute('d', LD);
      var wd = '<defs><clipPath id="apv-lc"><path d="' + LD + '"/></clipPath></defs><g clip-path="url(#apv-lc)">'; for(i = 0; i < 4; i++) wd += '<path fill="#fff" opacity=".09" d="M' + r1(lx0 + (lx1 - lx0) * (0.16 + i * 0.2)) + ' ' + r1(ly0) + 'l' + r1(28) + ' 0l' + r1(-34) + ' ' + r1(ly1 - ly0) + 'l-40 0z"/>'; for(i = 0; i < (ph ? 5 : 12); i++) wd += '<ellipse cx="' + r1(lx0 + 60 + (lx1 - lx0 - 120) * hash(i, 61)) + '" cy="' + r1(ly1 - 2) + '" rx="' + r1(6 + hash(i, 62) * 9) + '" ry="' + r1(4 + hash(i, 63) * 4) + '" fill="' + (i % 2 ? '#8D9AA0' : '#A9A597') + '"/>';
      EL.wtop.innerHTML = '<g clip-path="url(#apv-lc)">' + FA.wave(lx0, lx1, ly0 + 5, 3, 44, null, 'fill="none" stroke="#fff" stroke-width="2.4" opacity=".75"', { d: 5 }) + FA.wave(lx0, lx1, ly0 + 13, 2.4, 60, null, 'fill="none" stroke="#fff" stroke-width="1.6" opacity=".35"', { d: 9, back: true }) + '</g>';
      for(i = 0; i < (ph ? 7 : 15); i++) wd += FA.weed(lx0 + 56 + (lx1 - lx0 - 112) * ((i + 0.5 * hash(i, 65)) / (ph ? 7 : 15)), ly1, (ph ? 30 : 44) + hash(i, 66) * 30, i, i % 2 ? '#4C9A5B' : '#2F7E50'); EL.weeds.innerHTML = wd + '</g>';
      // where each of the nine lives: frogs at the surface, fish in open water, the rest on the bottom
      var SL = ph ? { frog: [0.17, 0.17], bass: [0.5, 0.19], perch: [0.83, 0.19], trout: [0.21, 0.5], sal: [0.53, 0.52], may: [0.81, 0.51], snail: [0.27, 0.83], clam: [0.52, 0.84], cray: [0.76, 0.83] } : { frog: [0.085, 0.09], bass: [0.27, 0.26], trout: [0.52, 0.2], perch: [0.78, 0.27], may: [0.39, 0.53], sal: [0.655, 0.52], snail: [0.17, 0.72], clam: [0.5, 0.79], cray: [0.82, 0.73] };
      EL.anEl = ANIMALS.map(function(a, i){
        var q = SL[a.id], x = lx0 + (lx1 - lx0) * q[0], y = ly0 + (ly1 - ly0) * q[1];
        var e = mk('g', 'apv-an'); e.innerHTML = '<g class="apv-ani">' + animalArt(a.id, ph ? 0.78 : 1.12, i) + '</g>' + T_(0, (ph ? 19 : 26) + f.small * 0.7, a.name, 'apv-ann', 'middle', f.small);
        e.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ')'); e._xy = [x, y];
        EL.an.appendChild(e); return e; });
    }
    function animalArt(id, k, i){
      var g0 = '<g transform="scale(' + k + ')">', sw = 'stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
      if(id === 'bass' || id === 'trout' || id === 'perch') return '<g class="fx-swim" style="--fx-x:' + (G.phone ? 12 : 30) + 'px;--fx-d:' + (9 + i) + 's;--fx-l:-' + i + 's">' + g0 + FA.fish(id, id === 'perch' ? 50 : 62) + '</g></g>';
      if(id === 'snail') return g0 + '<g class="fx-drift" style="--fx-d:14s;--fx-x:14px"><path d="M-19 10Q-22 3 -17 3Q-12 4 -8 5H12Q19 6 21 10z" fill="#D9BE92" stroke="#6B5230" ' + sw + '/><path d="M-17 4l-4 -9M-14 4l-1 -9" stroke="#6B5230" ' + sw + ' fill="none"/><circle cx="3" cy="-3" r="11.5" fill="#B9793D" stroke="#5E3B1B" ' + sw + '/><path d="M3 -3m0 -7a7 7 0 1 1 -7 7a5 5 0 1 1 5 5a3 3 0 1 1 2 -5" fill="none" stroke="#F0CE9A" stroke-width="1.8"/></g></g>';
      if(id === 'clam') return g0 + '<path d="M-19 9Q-17 -13 0 -13T19 9Q0 16 -19 9z" fill="#CDB79A" stroke="#6E5A43" ' + sw + '/><path d="M-14 3Q0 -7 14 3M-9 -5Q0 -11 9 -5M-17 8Q0 -1 17 8" fill="none" stroke="#8C755A" stroke-width="1.3"/><path class="fx-tail" style="--fx-d:2.2s" d="M-17 10Q0 5 17 10Q0 14 -17 10z" fill="#F0B9A2"/></g>';
      if(id === 'cray') return g0 + '<g class="fx-drift" style="--fx-d:10s;--fx-x:12px"><path d="M-10 5l-5 7M-4 6l-3 8M3 6l0 8M9 5l4 7" stroke="#8E2F22" ' + sw + ' fill="none"/><path d="M12 0Q24 -5 27 -1Q29 6 20 6Q14 6 12 4z" fill="#C9503B" stroke="#7A281C" ' + sw + '/><path d="M-14 1Q-8 -8 4 -7Q14 -6 14 1Q12 7 0 7Q-10 7 -14 1z" fill="#D9604A" stroke="#7A281C" ' + sw + '/><path d="M-3 -7v14M4 -7v14" stroke="#7A281C" stroke-width="1.1"/><g class="fx-fin"><path d="M-13 -1L-22 -8Q-32 -12 -30 -4Q-26 -5 -24 -3Q-29 -1 -26 2Q-20 1 -14 2z" fill="#D9604A" stroke="#7A281C" ' + sw + '/></g><path d="M-14 -2Q-24 -14 -34 -15" fill="none" stroke="#7A281C" stroke-width="1"/><circle cx="-11" cy="-4" r="1.7" fill="#1B1412"/></g></g>';
      if(id === 'may') return g0 + '<g class="fx-swim" style="--fx-x:10px;--fx-d:7s"><path d="M14 0L30 -7M15 1L31 1M14 2L29 9" stroke="#7B6432" ' + sw + ' fill="none"/><path d="M-6 4l-5 7M0 5l-2 8M-9 -3l-5 -6" stroke="#7B6432" ' + sw + ' fill="none"/><path d="M-13 0Q-8 -7 0 -5Q10 -4 16 1Q8 6 0 5Q-9 6 -13 0z" fill="#CDB46A" stroke="#7B6432" ' + sw + '/><path d="M1 -5l1 9M6 -4l0 8M10 -3l0 6" stroke="#7B6432" stroke-width="1"/><g class="fx-fin" style="--fx-d:.4s"><path d="M2 -5q3 -7 6 -6M7 -4q4 -6 6 -4" fill="none" stroke="#B99B4B" stroke-width="2"/></g><circle cx="-10" cy="-2" r="2" fill="#2B2112"/></g></g>';
      if(id === 'sal') return g0 + '<g class="fx-swim" style="--fx-x:16px;--fx-d:12s"><path d="M-9 4q-3 6 -7 7M9 4q2 6 6 8M-8 -4q-2 -6 -6 -7" fill="none" stroke="#C4581F" stroke-width="3.4" stroke-linecap="round"/><path d="M-26 0Q-24 -7 -16 -6Q-4 -6 6 -5Q22 -6 34 4Q20 3 8 6Q-8 8 -17 6Q-25 6 -26 0z" fill="#EB8038" stroke="#8E3D12" ' + sw + '/><circle cx="-6" cy="-2" r="1.8" fill="#8E3D12"/><circle cx="1" cy="1" r="1.6" fill="#8E3D12"/><circle cx="8" cy="-1" r="1.6" fill="#8E3D12"/><circle cx="-21" cy="-2.6" r="1.8" fill="#1B1412"/></g></g>';
      return g0 + '<g class="fx-bob" style="--fx-d:2.4s;--fx-x:3px"><ellipse cx="0" cy="9" rx="29" ry="6" fill="#3F8F4C"/><path d="M0 9l28 -4a29 6 0 0 1 0 5z" fill="#2E7A3E"/><path d="M-14 7Q-21 -1 -12 -3Q-10 -12 0 -12T12 -3Q21 -1 14 7z" fill="#6DB54A" stroke="#2F6A28" ' + sw + '/><path d="M-9 6Q0 -2 9 6z" fill="#D8ECB4"/><circle cx="-7" cy="-11" r="4.6" fill="#6DB54A" stroke="#2F6A28" ' + sw + '/><circle cx="7" cy="-11" r="4.6" fill="#6DB54A" stroke="#2F6A28" ' + sw + '/><g class="fx-blink"><circle cx="-7" cy="-11" r="2.2" fill="#16210F"/><circle cx="7" cy="-11" r="2.2" fill="#16210F"/></g><path d="M-6 -4Q0 0 6 -4" fill="none" stroke="#2F6A28" stroke-width="1.4" stroke-linecap="round"/></g></g>';
    }
    /* the storm on the canvas: the plume leaning downwind into the cloud, the cloud, its rain colored by its pH */
    function drawStorm(c, W, H, t){
      var g = G, L = g.lake, F = shownF, cx = (L.x0 + L.x1) / 2, cw = (L.x1 - L.x0) * 0.86, cy = g.cloudY; if(cy == null) return;
      c.save(); c.beginPath(); c.rect(0, 0, W, L.y0 + 4); c.clip();
      rainFx.draw(c, phColor(rainOf(F)));
      plume.draw(c, { color: '#8D8780', r1: (g.phone ? 34 : 52) * (0.55 + F * 0.8), r0: g.phone ? 6 : 9, alpha: 0.35 + F * 0.6 });
      var N = g.phone ? 20 : 34, R = g.phone ? 34 : 58, a = [FX.puff('#5F6B76'), FX.puff('#8794A0'), FX.puff('#D3DCE3')];
      for(var p = 0; p < 3; p++) for(var i = 0; i < N; i++){ if(i % 3 !== p) continue; var u = i / (N - 1), e = Math.sin(Math.PI * clamp(u, 0.06, 0.94)), r = R * (0.62 + 0.55 * e) * (0.85 + 0.3 * hash(i, 71)), x = cx - cw / 2 + cw * u + Math.sin(t * 0.18 + i * 1.7) * 7, y = cy + (p === 0 ? 6 : p === 1 ? -4 : -14 - 10 * e) + Math.sin(t * 0.3 + i) * 2.5; c.globalAlpha = p === 2 ? 0.92 : 0.97; for(var z = 0; z < 2; z++) c.drawImage(a[p], x - r, y - r * 0.72, r * 2, r * 1.44); }
      if(F > 0.02){ var br = FX.puff('#8A6A48'); c.globalAlpha = F * 0.55; for(i = 0; i < 9; i++){ x = cx - cw * 0.4 + cw * 0.8 * (i / 8); c.drawImage(br, x - R, cy - R * 0.4 + Math.sin(t * 0.25 + i) * 4, R * 2, R * 1.1); } }
      c.restore();
    }
    function paintAcid(){
      var g = G, f = g.f, F = shownF, rain = rainOf(F), lake = lakeOf(F), L = g.lake;
      var key = st.lime + '|' + g.W + 'x' + g.H; if(drawnA !== key){ drawnA = key; drawAcidStatic(); }
      // the plume, the cloud and the rain are drawn on the canvas (drawStorm), from the same shown load
      smoke.place([g.stack[0], g.stack[1] - 12, g.stack[0] + g.W * (g.phone ? 0.36 : 0.26), g.stack[1] - 12 - (g.phone ? 40 : 30)]);
      var col = phColor(rain);
      // life in the lake thins as it acidifies: plants fade, the woods on its shore lose needles; very acidic lakes look clear
      var hl = clamp((lake - 4.2) / 1.7, 0.08, 1), hk = Math.round(hl * 8) / 8;
      if(EL.woodsH !== hk){ EL.woodsH = hk; EL.woods.innerHTML = EL.woodsAt.map(function(w){ return FA.tree(w[0], w[1], w[2], w[3] % 5 === 2 ? 'oak' : 'pine', clamp(hk + (hash(w[3], 35) - 0.5) * 0.3, 0.05, 1), w[3]); }).join(''); }
      EL.weeds.style.opacity = 0.25 + 0.75 * hl; EL.wtint.setAttribute('style', 'fill:' + lakeColor(lake) + ';opacity:' + (0.34 * (1 - hl)).toFixed(2));
      // the animals: each one is in the lake while the drawn pH is at or above what it needs
      var here = 0, gone = [];
      ANIMALS.forEach(function(a, i){ var ok = lake >= a.ph - 1e-9, e = EL.anEl[i]; if(e._ok !== ok){ e._ok = ok; e.classList.toggle('is-gone', !ok); } if(ok) here++; else gone.push(a.name); });
      g.here = here;
      // the marks on the ruler: rain and lake
      var R = g.ruler, mk2 = [];
      mk2.push('<path class="apv-rmark is-rain" style="fill:' + col + '" d="M' + r1(R.x - 14) + ' ' + r1(phY(rain) - 8) + ' q6 9 0 14 q-6 -5 0 -14 Z"/>');
      mk2.push('<rect class="apv-rmark is-lake" style="fill:' + lakeColor(lake) + '" x="' + r1(R.x - 20) + '" y="' + r1(phY(lake) - 5) + '" width="13" height="10" rx="3"/>');
      var cx2 = (L.x0 + L.x1) / 2, cw2 = (L.x1 - L.x0) * 0.7, cyy = g.phone ? 70 : 74;
      mk2.push(pill(cx2 + cw2 * (g.phone ? 0.1 : 0.22), cyy + (g.phone ? 52 : 66), 'Rain ' + rain.toFixed(1), 'is-rain', f.pill, 'middle'));
      mk2.push(g.phone ? pill((L.x0 + L.x1) / 2 + 6, L.y0 - f.pill, 'Lake ' + lake.toFixed(1), 'is-lake', f.pill, 'middle') : pill(L.x0 + 8, L.y0 - f.pill, 'Lake ' + lake.toFixed(1), 'is-lake', f.pill, 'start'));
      if(Math.abs(phY(5.6) - phY(rain)) > 12 && Math.abs(phY(5.6) - phY(lake)) > 12) mk2.push(pill(R.x - (g.phone ? 28 : 34), phY(5.6), 'clean rain 5.6', 'is-clean', f.small, 'end'));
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
      if(air) air.kick();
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
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H); over.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = '';
      paint();
      startAir();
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
        '<p>The molecules are the model’s values: their density is the concentration (each one drawn is ' + DOT + ' ppb over the whole air box), and the haze thickens with NO₂ and ozone, in the layer the air mixes through, deep on a sunny afternoon, shallow at night, and held under the lid in an inversion. The model is a one-box model of a city’s air fitted to the classic timing; the numbers are illustrative, not a forecast.</p>' +
        '<h3 class="ls-title-l">A thermal inversion</h3>' +
        '<p>Normally air cools with height (about 6.5 °C per km), so warm air near the ground rises and carries pollution up and away. In an <b>inversion</b> a warm layer sits over cooler, denser air, which cannot rise through it: pollution is trapped under the lid. Valleys and basins (Salt Lake City, Los Angeles, Mexico City) on calm, clear nights are where they form most.</p>' +
        '<h3 class="ls-title-l">Acid rain and the rock</h3>' +
        '<p>Clean rain is already slightly acidic, about <b>pH 5.6</b>, because CO₂ forms weak carbonic acid. <b>SO₂</b> (from burning coal) and <b>NOx</b> (from engines and power plants) form sulfuric and nitric acid and lower it further. Each 1 pH unit is 10 times the hydrogen ions. <b>Limestone</b> (CaCO₃) neutralizes acid; <b>granite</b> has almost none, so lakes on it acidify. VOCs and particulates do not cause acid rain, and SO₂ is not a greenhouse gas.</p>' +
        T.dataTable(['Animal', 'Lowest pH it lives in'], ANIMALS.map(function(a){ return [a.name, a.ph.toFixed(1)]; }), 'The lowest pH each animal tolerates (EPA)') +
        '<p>The rain’s pH is worked out from the hydrogen ions the plant’s SO₂ and NOx add to clean rain; the lake’s response to granite or limestone, and how much the woods and water plants thin, are illustrative. Very acidic lakes often look unusually clear, because so little lives in them. Sources: EPA, “Ground-level ozone basics” and “Effects of acid rain”; USGS (pH of rain).</p>';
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
