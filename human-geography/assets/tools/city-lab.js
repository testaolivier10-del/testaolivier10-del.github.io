/* City lab page (docs/aphug-spec.md section 6; tools v2: docs/tools-v2-aphug-city-lab-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit); the model is ApHugMath.cityLab
   (human-geography/assets/tools/math/city-lab.js), the content human-geography/data/tools/city-lab.json.
   EXPLORE (explore() below), four tabs, one idea each:
     Bid rent     one quarter of an invented city seen from above (towers, apartments, houses, farms) over its
                  bid-rent lines and its density gradient on the same distance axis; drag the years from the
                  streetcar city (1920) to today: travel gets cheaper, the lines flatten, the city spreads.
     Census tracts  an invented city of 33 census tracts; tap a variable card and the tracts change shade; tap a
                  tract for its value; lay a model on it (rings, a wedge, several centers) and see how well it fits.
     Sprawl       the same 100,000 new people placed at the city's edge; drag from sprawl to smart growth: the new
                  district shrinks to scale around a rail station, and its share of homes within a walk grows.
     Neighborhood change  a street that gentrifies or a hillside where an informal settlement grows and is upgraded;
                  drag the years.
   Every word on the picture and in the cause line is read from what is drawn at that moment.
   TEST YOURSELF: ApHugTools.drill over generate() (record ids city-lab:<context>:<step>). */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath;
  if(!T || !M || !M.cityLab || M.cityLab.stub) return;
  var CL = M.cityLab, fmtN = CL.fmtN;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var MC = document.createElement('canvas').getContext('2d'), FAM = null;
  function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
  function TX(x, y, t, cls, anchor, size){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
  function free(b, boxes){ return boxes.every(function(o){ return b[2] + 4 <= o[0] || o[2] + 4 <= b[0] || b[3] + 4 <= o[1] || o[3] + 4 <= b[1]; }); }
  function pill(W, H, x, y, t, fs, cls, boxes, tries){
    var w = tw(t, fs, 900) + 14, h = fs + 10, spots = tries || [[0, 0]], b = null, x0, y0;
    for(var i = 0; i < spots.length; i++){ x0 = clamp(x + spots[i][0] - w / 2, 4, W - w - 4); y0 = clamp(y + spots[i][1] - h / 2, 4, H - h - 4); b = [x0, y0, x0 + w, y0 + h]; if(!boxes || free(b, boxes)) break; if(i === spots.length - 1) return ''; }
    if(boxes) boxes.push(b);
    return '<g class="clx-pill ' + (cls || '') + '"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(h / 2) + '"/>' + TX(x0 + w / 2, y0 + h / 2 + fs * 0.36, t, '', 'middle', fs) + '</g>';
  }
  var AROUND = [[0, 0], [0, -24], [0, 24], [-44, 0], [44, 0], [0, -46], [0, 46], [-70, -22], [70, 22], [70, -22], [-70, 22]];
  // a repeatable scatter: the i-th point of a sequence in [0, 1) x [0, 1)
  function hal(i, b){ var f = 1, r = 0; while(i > 0){ f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
  function house(x, y, s, cls){ return '<path class="' + cls + '" d="M' + n1(x - s * 0.62) + ' ' + n1(y + s * 0.7) + 'V' + n1(y - s * 0.1) + 'L' + n1(x) + ' ' + n1(y - s * 0.8) + 'L' + n1(x + s * 0.62) + ' ' + n1(y - s * 0.1) + 'V' + n1(y + s * 0.7) + 'Z"/>'; }

  T.mount('city-lab', function(app, data){
    T.kit2(app, { slug: 'city-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ============================================================ EXPLORE (tools v2) */
  var PURPOSE = { growth: 'Cheaper travel spreads a city and flattens its density', tracts: 'Census tract maps show a city\u2019s pattern, and which model fits', sprawl: 'The same new people take far less land with smart growth', change: 'Neighborhoods change, with gains and costs for the people there' };
  var VARS = [
    { v: 'income', pattern: 'sector', seed: 21, name: 'Median income', words: 'high in one wedge', model: 'the sector model' },
    { v: 'built', pattern: 'rings', seed: 5, name: 'Year built', words: 'newer ring by ring outward', model: 'the concentric zone model' },
    { v: 'renters', pattern: 'rings', seed: 8, name: 'Share renting', words: 'falls ring by ring outward', model: 'the concentric zone model' },
    { v: 'degree', pattern: 'nuclei', seed: 13, name: 'College degree', words: 'high around three centers', model: 'the multiple nuclei model' }
  ];
  var LAYS = [{ v: 'rings', name: 'Rings' }, { v: 'sector', name: 'Wedge' }, { v: 'nuclei', name: 'Centers' }];
  var SCEN = [{ v: 'gent', name: 'Gentrification' }, { v: 'informal', name: 'Informal settlement' }];
  var USECOL = { core: 'is-core', flats: 'is-flats', houses: 'is-houses' };
  var CORE_NAME = { core: 'Shops, offices', flats: 'Apartments', houses: 'Houses' };

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var st = { tab: 'growth', year: 1920, v: 'built', lay: null, tract: null, dens: 1500, scen: 'gent', t: 2000, take: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(PURPOSE[q0]) st.tab = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, onScreen = false, ready = false, raf = 0, busyUntil = 0, tour = null, timers = [], pend = 0;
    var stage = document.createElement('div'); stage.className = 'clx';
    var tabs = K.tabs({ label: 'City lab', value: st.tab, big: true, items: [{ value: 'growth', label: 'Bid rent', short: 'Bid rent' }, { value: 'tracts', label: 'Census tracts', short: 'Tracts' }, { value: 'sprawl', label: 'Sprawl or smart growth', short: 'Sprawl' }, { value: 'change', label: 'Neighborhood change', short: 'Change' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'clx-scene';
    sceneBox.innerHTML = '<svg class="clx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="City lab picture" data-ls-text="keep"><g class="clx-bg"></g><g class="clx-mid"></g><g class="clx-top"></g></svg><div class="clx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.clx-bg'), gMid = svg.querySelector('.clx-mid'), gTop = svg.querySelector('.clx-top'), fade = sceneBox.querySelector('.clx-fade');
    var layer = K.layer(sceneBox);
    var btnEl = document.createElement('div'); btnEl.className = 'clx-btns'; layer.el.appendChild(btnEl);
    var lines = document.createElement('div'); lines.className = 'clx-lines';
    var cause = K.cause({ label: 'What the picture shows' }); lines.appendChild(cause.el);
    var takeLine = K.cause({ label: 'Takeaway' }); takeLine.el.classList.add('clx-take'); takeLine.el.hidden = true; lines.appendChild(takeLine.el);
    function takeShow(t){ if(t){ takeLine.take(t); takeLine.el.hidden = false; } else takeLine.el.hidden = true; }
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec clx-ref';

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 120 : 96; if(phone) return clamp(window.innerHeight - lh - 40, 470, 640); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 24, 440, 720); }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone), wide = W >= 820, TB = 64;
      g.f = g.phone ? { lab: 12, small: 12, pill: 12 } : { lab: 13.5, small: 12.5, pill: 13 };
      if(st.tab === 'growth'){
        var L = g.phone ? 44 : 64, R = W - 18, avail = H - TB - 10;
        g.ax = { x: L, x1: R, km: 30 };
        g.city = { y: 8, h: Math.round(avail * 0.46) };
        g.rent = { y: g.city.y + g.city.h + 26, h: Math.round(avail * 0.27) - 26 };
        g.dens = { y: g.rent.y + g.rent.h + 30, h: Math.round(avail * 0.27) - 30 };
        g.tl = { x: L + 44, x1: R - 52, y: H - 26 };
      } else if(st.tab === 'tracts'){
        if(wide){ var cw = 190; g.map = { x: 10, y: 8, w: W - cw - 30, h: H - 16 }; g.cards = { x: W - cw - 10, y: 8, w: cw, h: 46, col: true }; }
        else { var mh = Math.min(W - 20, H - 2 * 46 - 44 - 20); g.map = { x: 10, y: 8, w: W - 20, h: mh }; g.cards = { x: 10, y: mh + 14, w: (W - 20) / 2, h: 42, col: false }; H = g.cards.y + 2 * 46 + 44; }
      } else if(st.tab === 'sprawl'){
        g.map = { x: 10, y: 8, w: W - 20, h: H - TB - 16 }; g.tl = { x: g.phone ? 96 : 120, x1: W - (g.phone ? 132 : 150), y: H - 28 };
      } else {
        g.map = { x: 10, y: 56, w: W - 20, h: H - TB - 64 }; g.tl = { x: 76, x1: W - 76, y: H - 28 };
      }
      g.H = H;
      return g;
    }

    /* ---------------------------------------------------- controls */
    var yearH = K.handle(layer, { key: 'aphug-cl-year', label: 'Year: drag along the time bar', value: st.year, min: 1920, max: 2020, step: 1, chip: false,
      at: function(v){ if(!G || !G.tl || st.tab !== 'growth') return [NaN, NaN]; return [G.tl.x + (G.tl.x1 - G.tl.x) * (v - 1920) / 100, G.tl.y]; },
      pick: function(x){ if(!G || !G.tl) return null; return Math.round(clamp(1920 + (x - G.tl.x) / (G.tl.x1 - G.tl.x) * 100, 1920, 2020)); },
      dir: function(){ return 0; }, valuetext: function(v){ return 'Year ' + v; }, tag: function(v){ return String(v); }, tagSide: function(v){ return v > 1990 ? 'left' : 'right'; },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('year'); st.year = v; schedule(function(){ paintGrowth(true); }); }, onEnd: function(){ paintGrowth(false); } });
    var densH = K.handle(layer, { key: 'aphug-cl-dens', label: 'Plan: drag from sprawl to smart growth (people per square km)', value: Math.log(st.dens), min: Math.log(1000), max: Math.log(10000), step: 0.001, chip: false,
      at: function(v){ if(!G || !G.tl || st.tab !== 'sprawl') return [NaN, NaN]; return [G.tl.x + (G.tl.x1 - G.tl.x) * (v - Math.log(1000)) / Math.log(10), G.tl.y]; },
      pick: function(x){ if(!G || !G.tl) return null; return clamp(Math.log(1000) + (x - G.tl.x) / (G.tl.x1 - G.tl.x) * Math.log(10), Math.log(1000), Math.log(10000)); },
      keys: function(v, key, shift){ var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[key]; if(d == null) return undefined; return Math.log(clamp(densOf(v) + d * (shift ? 1000 : 250), 1000, 10000)); },
      dir: function(){ return 0; }, valuetext: function(v){ return fmtN(densOf(v)) + ' people per square km'; }, tag: function(v){ return fmtN(densOf(v)) + ' per km\u00b2'; }, tagSide: function(){ return 'up'; },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('plan'); st.dens = densOf(v); schedule(function(){ paintSprawl(true); }); }, onEnd: function(){ paintSprawl(false); } });
    function densOf(v){ var d = Math.exp(v); return d >= 2000 ? Math.round(d / 250) * 250 : Math.round(d / 50) * 50; }
    var timeH = K.handle(layer, { key: 'aphug-cl-time', label: 'Year: drag along the time bar', value: st.t, min: 1985, max: 2025, step: 1, chip: false,
      at: function(v){ if(!G || !G.tl || st.tab !== 'change') return [NaN, NaN]; var a = st.scen === 'gent' ? 2000 : 1985; return [G.tl.x + (G.tl.x1 - G.tl.x) * (clamp(v, a, 2025) - a) / (2025 - a), G.tl.y]; },
      pick: function(x){ if(!G || !G.tl) return null; var a = st.scen === 'gent' ? 2000 : 1985; return Math.round(clamp(a + (x - G.tl.x) / (G.tl.x1 - G.tl.x) * (2025 - a), a, 2025)); },
      dir: function(){ return 0; }, valuetext: function(v){ return 'Year ' + v; }, tag: function(v){ return String(v); }, tagSide: function(){ return 'up'; },
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('time'); st.t = v; schedule(function(){ paintChange(true); }); }, onEnd: function(){ paintChange(false); } });
    function schedule(fn){ if(pend) return; pend = requestAnimationFrame(function(){ pend = 0; fn(); }); }
    btnEl.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return; hideCue(true);
      var v = b.getAttribute('data-v'), kind = b.getAttribute('data-k');
      if(kind === 'var'){ tourDid('card'); if(v === st.v) return; st.v = v; st.tract = null; st.take = false; drawTracts(true); }
      else if(kind === 'lay'){ tourDid('lay'); st.lay = st.lay === v ? null : v; drawTracts(false); }
      else if(kind === 'scen'){ tourDid('scen'); if(v === st.scen) return; st.scen = v; st.t = v === 'gent' ? 2000 : 1985; xfade(); layoutNow(true); runTime(); }
    });
    sceneBox.addEventListener('click', function(e){
      if(st.tab !== 'tracts' || e.target.closest('button')) return;
      var el = document.elementFromPoint(e.clientX, e.clientY), p = el && el.closest && el.closest('[data-n]');
      if(!p) return; hideCue(true); st.tract = +p.getAttribute('data-n'); paintTracts(false);
    });
    var cueY = K.cue(layer, { key: 'aphug-cl-year', text: 'Drag the years', side: 'above', at: function(){ return G && G.tl ? [G.tl.x + (G.tl.x1 - G.tl.x) * (st.year - 1920) / 100 + 40, G.tl.y - 34] : [0, 0]; } });
    var cueV = K.cue(layer, { key: 'aphug-cl-card', text: 'Tap a variable', side: 'left', at: function(){ if(!G || !G.cards) return [0, 0]; var c = G.cards; return c.col ? [c.x - 6, c.y + 74] : [c.x + c.w * 0.5, c.y - 4]; } });
    var cueD = K.cue(layer, { key: 'aphug-cl-dens', text: 'Drag toward smart growth', side: 'above', at: function(){ if(!G || !G.tl) return [0, 0]; var kx = G.tl.x + (G.tl.x1 - G.tl.x) * (Math.log(st.dens) - Math.log(1000)) / Math.log(10); return [kx + 110, G.tl.y - 34]; } });
    var cueT = K.cue(layer, { key: 'aphug-cl-time', text: 'Drag the years', side: 'above', at: function(){ return G && G.tl ? [G.tl.x + 50, G.tl.y - 34] : [0, 0]; } });
    var CUES = { growth: cueY, tracts: cueV, sprawl: cueD, change: cueT };
    var cue = { active: function(){ return Object.keys(CUES).some(function(k){ return CUES[k].active(); }); }, place: function(){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); }); }, show: function(){ return CUES[st.tab].show(); }, hide: function(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); } };
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    function xfade(){ if(K.reduced()) return; fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function setTab(v){
      stopAnim(); var had = cue.active(); hideCue(false);
      st.tab = v; st.take = false; head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); if(had) cue.show();
    }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; busyUntil = 0; timers.forEach(clearTimeout); timers = []; }
    function later(ms, fn){ busyUntil = Math.max(busyUntil, performance.now() + ms + 60); timers.push(setTimeout(fn, ms)); }
    function cardBtn(x, y, w, h, kind, v, aria, pressed){
      var kk = layer.scale(), b = document.createElement('button'); b.type = 'button'; b.className = 'clx-btn'; b.setAttribute('data-k', kind); b.setAttribute('data-v', v); b.setAttribute('aria-label', aria);
      if(pressed != null) b.setAttribute('aria-pressed', String(!!pressed));
      b.style.left = n1(x * kk) + 'px'; b.style.top = n1(y * kk) + 'px'; b.style.width = n1(w * kk) + 'px'; b.style.height = n1(h * kk) + 'px';
      btnEl.appendChild(b); return b;
    }
    function card(x, y, w, h, label, on, f, sub){ return '<g class="clx-card' + (on ? ' is-sel' : '') + '"><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="10"/>' + (sub ? TX(x + 12, y + 19, label, 'clx-cardl', null, f.lab) + TX(x + 12, y + 37, sub, 'clx-cards', null, f.small) : TX(x + w / 2, y + h / 2 + f.lab * 0.36, label, 'clx-cardl', 'middle', f.lab)) + '</g>'; }

    /* ---------------------------------------------------- Bid rent */
    function travelOf(y){ return y < 1945 ? 'Streetcars and walking' : y < 1995 ? 'Cars and highways' : 'Cars, highways, new rail'; }
    function drawGrowth(){
      var g = G, f = g.f, a = g.ax, X = function(d){ return a.x + (a.x1 - a.x) * d / a.km; }, o = ['<rect class="clx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'];
      // graph frames and the time bar
      [['rent', 'Rent ($ per m\u00b2 a year)'], ['dens', 'People per km\u00b2']].forEach(function(pp){ var b = g[pp[0]]; o.push('<path class="clx-axis" d="M' + n1(a.x) + ' ' + b.y + 'V' + (b.y + b.h) + 'H' + n1(a.x1) + '"/>' + TX(a.x, b.y - 8, pp[1], 'clx-axt', null, f.small)); });
      for(var d = 0; d <= a.km; d += 5) o.push(TX(X(d), g.dens.y + g.dens.h + 16, d + (d === a.km ? ' km' : ''), 'clx-tick', d === a.km ? 'end' : 'middle', f.small));
      var t = g.tl; o.push('<line class="clx-tl" x1="' + n1(t.x) + '" y1="' + t.y + '" x2="' + n1(t.x1) + '" y2="' + t.y + '"/>' + TX(t.x - 28, t.y + 4, '1920', 'clx-tick', 'end', f.small) + TX(t.x1 + 28, t.y + 4, '2020', 'clx-tick', null, f.small));
      [1970].forEach(function(yy){ var x = t.x + (t.x1 - t.x) * (yy - 1920) / 100; o.push('<circle class="clx-tlm" cx="' + n1(x) + '" cy="' + t.y + '" r="4"/>'); });
      gBg.innerHTML = o.join('');
      btnEl.innerHTML = '';
      paintGrowth(false);
    }
    var lastCity = null;
    function paintGrowth(moving){
      var g = G, f = g.f, a = g.ax, X = function(d){ return a.x + (a.x1 - a.x) * d / a.km; }, c = CL.city(st.year), o = [], R = X(c.edge) - a.x;
      // the city seen from the side along one road out of its center: what is built at each distance (towers,
      // apartment blocks, houses, then farms), on the same distance axis as the graphs under it
      var top = g.city.y, gy = g.city.y + g.city.h, ch = g.city.h - 14;
      o.push('<rect class="clx-sky" x="' + n1(a.x) + '" y="' + top + '" width="' + n1(a.x1 - a.x) + '" height="' + n1(gy - top) + '"/><rect class="clx-ground" x="' + n1(a.x) + '" y="' + n1(gy - 6) + '" width="' + n1(a.x1 - a.x) + '" height="6"/>');
      var stepKm = 30 / Math.max(40, Math.round((a.x1 - a.x) / 14)), bw = (a.x1 - a.x) * stepKm / a.km;
      for(var dd0 = 0; dd0 < a.km - 1e-9; dd0 += stepKm){
        var x0 = X(dd0), use = dd0 + stepKm / 2 > c.edge ? null : c.bands.filter(function(bd){ return dd0 + stepKm / 2 >= bd.from && dd0 + stepKm / 2 <= bd.to + 0.05; })[0], j = Math.round(dd0 / stepKm);
        if(!use){ o.push('<rect class="clx-crop" x="' + n1(x0 + 1) + '" y="' + n1(gy - 10 - (j % 3)) + '" width="' + n1(bw - 2) + '" height="' + n1(4 + (j % 3)) + '"/>'); if(j % 9 === 4) o.push('<path class="clx-barn" d="M' + n1(x0) + ' ' + n1(gy - 6) + 'v-12l' + n1(bw / 2) + ' -7l' + n1(bw / 2) + ' 7v12z"/>'); continue; }
        var hh = use.id === 'core' ? ch * (0.62 + 0.3 * hal(j + 3, 2)) : use.id === 'flats' ? ch * (0.26 + 0.1 * hal(j + 3, 3)) : ch * 0.1;
        if(use.id === 'houses') o.push(house(x0 + bw / 2, gy - 6 - bw * 0.3, Math.min(bw * 0.6, 9), 'clx-house'));
        else { o.push('<rect class="' + (use.id === 'core' ? 'clx-tower' : 'clx-block') + '" x="' + n1(x0 + 1) + '" y="' + n1(gy - 6 - hh) + '" width="' + n1(bw - 2) + '" height="' + n1(hh) + '"/>');
          for(var wy = gy - 14; wy > gy - 6 - hh + 6; wy -= 9) o.push('<rect class="clx-wn" x="' + n1(x0 + bw * 0.3) + '" y="' + n1(wy) + '" width="' + n1(bw * 0.4) + '" height="3"/>'); }
      }
      // the bid-rent lines on the same distance axis, the winning edge thick
      var rp = g.rent, RY = function(v){ return rp.y + rp.h - rp.h * clamp(v, 0, 900) / 900; };
      c.uses.forEach(function(u){ var z = Math.min(a.km, u.A / u.a); o.push('<path class="clx-bid ' + USECOL[u.id] + '" d="M' + n1(X(0)) + ' ' + n1(RY(u.A)) + 'L' + n1(X(z)) + ' ' + n1(RY(u.A - u.a * z)) + '"/>'); });
      o.push('<path class="clx-floor" d="M' + n1(X(0)) + ' ' + n1(RY(CL.RENT_FLOOR)) + 'H' + n1(a.x1) + '"/>');
      var env = []; for(var dd = 0; dd <= c.edge + 1e-9; dd += 0.25){ var best = Math.max.apply(null, c.uses.map(function(u){ return u.A - u.a * dd; })); env.push(n1(X(dd)) + ' ' + n1(RY(best))); }
      o.push('<path class="clx-env" d="M' + env.join('L') + '"/>');
      // the density gradient
      var dp = g.dens, D0 = CL.ERAS[0].D0, DY = function(v){ return dp.y + dp.h - dp.h * clamp(v, 0, D0) / D0; }, dd2 = [];
      for(var x2 = 0; x2 <= c.edge + 1e-9; x2 += 0.25) dd2.push(n1(X(x2)) + ' ' + n1(DY(c.density(x2))));
      o.push('<path class="clx-dfill" d="M' + n1(X(0)) + ' ' + n1(DY(0)) + 'L' + dd2.join('L') + 'L' + n1(X(c.edge)) + ' ' + n1(DY(0)) + 'Z"/><path class="clx-dline" d="M' + dd2.join('L') + '"/>');
      o.push('<path class="clx-edgeline" d="M' + n1(X(c.edge)) + ' ' + g.city.y + 'V' + n1(dp.y + dp.h) + '"/>');
      // which line is which: each use's name where its line wins, on the rent graph
      g.bidLab = c.bands.map(function(bd){ var u = c.uses.filter(function(x){ return x.id === bd.id; })[0], m = (bd.from + bd.to) / 2; return { id: bd.id, x: X(m), y: RY(u.A - u.a * m) }; });
      gMid.innerHTML = o.join('');
      yearH.value(st.year); yearH.place();
      lastCity = c;
      wordsGrowth(c, moving);
    }
    function wordsGrowth(c, moving){
      var g = G, f = g.f, a = g.ax, X = function(d){ return a.x + (a.x1 - a.x) * d / a.km; }, W = g.W, H = g.H, boxes = [], o = [], fs = f.pill;
      var cy = g.city.y + g.city.h, sy = g.city.h / (a.x1 - a.x), k = (a.x1 - a.x) / a.km;
      [['rent', 'Rent ($ per m\u00b2 a year)'], ['dens', 'People per km\u00b2']].forEach(function(pp){ var b = g[pp[0]]; boxes.push([a.x, b.y - 8 - f.small, a.x + tw(pp[1], f.small, 800), b.y - 4]); });
      c.bands.forEach(function(bd){ var mid = (bd.from + bd.to) / 2; o.push(pill(W, H, X(mid), g.city.y + 16, CORE_NAME[bd.id], fs, USECOL[bd.id], boxes, [[0, 0], [0, 24], [36, 0], [-36, 0], [0, 48], [60, 12], [-60, 12]])); });
      (g.bidLab || []).forEach(function(L){ o.push(pill(W, H, L.x, L.y - 14, CORE_NAME[L.id], f.small, USECOL[L.id] + ' is-sm', boxes, [[0, 0], [30, -10], [-30, -10], [40, 10], [0, -24]])); });
      o.push(pill(W, H, X(Math.min(c.edge + 3.5, a.km - 2.5)), g.city.y + g.city.h * 0.55, 'Farms', fs, 'is-farm', boxes, [[0, 0], [30, 0], [-30, 0], [0, -24]]));
      o.push(pill(W, H, X(c.edge), g.city.y + g.city.h * 0.32, 'Edge ' + Math.round(c.edge) + ' km', fs, 'is-edge', boxes, [[0, 0], [0, 26], [0, -26], [50, 0], [-50, 0], [60, 24]]));
      var D = Math.round(c.density(0) / 100) * 100, dp = g.dens, D0 = CL.ERAS[0].D0, DY = dp.y + dp.h - dp.h * D / D0;
      o.push(pill(W, H, X(0) + 70, Math.max(dp.y + 14, DY + 4), fmtN(D) + ' at the center', fs, 'is-dens', boxes, [[0, 0], [40, 14], [80, 24], [120, 30], [60, 40]]));
      gTop.innerHTML = o.join('');
      cause.set([{ t: travelOf(c.year), role: 'travel' }, { t: 'edge ' + Math.round(c.edge) + ' km', role: 'edge' }, { t: 'center ' + fmtN(D) + ' per km\u00b2', role: 'dens' }], c.year + ':');
      takeShow(!moving && c.year >= 2010 ? 'Cheaper travel flattens the bid-rent lines: the city spreads out, and its density gradient flattens.' : null);
      live.textContent = c.year + ': ' + cause.text();
      svg.setAttribute('aria-label', 'An invented city in ' + c.year + ' from above, over its bid-rent lines and its density gradient. ' + live.textContent);
    }

    /* ---------------------------------------------------- Census tracts */
    var TD = {}; VARS.forEach(function(x){ var t = CL.tractCity(M.rng(x.seed), x.pattern, x.v); TD[x.v] = { values: t.values, classes: CL.classes(t.values, x.v), sector: t.sector, nuclei: t.nuclei }; });
    function tractGeom(mp){
      var cx = mp.x + mp.w / 2, cy = mp.y + mp.h / 2, Rm = Math.min(mp.w, mp.h) / 2 - 6, r0 = Rm * 0.16, step = (Rm - r0) / 4;
      // ring edges wobble a little and sector edges lean a little, the same every time, so tracts look surveyed
      var rad = function(ri, a){ return ri === 0 ? r0 : r0 + step * ri + (ri < 4 ? Math.sin(a * 3 + ri) * step * 0.12 : Math.sin(a * 5) * step * 0.06); };
      var ang = function(s, ri){ return (s * Math.PI / 4) - Math.PI / 2 + Math.sin(s * 2.1 + ri) * 0.06; };
      var P = function(r, a){ return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }, paths = [];
      var cpts = []; for(var i = 0; i < 24; i++){ var a0 = i / 24 * Math.PI * 2; cpts.push(P(rad(0, a0), a0)); }
      paths.push({ n: 1, d: 'M' + cpts.map(function(q){ return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z', c: [cx, cy] });
      var n = 2;
      for(var ri = 1; ri <= 4; ri++) for(var s = 0; s < 8; s++){
        var pts = [], A0 = ang(s, ri), A1 = ang(s + 1, ri), j;
        for(j = 0; j <= 6; j++){ var t = A0 + (A1 - A0) * j / 6; pts.push(P(rad(ri, t), t)); }
        for(j = 6; j >= 0; j--){ var t2 = A0 + (A1 - A0) * j / 6; pts.push(P(rad(ri - 1, t2), t2)); }
        var am = (A0 + A1) / 2, rm = (rad(ri, am) + rad(ri - 1, am)) / 2;
        paths.push({ n: n++, d: 'M' + pts.map(function(q){ return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z', c: P(rm, am) });
      }
      return { cx: cx, cy: cy, R: Rm, r0: r0, step: step, paths: paths, P: P, ang: ang };
    }
    function fitR2(vals, kind, D){
      var groups;
      if(kind === 'rings') groups = CL.TR.map(function(t){ return t.ring; });
      else if(kind === 'sector') groups = CL.TR.map(function(t){ return t.sec < 0 ? 'c' : t.sec; });
      else { var top = CL.TR.slice(1).map(function(t){ return t.n; }).sort(function(p, q){ return vals[q - 1] - vals[p - 1]; }), cen = []; top.forEach(function(n){ if(cen.length < 3 && cen.every(function(m){ return Math.hypot(CL.TR[m - 1].c[0] - CL.TR[n - 1].c[0], CL.TR[m - 1].c[1] - CL.TR[n - 1].c[1]) > 30; })) cen.push(n); });
        groups = CL.TR.map(function(t){ var d = Math.min.apply(null, cen.map(function(m){ var c = CL.TR[m - 1].c; return Math.hypot(c[0] - t.c[0], c[1] - t.c[1]); })); return d < 8 ? 0 : d < 20 ? 1 : d < 32 ? 2 : 3; }); D.cen = cen; }
      var m = vals.reduce(function(s, v){ return s + v; }, 0) / vals.length, by = {}, tot = 0, res = 0;
      vals.forEach(function(v, i){ (by[groups[i]] = by[groups[i]] || []).push(v); });
      vals.forEach(function(v, i){ var gg = by[groups[i]], gm = gg.reduce(function(s, x){ return s + x; }, 0) / gg.length; tot += (v - m) * (v - m); res += (v - gm) * (v - gm); });
      return tot ? 1 - res / tot : 0;
    }
    function drawTracts(changed){
      var g = G, f = g.f, c = g.cards, out = ['<rect class="clx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'];
      btnEl.innerHTML = '';
      VARS.forEach(function(x, i){ var cx = c.col ? c.x : c.x + c.w * (i % 2), cy = c.col ? c.y + i * (c.h + 4) : c.y + Math.floor(i / 2) * (c.h + 4), w = c.col ? c.w : c.w - 6;
        out.push(card(cx, cy, w, c.h, x.name, x.v === st.v, f)); cardBtn(cx, cy, w, c.h, 'var', x.v, 'Map: ' + x.name, x.v === st.v); });
      // the model chips: lay a model on the map
      var ly = c.col ? c.y + 4 * (c.h + 4) + 12 : c.y + 2 * (c.h + 4) + 4, lx = c.col ? c.x : c.x, fw = c.col ? c.w : g.W - 20;
      out.push(TX(lx, ly + 16, 'Lay a model on it:', 'clx-formh', null, f.small));
      var bx = c.col ? lx : lx + tw('Lay a model on it:', f.small, 800) + 10, by = c.col ? ly + 24 : ly;
      LAYS.forEach(function(L){ var w = tw(L.name, f.small, 800) + 26; if(bx + w > lx + fw){ bx = lx; by += 36; } out.push('<g class="clx-chip' + (st.lay === L.v ? ' is-sel' : '') + '" data-lay="' + L.v + '"><rect x="' + n1(bx) + '" y="' + n1(by) + '" width="' + n1(w) + '" height="30" rx="15"/>' + TX(bx + w / 2, by + 15 + f.small * 0.36, L.name, '', 'middle', f.small) + '</g>'); cardBtn(bx, by, w, 30, 'lay', L.v, 'Lay the ' + (L.v === 'rings' ? 'concentric zone' : L.v === 'sector' ? 'sector' : 'multiple nuclei') + ' model on the map', st.lay === L.v); bx += w + 8; });
      if(c.col) g.legend = { x: c.x, y: by + 50, w: c.w }; else g.legend = null;
      gBg.innerHTML = out.join('');
      paintTracts(!!changed);
    }
    function paintTracts(changed){
      var g = G, f = g.f, D = TD[st.v], V = VARS.filter(function(x){ return x.v === st.v; })[0], geo2 = tractGeom(g.map), o = [];
      g.tg = geo2;
      // a lake beyond the edge on the north west, and a river through the city: the tracts are a real-looking city
      o.push('<ellipse class="clx-lake" cx="' + n1(geo2.cx - geo2.R * 0.95) + '" cy="' + n1(geo2.cy - geo2.R * 0.92) + '" rx="' + n1(geo2.R * 0.34) + '" ry="' + n1(geo2.R * 0.22) + '"/>');
      geo2.paths.forEach(function(p){ var ci = CL.classOf(D.values[p.n - 1], D.classes); o.push('<path class="clx-tract c' + ci + (st.tract === p.n ? ' is-on' : '') + '" data-n="' + p.n + '" data-c="' + ci + '" d="' + p.d + '"/>'); });
      var rv = []; for(var t = -1.2; t <= 1.2; t += 0.1) rv.push(n1(geo2.cx + t * geo2.R) + ' ' + n1(geo2.cy + geo2.R * 0.55 * Math.sin(t * 2.2) * 0.4 + t * geo2.R * 0.3));
      o.push('<path class="clx-river" d="M' + rv.join('L') + '"/>');
      // the model laid on it, and how well it fits (share of the differences the model explains)
      var fit = null;
      if(st.lay){
        var DD = {}; fit = fitR2(D.values, st.lay, DD);
        if(st.lay === 'rings') for(var ri = 1; ri <= 4; ri++) o.push('<circle class="clx-lay" cx="' + n1(geo2.cx) + '" cy="' + n1(geo2.cy) + '" r="' + n1(geo2.r0 + geo2.step * ri) + '"/>');
        else if(st.lay === 'sector'){ var best = 0, bm = -1; for(var s0 = 0; s0 < 8; s0++){ var m = [s0 - 1, s0, s0 + 1].map(function(s){ return (s + 8) % 8; }).reduce(function(acc, s){ return acc + CL.TR.filter(function(tt){ return tt.sec === s; }).reduce(function(a2, tt){ return a2 + D.values[tt.n - 1]; }, 0); }, 0); if(m > bm){ bm = m; best = s0; } }
          var A0 = (best - 1) * Math.PI / 4 - Math.PI / 2, A1 = (best + 2) * Math.PI / 4 - Math.PI / 2, P = geo2.P, a1 = P(geo2.R, A0), a2 = P(geo2.R, A1);
          o.push('<path class="clx-lay" d="M' + n1(geo2.cx) + ' ' + n1(geo2.cy) + 'L' + n1(a1[0]) + ' ' + n1(a1[1]) + 'A' + n1(geo2.R) + ' ' + n1(geo2.R) + ' 0 0 1 ' + n1(a2[0]) + ' ' + n1(a2[1]) + 'Z"/>'); }
        else (DD.cen || []).forEach(function(n){ var p = geo2.paths[n - 1].c; o.push('<circle class="clx-lay" cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1(geo2.step * 1.25) + '"/>'); });
      }
      gMid.innerHTML = o.join('');
      if(changed && !K.reduced()){ gMid.classList.remove('is-recolor'); void gMid.offsetWidth; gMid.classList.add('is-recolor'); gTop.innerHTML = ''; later(450, function(){ if(st.tab === 'tracts') wordsTracts(D, V, fit); }); }
      else wordsTracts(D, V, fit);
    }
    function wordsTracts(D, V, fit){
      var g = G, f = g.f, W = g.W, H = g.H, boxes = [], o = [], fs = f.pill, geo2 = g.tg;
      // the legend: on the right under the cards (wide), or at the map's foot (narrow)
      var lg = g.legend, sw = 16;
      if(lg){ o.push(TX(lg.x, lg.y, V.name + ' (invented)', 'clx-legt', null, f.small)); D.classes.forEach(function(c, i){ var y = lg.y + 12 + i * 24; o.push('<rect class="clx-sw c' + i + '" x="' + lg.x + '" y="' + y + '" width="' + sw + '" height="' + sw + '" rx="3"/>' + TX(lg.x + sw + 8, y + 12.5, c.label, 'clx-legi', null, f.small)); boxes.push([lg.x, y, lg.x + 180, y + sw]); }); }
      else { var lx = g.map.x + 4, ly = g.map.y + g.map.h - 4 * 22 + 2; o.push(TX(lx, ly - 8, V.name, 'clx-legt', null, f.small)); boxes.push([lx, ly - 22, lx + tw(V.name, f.small, 800), ly - 4]); D.classes.forEach(function(c, i){ var y = ly + i * 22; o.push('<rect class="clx-sw c' + i + '" x="' + lx + '" y="' + y + '" width="' + sw + '" height="' + sw + '" rx="3"/>' + TX(lx + sw + 6, y + 12.5, c.label, 'clx-legi', null, f.small)); boxes.push([lx, y, lx + sw + 6 + tw(c.label, f.small, 800), y + sw]); }); }
      o.push(pill(W, H, geo2.cx - geo2.R * 0.95, geo2.cy - geo2.R * 0.92, 'Lake', fs, 'is-feat', boxes, [[0, 0], [30, 20]]));
      o.push(pill(W, H, geo2.cx, geo2.cy, 'Downtown', fs, 'is-feat', boxes, [[0, 0], [0, -22], [0, 22]]));
      if(st.tract){ var p = geo2.paths[st.tract - 1], v = D.values[st.tract - 1]; o.push(pill(W, H, p.c[0], p.c[1] - 24, 'Tract ' + st.tract + ': ' + CL.TVARS[st.v].fmt(v), fs, 'is-tract', boxes, AROUND)); }
      if(fit != null) o.push(pill(W, H, geo2.cx, g.map.y + 14, (fit >= 0.6 ? 'Fits well: ' : fit >= 0.35 ? 'Fits in part: ' : 'Fits poorly: ') + Math.round(fit * 100) + '% of the differences', fs, fit >= 0.6 ? 'is-good' : 'is-poor', boxes, [[0, 0], [0, 24], [0, 48], [0, g.map.h - 28], [0, g.map.h - 52]]));
      gTop.innerHTML = o.join('');
      var parts = [{ t: V.name, role: 'var' }, { t: V.words, role: 'pat' }, { t: 'fits ' + V.model, role: 'model' }];
      if(st.lay) parts[2] = { t: { rings: 'Rings', sector: 'Wedge', nuclei: 'Centers' }[st.lay] + ' ' + (fit >= 0.6 ? 'fit well' : fit >= 0.35 ? 'fit in part' : 'fit poorly'), role: fit >= 0.6 ? 'model' : 'poor' };
      cause.set(parts);
      takeShow(st.lay && fit >= 0.6 ? 'One variable can fit one model and not another: read the pattern on the map first, then name the model it fits.' : null);
      live.textContent = cause.text() + (st.tract ? '. Tract ' + st.tract + ': ' + CL.TVARS[st.v].fmt(D.values[st.tract - 1]) : '');
      svg.setAttribute('aria-label', 'An invented city of 33 census tracts shaded by ' + V.name.toLowerCase() + '. ' + live.textContent);
    }

    /* ---------------------------------------------------- Sprawl */
    var PEOPLE = 100000;
    function drawSprawl(){
      var g = G, f = g.f, t = g.tl, o = ['<rect class="clx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'];
      o.push('<line class="clx-tl" x1="' + n1(t.x) + '" y1="' + t.y + '" x2="' + n1(t.x1) + '" y2="' + t.y + '"/>' + TX(t.x - 28, t.y + 4, 'Sprawl', 'clx-tlab is-sprawl', 'end', f.lab) + TX(t.x1 + 28, t.y + 4, 'Smart growth', 'clx-tlab is-smart', null, f.lab));
      gBg.innerHTML = o.join('');
      btnEl.innerHTML = '';
      paintSprawl(false);
    }
    function sprawlGeo(){
      var g = G, mp = g.map, kmW = 30, k = mp.w / kmW, kmH = mp.h / k; // px per km: the map is 30 km across
      var st0 = { x: mp.x + mp.w * 0.56, y: mp.y + mp.h * 0.5 };
      return { k: k, stn: st0, cityR: 7 * k, city: [mp.x + 2 * k, mp.y + mp.h * 0.5] };
    }
    function paintSprawl(moving){
      var g = G, f = g.f, mp = g.map, S = sprawlGeo(), k = S.k, D = st.dens, A = PEOPLE / D, r = Math.sqrt(A / Math.PI) * k, walk = 0.8 * k, share = Math.min(1, Math.PI * 0.64 / A), o = [];
      var clip = 'clx-spr-' + Math.round(mp.w);
      o.push('<clipPath id="' + clip + '"><rect x="' + mp.x + '" y="' + mp.y + '" width="' + mp.w + '" height="' + mp.h + '" rx="12"/></clipPath><g clip-path="url(#' + clip + ')">');
      o.push('<rect class="clx-farm" x="' + mp.x + '" y="' + mp.y + '" width="' + mp.w + '" height="' + mp.h + '"/>');
      for(var i = 1; i < 90; i++){ var px = mp.x + mp.w * hal(i, 2), py = mp.y + mp.h * hal(i, 3); if(Math.hypot(px - S.stn.x, py - S.stn.y) > r + 10 && Math.hypot(px - S.city[0], py - S.city[1]) > S.cityR + 10) o.push('<rect class="clx-field" x="' + n1(px - 16) + '" y="' + n1(py - 6) + '" width="32" height="12" rx="2"/>'); }
      // the old city at the left, the rail line out to the new station
      o.push('<circle class="clx-old" cx="' + n1(S.city[0]) + '" cy="' + n1(S.city[1]) + '" r="' + n1(S.cityR) + '"/>');
      for(var j = 1; j < 70; j++){ var a = hal(j, 2) * Math.PI * 2, d = Math.sqrt(hal(j, 3)) * (S.cityR - 8), x = S.city[0] + d * Math.cos(a), y = S.city[1] + d * Math.sin(a); if(x > mp.x + 4) o.push('<rect class="clx-block" x="' + n1(x - 4) + '" y="' + n1(y - 4) + '" width="8" height="8"/>'); }
      o.push('<path class="clx-rail" d="M' + n1(S.city[0]) + ' ' + n1(S.city[1]) + 'H' + n1(mp.x + mp.w) + '"/>');
      // the new district, to scale: area = people / density, centered on the station
      o.push('<circle class="clx-new ' + (D >= 4000 ? 'is-smart' : 'is-sprawl') + '" cx="' + n1(S.stn.x) + '" cy="' + n1(S.stn.y) + '" r="' + n1(r) + '"/>');
      var nMark = 160, s = D >= 4000 ? 7 : 4.2;
      for(var m = 1; m <= nMark; m++){ var aa = hal(m, 2) * Math.PI * 2, rr2 = Math.sqrt(hal(m, 3)) * (r - 4), mx = S.stn.x + rr2 * Math.cos(aa), my = S.stn.y + rr2 * Math.sin(aa);
        if(my < mp.y + 6 || my > mp.y + mp.h - 6 || Math.abs(my - S.stn.y) < 3) continue;
        o.push(D >= 4000 ? '<rect class="clx-block is-new" x="' + n1(mx - s / 2) + '" y="' + n1(my - s / 2) + '" width="' + n1(s) + '" height="' + n1(s) + '"/>' : house(mx, my, s, 'clx-house is-new')); }
      if(D < 3000){ for(var q = 0; q < 6; q++){ var qa = q / 6 * Math.PI * 2 + 0.3, q0 = [S.stn.x + r * 0.2 * Math.cos(qa), S.stn.y + r * 0.2 * Math.sin(qa)], q1 = [S.stn.x + r * 0.85 * Math.cos(qa), S.stn.y + r * 0.85 * Math.sin(qa)]; o.push('<path class="clx-road" d="M' + n1(q0[0]) + ' ' + n1(q0[1]) + 'L' + n1(q1[0]) + ' ' + n1(q1[1]) + '"/><circle class="clx-cul" cx="' + n1(q1[0]) + '" cy="' + n1(q1[1]) + '" r="4"/>'); } }
      o.push('<circle class="clx-walk" cx="' + n1(S.stn.x) + '" cy="' + n1(S.stn.y) + '" r="' + n1(walk) + '"/>');
      o.push('<rect class="clx-stn" x="' + n1(S.stn.x - 7) + '" y="' + n1(S.stn.y - 5) + '" width="14" height="10" rx="2"/>');
      o.push('</g>');
      // the scale bar
      var sb = { x: mp.x + 14, y: mp.y + mp.h - 16 };
      o.push('<path class="clx-scale" d="M' + n1(sb.x) + ' ' + n1(sb.y) + 'h' + n1(5 * k) + '"/>');
      gMid.innerHTML = o.join('');
      densH.value(Math.log(D)); densH.place();
      wordsSprawl(D, A, share, r, S, sb, moving);
    }
    function wordsSprawl(D, A, share, r, S, sb, moving){
      var g = G, f = g.f, W = g.W, H = g.H, boxes = [], o = [], fs = f.pill, mp = g.map;
      o.push(TX(sb.x, sb.y - 8, '5 km', 'clx-tick', null, f.small)); boxes.push([sb.x, sb.y - 20, sb.x + 40, sb.y + 2]);
      o.push(pill(W, H, S.city[0] + S.cityR * 0.45, S.city[1] - S.cityR * 0.55, 'Old city', fs, 'is-feat', boxes, [[0, 0], [20, 30], [20, -20]]));
      o.push(pill(W, H, S.stn.x, S.stn.y + 22, 'Station', fs, 'is-stn', boxes, [[0, 0], [0, -44], [50, 22]]));
      o.push(pill(W, H, S.stn.x, S.stn.y - r - 16, 'New homes: ' + fmtN(Math.round(A * 10) / 10) + ' km\u00b2', fs, D >= 4000 ? 'is-smart' : 'is-sprawl', boxes, [[0, 0], [0, 30], [r * 0.7 + 60, -r * 0.5], [-(r * 0.7 + 60), -r * 0.5]]));
      o.push(pill(W, H, mp.x + mp.w - 60, mp.y + 18, 'Farmland', fs, 'is-farm', boxes, [[0, 0], [0, 26], [-80, 0]]));
      gTop.innerHTML = o.join('');
      var pct = Math.round(share * 100);
      cause.set([{ t: fmtN(D) + ' people per km\u00b2', role: D >= 4000 ? 'smart' : 'sprawl' }, { t: fmtN(Math.round(A * 10) / 10) + ' km\u00b2 built', role: 'land' }, { t: pct + '% of homes near the station', role: 'walk' }], '100,000 people:');
      takeShow(!moving && D >= 6000 ? 'Smart growth fits the same people on less land, close to transit; sprawl spreads them over farmland, so most trips need a car.' : null);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'The edge of an invented city with 100,000 new people at ' + fmtN(D) + ' people per square km, drawn to scale. ' + live.textContent);
    }

    /* ---------------------------------------------------- Neighborhood change */
    // Gentrification (invented): rent index 100 in 2000 rising to about 210 by 2025; household i can pay up to 112 + 14 i.
    function rentAt(t){ var x = (t - 2000) / 25; return Math.round(100 + 112 * (x * x * (3 - 2 * x))); }
    function gentAt(t){ var rent = rentAt(t), out = []; for(var i = 0; i < 8; i++){ var cap2 = 112 + 14 * ((i * 5) % 8), left = rent > cap2, fixed = t >= 2003 + 2.5 * ((i * 3) % 8); out.push({ left: left, fixed: fixed }); } return { rent: rent, hh: out, cafe: t >= 2010, gone: out.filter(function(h){ return h.left; }).length, fixedN: out.filter(function(h){ return h.fixed; }).length }; }
    // An informal settlement (invented): homes from 1988, upgrading from 2008, titles in 2015.
    var SPOTS = (function(){ var a = []; for(var i = 1; i <= 140; i++) a.push([hal(i, 2), hal(i, 3)]); return a; })();
    function infAt(t){ var n = Math.round(clamp((t - 1988) / 22, 0, 1) * 130 + (t >= 1988 ? 10 : 0)); if(t < 1988) n = 0; return { homes: n, water: t >= 2008, paths: t >= 2010, power: t >= 2012, titles: t >= 2015, brick: t >= 2012 ? Math.round(clamp((t - 2012) / 13, 0, 1) * n * 0.7) : 0 }; }
    function drawChange(){
      var g = G, f = g.f, t = g.tl, o = ['<rect class="clx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>'], a = st.scen === 'gent' ? 2000 : 1985;
      btnEl.innerHTML = '';
      var bx = 10; SCEN.forEach(function(s){ var w = tw(s.name, f.lab, 900) + 30; o.push(card(bx, 8, w, 38, s.name, s.v === st.scen, f)); cardBtn(bx, 8, w, 38, 'scen', s.v, s.name + ' (invented)', s.v === st.scen); bx += w + 8; });
      o.push('<line class="clx-tl" x1="' + n1(t.x) + '" y1="' + t.y + '" x2="' + n1(t.x1) + '" y2="' + t.y + '"/>' + TX(t.x - 28, t.y + 4, String(a), 'clx-tick', 'end', f.small) + TX(t.x1 + 28, t.y + 4, '2025', 'clx-tick', null, f.small));
      gBg.innerHTML = o.join('');
      paintChange(false);
    }
    var lastG = null;
    function paintChange(moving){
      if(st.scen === 'gent') paintGent(moving); else paintInf(moving);
      timeH.value(st.t); timeH.place();
    }
    function paintGent(moving){
      var g = G, f = g.f, mp = g.map, s = gentAt(st.t), o = [], n = 9, hw = mp.w / n, base = mp.y + mp.h - 30, top = mp.y + mp.h * 0.3;
      o.push('<rect class="clx-sky" x="' + mp.x + '" y="' + mp.y + '" width="' + mp.w + '" height="' + (base - mp.y) + '" rx="12"/><rect class="clx-street" x="' + mp.x + '" y="' + base + '" width="' + mp.w + '" height="30"/>');
      for(var i = 0; i < n; i++){
        var x = mp.x + i * hw, h = s.hh[i], isShop = i === 8, hTop = top + (i % 3) * 10;
        if(isShop){ o.push('<rect class="clx-shop' + (s.cafe ? ' is-cafe' : '') + '" x="' + n1(x + 4) + '" y="' + n1(hTop + 30) + '" width="' + n1(hw - 8) + '" height="' + n1(base - hTop - 30) + '"/><rect class="clx-awn' + (s.cafe ? ' is-cafe' : '') + '" x="' + n1(x + 2) + '" y="' + n1(hTop + 50) + '" width="' + n1(hw - 4) + '" height="12" rx="3"/>'); continue; }
        o.push('<rect class="clx-row' + (h.fixed ? ' is-fixed' : '') + '" x="' + n1(x + 3) + '" y="' + n1(hTop) + '" width="' + n1(hw - 6) + '" height="' + n1(base - hTop) + '"/>');
        for(var wy = 0; wy < 3; wy++) for(var wx = 0; wx < 2; wx++) o.push('<rect class="clx-win' + (h.fixed ? ' is-fixed' : '') + '" x="' + n1(x + hw * (0.22 + wx * 0.36)) + '" y="' + n1(hTop + 14 + wy * (base - hTop - 40) / 3) + '" width="' + n1(hw * 0.2) + '" height="' + n1((base - hTop - 40) / 3 * 0.55) + '"/>');
        // the household living there: long-time (a round head) or newcomers (a square mark)
        var px = x + hw / 2, py = base + 14;
        o.push(h.left ? '<g class="clx-new-h"><rect x="' + n1(px - 4) + '" y="' + n1(py - 13) + '" width="8" height="8"/><path d="M' + n1(px - 6) + ' ' + n1(py + 8) + 'V' + n1(py - 2) + 'H' + n1(px + 6) + 'V' + n1(py + 8) + 'Z"/></g>' : '<g class="clx-old-h"><circle cx="' + n1(px) + '" cy="' + n1(py - 9) + '" r="4.5"/><path d="M' + n1(px - 6) + ' ' + n1(py + 8) + 'Q' + n1(px) + ' ' + n1(py - 6) + ' ' + n1(px + 6) + ' ' + n1(py + 8) + 'Z"/></g>');
      }
      // the rent meter: a bar that rises with the rent index
      var bw = Math.min(160, mp.w * 0.3), bh = 12, rx = mp.x + mp.w - bw - 16, ry = mp.y + 16, fr = clamp((s.rent - 100) / 120, 0, 1);
      o.push('<rect class="clx-meter" x="' + n1(rx) + '" y="' + ry + '" width="' + n1(bw) + '" height="' + bh + '" rx="6"/><rect class="clx-meterf" x="' + n1(rx) + '" y="' + ry + '" width="' + n1(bw * fr + 0.01) + '" height="' + bh + '" rx="6"/>');
      gMid.innerHTML = o.join('');
      G.meter = { x: rx, y: ry, w: bw };
      var gone = s.gone, up = s.rent - 100, W = g.W, H = g.H, boxes = [[rx, ry - 2, rx + bw, ry + bh + 2]], w = [];
      var rt = 'Rent: up ' + up + '% since 2000', rtw = tw(rt, f.small, 900); w.push(TX(rx + bw, ry + bh + 16, rt, 'clx-legt', 'end', f.small)); boxes.push([rx + bw - rtw, ry + bh + 4, rx + bw, ry + bh + 20]);
      w.push(pill(W, H, mp.x + mp.w * 0.25, mp.y + 18, 'Long-time households: ' + (8 - gone) + ' of 8', f.pill, 'is-old', boxes, [[0, 0], [0, 26]]));
      if(s.cafe) w.push(pill(W, H, mp.x + 8.5 * hw, top + 14, 'New caf\u00e9', f.pill, 'is-new', boxes, [[0, 0], [-40, 0], [0, -20]]));
      if(s.fixedN) w.push(pill(W, H, mp.x + mp.w * 0.45, mp.y + mp.h * 0.22, 'Repaired homes: ' + s.fixedN, f.pill, 'is-fix', boxes, [[0, 0], [0, 26], [60, 0]]));
      gTop.innerHTML = w.join('');
      cause.set([{ t: 'Rent up ' + up + '%', role: 'rent' }, { t: gone + ' of 8 families moved out', role: 'cost' }, { t: s.fixedN + ' homes repaired', role: 'gain' }], st.t + ':');
      takeShow(!moving && st.t >= 2022 ? 'Gentrification brings repairs and new shops, and rising rents that can push long-time residents out.' : null);
      live.textContent = st.t + ': ' + cause.text();
      svg.setAttribute('aria-label', 'An invented street of row houses in ' + st.t + '. ' + live.textContent);
    }
    function paintInf(moving){
      var g = G, f = g.f, mp = g.map, s = infAt(st.t), o = [], base = mp.y + mp.h;
      var hillY = function(u){ return base - mp.h * (0.08 + 0.62 * u); }, X0 = mp.x + mp.w * 0.28;
      o.push('<rect class="clx-sky" x="' + mp.x + '" y="' + mp.y + '" width="' + mp.w + '" height="' + mp.h + '" rx="12"/>');
      // the city at the left, the hillside rising to the right
      for(var b = 0; b < 7; b++){ var bx = mp.x + 10 + b * (mp.w * 0.24 / 7), bh = mp.h * (0.25 + ((b * 7) % 5) * 0.08); o.push('<rect class="clx-ctower" x="' + n1(bx) + '" y="' + n1(base - bh) + '" width="' + n1(mp.w * 0.24 / 7 - 4) + '" height="' + n1(bh) + '"/>'); }
      o.push('<path class="clx-hill" d="M' + n1(X0) + ' ' + n1(base) + 'L' + n1(X0) + ' ' + n1(hillY(0)) + 'Q' + n1(X0 + (mp.x + mp.w - X0) * 0.5) + ' ' + n1(hillY(0.2)) + ' ' + n1(mp.x + mp.w) + ' ' + n1(hillY(1)) + 'V' + n1(base) + 'Z"/>');
      var ys = function(u){ var t = (u), xx = X0 + (mp.x + mp.w - X0) * t; var a = hillY(0), c = hillY(0.2), e = hillY(1); var y = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * e; return [xx, y]; };
      if(s.paths){ var pp = []; for(var u = 0.02; u <= 0.98; u += 0.04){ var q = ys(u); pp.push(n1(q[0]) + ' ' + n1(q[1] + 26 * Math.sin(u * 20))); } o.push('<path class="clx-path" d="M' + pp.join('L') + '"/>'); }
      for(var i = 0; i < s.homes; i++){ var sp = SPOTS[i], q2 = ys(0.05 + sp[0] * 0.9), hy = q2[1] + 10 + sp[1] * (base - q2[1] - 20), brick = i < s.brick;
        o.push(brick ? '<rect class="clx-brick" x="' + n1(q2[0] - 6) + '" y="' + n1(hy - 6) + '" width="12" height="10"/>' : '<path class="clx-shack" d="M' + n1(q2[0] - 6) + ' ' + n1(hy + 4) + 'V' + n1(hy - 3) + 'L' + n1(q2[0] + 6) + ' ' + n1(hy - 6) + 'V' + n1(hy + 4) + 'Z"/>'); }
      if(s.water) [0.25, 0.55, 0.8].forEach(function(u){ var q = ys(u); o.push('<g class="clx-tap"><circle cx="' + n1(q[0]) + '" cy="' + n1(q[1] - 2) + '" r="6"/><path d="M' + n1(q[0]) + ' ' + n1(q[1] + 4) + 'V' + n1(q[1] + 14) + '"/></g>'); });
      if(s.power) [0.15, 0.45, 0.75].forEach(function(u){ var q = ys(u); o.push('<path class="clx-pole" d="M' + n1(q[0]) + ' ' + n1(q[1]) + 'V' + n1(q[1] - 30) + 'M' + n1(q[0] - 7) + ' ' + n1(q[1] - 26) + 'H' + n1(q[0] + 7) + '"/>'); });
      gMid.innerHTML = o.join('');
      var W = g.W, H = g.H, boxes = [], w = [], fs = f.pill;
      w.push(pill(W, H, mp.x + mp.w * 0.12, mp.y + 18, 'City', fs, 'is-feat', boxes, [[0, 0]]));
      if(s.homes) w.push(pill(W, H, mp.x + mp.w * 0.62, mp.y + 18, s.homes + ' homes built by families', fs, 'is-old', boxes, [[0, 0], [0, 26]]));
      w.push(pill(W, H, mp.x + mp.w * 0.62, mp.y + 46, s.water ? (s.titles ? 'Water, paths, power, titles' : 'Upgrading: water, paths, power') : (s.homes ? 'No water, sewers or titles' : 'Empty hillside'), fs, s.water ? 'is-fix' : 'is-cost', boxes, [[0, 0], [0, 26], [0, 52]]));
      gTop.innerHTML = w.join('');
      cause.set([{ t: s.homes ? s.homes + ' self-built homes' : 'No homes yet', role: 'rent' }, { t: s.water ? 'upgraded in place' : (s.homes ? 'no water or title' : 'empty land'), role: s.water ? 'gain' : 'cost' }, { t: s.titles ? 'titles given in 2015' : s.water ? 'water from 2008' : 'near jobs in the city', role: s.water ? 'gain' : 'rent' }], st.t + ':');
      takeShow(!moving && st.t >= 2020 ? 'An informal settlement gives people homes near work; upgrading it in place, with water, paths, power and titles, improves it without moving them.' : null);
      live.textContent = st.t + ': ' + cause.text();
      svg.setAttribute('aria-label', 'An invented hillside at the edge of a city in ' + st.t + '. ' + live.textContent);
    }
    function runTime(){
      stopAnim(); var a = st.scen === 'gent' ? 2000 : 1985;
      if(K.reduced()){ xfade(); st.t = 2025; paintChange(false); return; }
      st.t = a; paintChange(true);
      var t0 = 0, Dms = 2200; busyUntil = performance.now() + Dms + 300;
      function fr(ts){ if(!t0) t0 = ts; var t = clamp((ts - t0) / Dms, 0, 1), y = Math.round(a + (2025 - a) * t); if(y !== st.t){ st.t = y; paintChange(true); } if(t < 1) raf = requestAnimationFrame(fr); else { raf = 0; paintChange(false); } }
      raf = requestAnimationFrame(fr);
    }

    /* ---------------------------------------------------- layout */
    function layoutNow(force){
      var W = Math.round(sceneBox.clientWidth); if(W < 200) return;
      if(!force && W === lastW && G && G.tab === st.tab && Math.abs(availH(W <= 640) - lastH) < 8) return;
      stopAnim();
      G = geo(W); G.tab = st.tab; lastW = W; lastH = availH(W <= 640);
      sceneBox.style.height = G.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
      gBg.innerHTML = gMid.innerHTML = gTop.innerHTML = '';
      yearH.hide(st.tab !== 'growth'); densH.hide(st.tab !== 'sprawl'); timeH.hide(st.tab !== 'change');
      if(st.tab === 'growth') drawGrowth(); else if(st.tab === 'tracts') drawTracts(); else if(st.tab === 'sprawl') drawSprawl(); else drawChange();
      ready = true; cue.place();
    }
    function refHtml(){
      ref.innerHTML = '<h3 class="ls-title-l">Help and reference</h3><p><button type="button" class="tk2-how clx-how">Show me how</button></p>' +
        '<h4>How to use it</h4><p><b>Bid rent</b>: drag the years along the time bar under the graphs. <b>Census tracts</b>: tap a variable card; tap a tract to read its value; tap Rings, Wedge or Centers to lay a model on the map (tap it again to lift it off). <b>Sprawl</b>: drag the knob from sprawl to smart growth. <b>Neighborhood change</b>: tap Gentrification or Informal settlement (the years run by themselves), then drag the years.</p>' +
        '<h4>Bid rent and density</h4><p>Each land use bids for land; the highest bid at each distance wins, so shops and offices take the center, apartments the next ring, houses the outer ring, and farms the land where no city use pays more than farming (the thin line). When travel gets cheaper (streetcars, then cars and highways), every line gets flatter: a use can pay rent farther out, so the city spreads (suburbanization) and the number of people per km\u00b2 falls near the center and rises at the edge: the density gradient flattens. The urban version of bid rent is Alonso\u2019s (1964); von Th\u00fcnen\u2019s farm rings (1826) are the same idea for farmland, practiced in Test yourself and drawn in Model studio. All numbers are invented.</p>' +
        '<h4>Census tracts</h4><p>A census tract is a small area a national census counts on its own (in the United States, usually about 1,200 to 8,000 people). A tract map shows one value per tract, so it hides differences between households inside a tract. Rings around the center fit the concentric zone model (Burgess); a wedge fits the sector model (Hoyt); several centers fit the multiple nuclei model (Harris and Ullman). \u201cFits\u201d is the share of the differences between tracts that the model\u2019s rings, wedges or centers explain. The city and its data are invented.</p>' +
        '<h4>Sprawl and smart growth</h4><p>The land a plan needs is people \u00f7 density. Sprawl spreads homes at low density over farmland, with roads that lead to cul-de-sacs, so most trips need a car. Smart growth builds up and in: mixed uses, homes near transit, infill on empty lots, protected farmland. The share near the station counts homes within 800 m (about a 10 minute walk), with homes spread evenly through the district. Real examples: Portland, Oregon, set an urban growth boundary in 1979; Curitiba, Brazil, opened its bus rapid transit lines in 1974.</p>' +
        '<h4>Neighborhood change</h4><p><b>Gentrification</b>: higher-income newcomers move into a lower-income area, repair it and raise rents and prices. It brings investment and repairs, and can push long-time residents out. <b>Informal (squatter) settlements</b> are homes people build for themselves on land they do not own, often without water, sewers or legal title; <b>upgrading</b> adds services and titles in place. Both pictures are invented. Real examples: Dharavi in Mumbai, India, grew from the late 1800s into one of Asia\u2019s largest informal settlements; Medell\u00edn, Colombia, opened its first Metrocable line to hillside neighborhoods in 2004. Urban renewal and suburbanization are practiced in Test yourself.</p>' +
        '<h4>What moved</h4><p>The old tool\u2019s scenes for von Th\u00fcnen\u2019s rings, the seven city models, central places and rank-size are practiced in Test yourself (the models are drawn in Model studio). The cost of transport slider is now the years on the Bid rent tab.</p>' +
        '<h4>How it is made</h4>' + (data.howItWorks || '');
      var how = ref.querySelector('.clx-how'); if(how) how.addEventListener('click', function(){ startTour(true); });
    }

    /* ---------------------------------------------------- tour */
    function startTour(force){
      if(tour) tour.stop();
      var steps = st.tab === 'growth' ? [
        { id: 'year', text: 'Drag the years: travel gets cheaper and the city spreads.', target: function(){ return yearH.knob || yearH.el; } },
        { id: 'look', text: 'The graphs share the city\u2019s distance: the bid lines flatten, and so does the density curve.', target: function(){ return sceneBox; } },
        { id: 'read', text: 'The line under the picture gives the edge and the density at the center.', target: function(){ return cause.el; } }
      ] : st.tab === 'tracts' ? [
        { id: 'card', text: 'Tap a variable: the tracts change shade.', target: function(){ return btnEl.children[0] || btnEl; } },
        { id: 'lay', text: 'Lay a model on the map and see how well it fits.', target: function(){ return btnEl.querySelector('[data-k="lay"]') || btnEl; } },
        { id: 'read', text: 'Tap any tract to read its value.', target: function(){ return sceneBox; } }
      ] : st.tab === 'sprawl' ? [
        { id: 'plan', text: 'Drag from sprawl to smart growth: the same people take less land.', target: function(){ return densH.knob || densH.el; } },
        { id: 'look', text: 'The district is drawn to scale. The small ring is an 800 m walk from the station.', target: function(){ return sceneBox; } },
        { id: 'read', text: 'The line under the map counts the land and the homes near the station.', target: function(){ return cause.el; } }
      ] : [
        { id: 'scen', text: 'Tap a kind of change: the years run by themselves.', target: function(){ return btnEl.children[1] || btnEl; } },
        { id: 'time', text: 'Drag the years to watch it step by step.', target: function(){ return timeH.knob || timeH.el; } },
        { id: 'read', text: 'The line under the picture gives a gain and a cost.', target: function(){ return cause.el; } }
      ];
      tour = K.tour({ key: 'aphug-cl-' + st.tab, label: 'Show me how', steps: steps });
      tour.start(force);
    }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    var ro = new ResizeObserver(function(){ if(onScreen) layoutNow(false); }); ro.observe(sceneBox);
    window.addEventListener('resize', function(){ if(onScreen) layoutNow(false); });
    refHtml();

    window.__clx = {
      S: function(){ return JSON.parse(JSON.stringify(st)); }, G: function(){ return ready && G; }, busy: function(){ return !!raf || !!pend || performance.now() < busyUntil; },
      set: function(o){ stopAnim(); var tab = o.tab && o.tab !== st.tab; Object.keys(o).forEach(function(k){ st[k] = o[k]; }); if(tab){ tabs.value(st.tab); head.purpose(PURPOSE[st.tab]); } var had = tab && cue.active(); if(had) hideCue(false); layoutNow(true); if(had) cue.show(); },
      city: function(){ return lastCity; }, TD: TD, fit: function(){ return st.lay ? fitR2(TD[st.v].values, st.lay, {}) : null; }, gent: gentAt, inf: infAt
    };

    return {
      stage: stage, ref: ref,
      shown: function(m){ onScreen = m === 'explore'; if(!onScreen){ stopAnim(); if(tour) tour.stop(); } else { layoutNow(true); cue.show(); } },
      ready: function(){ layoutNow(true); }
    };
  }

  /* ======================================================= TEST YOURSELF */
  var TITLES = { rings: 'Von Th\u00fcnen\u2019s rings', bidrent: 'Bid rent', models: 'City models', density: 'Density gradients', tracts: 'Census tract maps', growth: 'Sprawl and smart growth', change: 'Neighborhood change', central: 'Central places', ranksize: 'Rank-size rule' };
  function quiz(host, data){
    T.drill(host, data, { slug: 'city-lab', noun: 'problem',
      generate: function(r, ctx, type){ return CL.generate(r, ctx, type); },
      types: Object.keys(TITLES).map(function(k){ return { value: k, label: TITLES[k] }; }),
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p){ figure(el, p); }
    });
  }
  function figure(el, p){
    var g = p.figure; if(!g){ el.innerHTML = ''; return; }
    var W = (window.innerWidth || 1280) <= 640 ? 360 : 600, H = 300, o = [], label = '', fs = 12, extra = '';
    if(g.kind === 'rings'){
      H = W < 400 ? 300 : 340; var cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) / 2 - 14, rr = g.radii, k = R / rr[3];
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/>');
      for(var i = 3; i >= 0; i--) o.push('<circle class="clx-ring r' + i + '" cx="' + cx + '" cy="' + cy + '" r="' + n1(rr[i] * k) + '"/>');
      o.push('<circle class="clx-mkt" cx="' + cx + '" cy="' + cy + '" r="5"/><path class="clx-rad" d="M' + cx + ' ' + cy + 'H' + n1(cx + R) + '"/>');
      // the ring edges in km along the radius, alternating above and below so they never touch
      rr.forEach(function(r, j){ o.push('<path class="clx-rtick" d="M' + n1(cx + r * k) + ' ' + (cy - 5) + 'V' + (cy + 5) + '"/>' + TX(cx + r * k, j % 2 ? cy + 20 : cy - 10, r + ' km', 'clx-tick', 'middle', fs)); });
      var dx = cx + g.d * k * Math.cos(-0.9), dy = cy + g.d * k * Math.sin(-0.9); o.push('<circle class="clx-farmdot" cx="' + n1(dx) + '" cy="' + n1(dy) + '" r="6"/>' + TX(dx + 9, dy - 7, 'Farm', 'clx-tick', null, fs));
      o.push(TX(cx, cy + 20 + 0, '', '', 'middle', fs));
      label = 'Von Thünen rings around a market town, with ring edges at ' + rr.join(', ') + ' km and a farm marked ' + fmtN(g.d) + ' km out.';
    } else if(g.kind === 'bidrent'){
      var u = g.u, v = g.v, L = 50, Rx = W - 16, T0 = 20, B = H - 36, zmax = Math.max(u.A / u.a, v.A / v.a), Amax = Math.max(u.A, v.A);
      var X = function(d){ return L + (Rx - L) * d / zmax; }, Y = function(b){ return B - (B - T0) * b / Amax; };
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/><path class="clx-axis" d="M' + L + ' ' + T0 + 'V' + B + 'H' + Rx + '"/>');
      [u, v].forEach(function(w, j){ o.push('<path class="clx-bid ' + (j ? 'is-flats' : 'is-core') + '" d="M' + n1(X(0)) + ' ' + n1(Y(w.A)) + 'L' + n1(X(w.A / w.a)) + ' ' + n1(Y(0)) + '"/>'); });
      o.push('<path class="clx-dmark" d="M' + n1(X(g.d)) + ' ' + T0 + 'V' + B + '"/>' + TX(X(g.d), B + 16, g.d + ' km', 'clx-tick', 'middle', fs) + TX(L, B + 30, 'Distance from ' + (g.farm ? 'the market' : 'the center') + ' (km)', 'clx-tick', null, fs) + TX(L - 6, T0 + 4, '$' + fmtN(Amax), 'clx-tick', 'end', fs));
      label = 'Two bid-rent lines falling with distance, with ' + g.d + ' km marked.';
    } else if(g.kind === 'density'){
      var rows = g.rows, L2 = 64, R2 = W - 16, T2 = 24, B2 = H - 56, ymax = Math.max.apply(null, rows.map(function(r){ return Math.max(r.y1, r.y2); }));
      var X2 = function(d){ return L2 + (R2 - L2) * d / 16; }, Y2 = function(y){ return B2 - (B2 - T2) * y / ymax; };
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/><path class="clx-axis" d="M' + L2 + ' ' + T2 + 'V' + B2 + 'H' + R2 + '"/>');
      [['y1', 'is-y1'], ['y2', 'is-y2']].forEach(function(kk){ o.push('<path class="clx-dl ' + kk[1] + '" d="M' + rows.map(function(r){ return n1(X2(r.d)) + ' ' + n1(Y2(r[kk[0]])); }).join('L') + '"/>'); rows.forEach(function(r){ o.push('<circle class="clx-dp ' + kk[1] + '" cx="' + n1(X2(r.d)) + '" cy="' + n1(Y2(r[kk[0]])) + '" r="' + (kk[0] === 'y1' ? 3.5 : 0) + '"/>' + (kk[0] === 'y2' ? '<rect class="clx-dp ' + kk[1] + '" x="' + n1(X2(r.d) - 3.5) + '" y="' + n1(Y2(r.y2) - 3.5) + '" width="7" height="7"/>' : '')); }); });
      rows.forEach(function(r){ if(r.d % 4 === 0) o.push(TX(X2(r.d), B2 + 16, r.d + (r.d === 16 ? ' km' : ''), 'clx-tick', r.d === 16 ? 'end' : 'middle', fs)); });
      o.push(TX(L2 - 6, T2 + 4, fmtN(ymax), 'clx-tick', 'end', fs), TX(L2, H - 22, '\u25cf ' + g.years[0] + '   \u25a0 ' + g.years[1] + '   (people per km\u00b2)', 'clx-tick', null, fs));
      extra = '<div class="clx-qtable">' + T.dataTable(['km from the center'].concat(rows.map(function(r){ return String(r.d); })), [[String(g.years[0])].concat(rows.map(function(r){ return fmtN(r.y1); })), [String(g.years[1])].concat(rows.map(function(r){ return fmtN(r.y2); }))], 'Invented data for practice: people per km²') + '</div>';
      label = 'Density gradients of an invented city in ' + g.years.join(' and ') + ': people per square km against distance from the center.';
    } else if(g.kind === 'tracts'){
      H = W < 400 ? 360 : 380; var mp = { x: 10, y: 10, w: W < 400 ? W - 20 : 380, h: W < 400 ? 260 : 360 };
      var cx2 = mp.x + mp.w / 2, cy2 = mp.y + mp.h / 2, Rm = Math.min(mp.w, mp.h) / 2 - 4, r0 = Rm * 0.16, stp = (Rm - r0) / 4;
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/>');
      CL.TR.forEach(function(t){ var ci = CL.classOf(g.values[t.n - 1], g.classes), d;
        if(t.ring === 0) d = 'M' + (cx2 - r0) + ' ' + cy2 + 'A' + r0 + ' ' + r0 + ' 0 1 1 ' + (cx2 + r0) + ' ' + cy2 + 'A' + r0 + ' ' + r0 + ' 0 1 1 ' + (cx2 - r0) + ' ' + cy2 + 'Z';
        else { var a0 = t.sec * Math.PI / 4 - Math.PI / 2, a1 = a0 + Math.PI / 4, ri = r0 + stp * (t.ring - 1), ro = r0 + stp * t.ring, P = function(r, a){ return n1(cx2 + r * Math.cos(a)) + ' ' + n1(cy2 + r * Math.sin(a)); }; d = 'M' + P(ri, a0) + 'L' + P(ro, a0) + 'A' + ro + ' ' + ro + ' 0 0 1 ' + P(ro, a1) + 'L' + P(ri, a1) + 'A' + ri + ' ' + ri + ' 0 0 0 ' + P(ri, a0) + 'Z'; }
        o.push('<path class="clx-tract c' + ci + '" d="' + d + '"/>'); });
      var At = CL.TR[g.A - 1], ac = At.ring === 0 ? [cx2, cy2] : [cx2 + (r0 + stp * (At.ring - 0.5)) * Math.cos((At.sec + 0.5) * Math.PI / 4 - Math.PI / 2), cy2 + (r0 + stp * (At.ring - 0.5)) * Math.sin((At.sec + 0.5) * Math.PI / 4 - Math.PI / 2)];
      o.push('<circle class="clx-amark" cx="' + n1(ac[0]) + '" cy="' + n1(ac[1]) + '" r="10"/>' + TX(ac[0], ac[1] + 4.5, 'A', 'clx-aml', 'middle', 13));
      var lx = W < 400 ? 14 : mp.x + mp.w + 16, ly = W < 400 ? mp.y + mp.h + 22 : 40;
      o.push(TX(lx, ly - 8, CL.TVARS[g.variable].name + ' (invented)', 'clx-legt', null, fs));
      g.classes.forEach(function(c, i){ var x = W < 400 ? lx + (i % 2) * 170 : lx, y = W < 400 ? ly + Math.floor(i / 2) * 24 : ly + i * 26; o.push('<rect class="clx-sw c' + i + '" x="' + x + '" y="' + y + '" width="16" height="16" rx="3"/>' + TX(x + 22, y + 12.5, c.label, 'clx-legi', null, fs)); });
      label = 'Census tract map of an invented city shaded by ' + CL.TVARS[g.variable].name.toLowerCase() + ', with tract ' + g.A + ' marked A.';
    } else if(g.kind === 'central'){
      H = 220; var cx3 = W / 2, cy3 = H / 2, r3 = 80;
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/><circle class="clx-range' + (g.ok ? ' is-ok' : '') + '" cx="' + cx3 + '" cy="' + cy3 + '" r="' + r3 + '"/>');
      for(var j = 1; j < 40; j++){ var a = hal(j, 2) * Math.PI * 2, d2 = Math.sqrt(hal(j, 3)) * (r3 - 8); o.push(house(cx3 + d2 * Math.cos(a), cy3 + d2 * Math.sin(a), 4, 'clx-house')); }
      o.push('<circle class="clx-mkt" cx="' + cx3 + '" cy="' + cy3 + '" r="6"/><path class="clx-rad" d="M' + cx3 + ' ' + cy3 + 'H' + (cx3 + r3) + '"/>' + TX(cx3 + r3 / 2, cy3 - 8, g.range + ' km', 'clx-tick', 'middle', fs));
      label = 'A town with the store\u2019s range drawn as a circle ' + g.range + ' km out.';
    } else if(g.kind === 'ranksize'){
      var cs = g.cities, mx = cs[0], bw = (W - 80) / 4;
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/>');
      cs.forEach(function(c, j){ var h = (H - 70) * c / mx, x = 50 + j * bw; o.push('<rect class="clx-rbar" x="' + n1(x + 8) + '" y="' + n1(H - 40 - h) + '" width="' + n1(bw - 16) + '" height="' + n1(h) + '"/>' + TX(x + bw / 2, H - 22, 'Rank ' + (j + 1), 'clx-tick', 'middle', fs) + TX(x + bw / 2, H - 46 - h, M.fixed(c / 1e6, 1).replace(/\.0$/, '') + ' m', 'clx-tick', 'middle', fs)); });
      label = 'Bars of the four largest cities by population, in rank order.';
    } else if(g.kind === 'growth'){
      H = 150; var A1 = g.G / g.Dl, A2 = g.G / g.Dh, kk2 = Math.min(1, (W - 40) / 2 / (2 * Math.sqrt(A1 / Math.PI) * 6)), r1 = Math.sqrt(A1 / Math.PI) * 6 * kk2, r2 = Math.sqrt(A2 / Math.PI) * 6 * kk2;
      o.push('<rect class="clx-paper" width="' + W + '" height="' + H + '"/><circle class="clx-new is-sprawl" cx="' + n1(W * 0.3) + '" cy="70" r="' + n1(Math.min(r1, 60)) + '"/><circle class="clx-new is-smart" cx="' + n1(W * 0.75) + '" cy="70" r="' + n1(Math.min(r2, 60) * (r1 > 60 ? 60 / r1 : 1)) + '"/>' + TX(W * 0.3, H - 10, 'Plan 1', 'clx-tick', 'middle', fs) + TX(W * 0.75, H - 10, 'Plan 2', 'clx-tick', 'middle', fs));
      label = 'Two circles drawn to the same scale: the land of Plan 1 and the land of Plan 2.';
    } else { el.innerHTML = ''; return; }
    el.innerHTML = '<figure class="cd-fig clx-qfig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + o.join('') + '</svg>' + extra + '</figure>';
  }
})();
