/* Calculation studio trainer page (docs/apenv-spec.md section 6, the free flagship).
   OWNED BY THIS TOOL ONLY (builder T1). Mounts into #app with ApEnvTools.mount;
   the model is ApEnvMath.calculationStudio
   (environmental-science/assets/tools/math/calculation-studio.js), the content
   environmental-science/data/tools/calculation-studio.json (served filtered as
   assets/tool-data/calculation-studio.json). The frame is ApEnvTools.modes
   (Explore, then Test yourself) on the Tool Studio.

   Explore (tools v2, docs/tools-v2-apenv-calculation-studio-brief.md; kit assets/course/tool-kit2.js): the unit
   chain on a clipboard beside the real situation (a coal plant, a commuter car, a house's water, a school's lights);
   factor cards fly onto the chain and the units they cancel strike through in their pair's color, while the
   picture shows the quantity reached so far. See explore() below.

   Test yourself: ApEnvTools.drill over the model's generate(): every
   calculation type of spec section 7, each a typed setup (brackets, × 100,
   units that cancel), then the answer and its unit in two boxes, then a
   follow-up (the year, the reason, scientific notation). The stage figure is
   drawn from the problem's own numbers and never shows a key before its step
   is answered. */
(function(){
  'use strict';
  var EA = window.EconArt;   // the drawn people, buildings and landscape (assets/course/econ-art.js)
  var T = window.ApEnvTools, M = window.ApEnvMath, X = window.ApEnvTex;
  if(!T || !M || !M.calculationStudio) return;
  var S = M.calculationStudio, esc = T.esc, nf = S.nf;
  var NS = 'http://www.w3.org/2000/svg';
  function tex(t){ return X ? X.render(t) : esc(t); }
  function phone(){ return (window.innerWidth || 1280) <= 640; }

  T.mount('calculation-studio', function(app, data){
    var ex = null;
    T.modes(app, { slug: 'calculation-studio',
      explore: function(host){ ex = explore(host, data); },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: { explore: function(pane, s){ ex.studio(pane, s); } } });
  });

  /* ------------------------------------------------------------ explore (tools v2)
     docs/tools-v2-apenv-calculation-studio-brief.md; kit assets/course/tool-kit2.js. One screen: the real situation
     drawn (a coal plant, a commuter car, a house's water, a school's lights) beside a clipboard that holds the chain.
     Tap a factor card in the deck: it flies onto the chain, and every unit it cancels is struck through in the color
     of its pair as it lands; the picture shows the quantity the chain has reached so far (the coal on the train, the
     CO2 cloud, the gas cans, the tank). A card that cancels nothing lands tilted with its unit still standing (no red,
     no cross: Explore grades nothing); tap a placed card to turn it over, × to take it off. A quiet knob on the
     starting thing sets the start number; four scene buttons on the picture switch the situation. */
  var SCN_ICON = { plant: 'Power plant', car: 'Commute', home: 'Water', bulbs: 'Lighting' }, SCN_S = { plant: 'Plant', car: 'Car', home: 'Water', bulbs: 'Lights' };
  function explore(host, data){
    var K = window.LevlKit2, LS = null;
    var ids = ((data.explore && data.explore.chains) || Object.keys(S.CHAINS)).filter(function(id){ return S.CHAINS[id]; });
    var st = { id: ids[0], start: S.CHAINS[ids[0]].start.value, placed: [], mode: 'explore', take: false, last: null };
    try{ var q0 = new URLSearchParams(location.search).get('scene'); if(S.CHAINS[q0] && ids.indexOf(q0) > -1){ st.id = q0; st.start = S.CHAINS[q0].start.value; } }catch(e){}
    function scn(){ return S.CHAINS[st.id]; }
    var G = null, lastW = 0, lastH = 0, tour = null, flying = 0;
    var stage = document.createElement('div'); stage.className = 'csv';
    var head = K.head({ purpose: 'Set up a calculation by canceling units until only the one you want is left', how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'csv-scene'; window.LevlFx.live(sceneBox);
    sceneBox.innerHTML = '<svg class="csv-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><defs></defs><g class="csv-bg"></g><g class="csv-mid"></g><g class="csv-top"></g></svg>' +
      '<div class="csv-board" role="group" aria-label="The chain of factors"><p class="csv-ask"></p><div class="csv-chain" role="list"></div><p class="csv-deckh" id="csv-deckh">Factor cards: tap one to add it to the chain</p><div class="csv-deck" role="group" aria-labelledby="csv-deckh"></div></div>' +
      '<div class="csv-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.csv-bg'), gMid = svg.querySelector('.csv-mid'), gTop = svg.querySelector('.csv-top'), fade = sceneBox.querySelector('.csv-fade');
    var board = sceneBox.querySelector('.csv-board'), chainEl = sceneBox.querySelector('.csv-chain'), deckEl = sceneBox.querySelector('.csv-deck'), askEl = sceneBox.querySelector('.csv-ask');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'csv-lines';
    var acts = document.createElement('div'); acts.className = 'csv-acts';
    acts.innerHTML = '<button type="button" class="tk2-btn is-sm csv-undo">Undo</button><button type="button" class="tk2-btn is-sm csv-clear">Start over</button>';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(acts); lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    host.appendChild(stage);
    var ref = document.createElement('div'); ref.className = 'csv-ref';

    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function r1(v){ return Math.round(v * 10) / 10; }
    function T_(x, y, s0, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(s0) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, cls, fs, anchor){ var w = tw(t, fs, 900) + 16, h = fs + 11, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.sw - w - 4); return '<g class="csv-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>'; }
    function hash(i, s0){ var x = Math.sin(i * 127.1 + s0 * 311.7) * 43758.5453; return x - Math.floor(x); }
    /* A value as a student would say it: thousands commas, scale words from a million up, at most 4 figures. */
    function say(x){ var a = Math.abs(x); if(a >= 1e6){ var w = S.words(+x.toPrecision(3)); if(w.words) return w.words; } return nf(+x.toPrecision(a >= 1000 ? 6 : 4), a >= 100 ? 0 : a >= 10 ? 1 : 2); }
    function startTxt(v){ var x = v == null ? st.start : v, u = S.pretty(scn().start.unit); return nf(x, 0) + ' ' + (/^[a-z]+$/.test(u) && x !== 1 ? u + 's' : u); }
    function trayOf(id){ return scn().tray.filter(function(t){ return t.id === id; })[0]; }
    function faceOf(tr, flipped){ return flipped ? [tr.f[2], tr.f[3], tr.f[0], tr.f[1]] : tr.f; }

    /* the running value after each placed card, and the units left there (for the picture and the cause line) */
    function runs(){
      var out = [], sc = scn();
      for(var k = 0; k <= st.placed.length; k++){ var s0 = S.chainState(sc, st.start, st.placed.slice(0, k)); out.push({ value: s0.value, left: s0.left, text: s0.leftText, done: s0.done }); }
      return out;
    }
    function availH(phone){
      var sc = sceneBox.getBoundingClientRect(), lh = phone ? 100 : 84;
      if(phone) return 250;
      return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 420, 700);
    }
    function geo(W){
      var g = { W: W, phone: W <= 640 };
      g.f = g.phone ? { lab: 12, num: 13, small: 11.5, pill: 12.5 } : { lab: 13.5, num: 15, small: 12.5, pill: 14 };
      if(g.phone){ g.sw = W; g.sh = availH(true); g.bx = 0; g.by = g.sh; g.bw = W; }
      else { g.sw = Math.round(W * 0.54); g.sh = availH(false); g.bx = g.sw; g.by = 0; g.bw = W - g.sw; }
      g.H = g.sh;
      // the scene buttons: a strip of four on the picture's top
      // a desktop button holds its whole name beside the tap's badge (26 px at its right): "Power plant" was clipped at 118
      var need = Math.ceil(Math.max.apply(null, ids.map(function(id){ return tw(SCN_ICON[id], g.f.small, 800); })) + 48);
      var n = ids.length, bw = g.phone ? Math.floor((g.sw - 16 - (n - 1) * 6) / n) : Math.min(Math.max(118, need), Math.floor((g.sw - 24 - (n - 1) * 8) / n)), bh = g.phone ? 34 : 40;
      g.btn = ids.map(function(id, i){ return { id: id, x: (g.phone ? 8 : 12) + i * (bw + (g.phone ? 6 : 8)), y: 8, w: bw, h: bh }; });
      g.top = 8 + bh + 8;
      return g;
    }

    /* ---------------------------------------------------- controls on the picture */
    /* The knob steps through the scene's start values by index (0 to n). The kit reads its range from these options
       on every paint, drag and key press, so knobRange() sets knobO.max to the scene's n as well as the input's max
       (review M6: the input alone left the kit's own max at 1, so a drag reached two values and the keys none). */
    var knobO = { label: 'The start number: drag it', min: 0, max: 1, step: 1, value: 0, quiet: true, track: [0, 0, 1, 0],
      valuetext: function(){ return startTxt(); }, tag: function(){ return ''; },
      onInput: function(v){ hideCue(true); tourDid('start'); var sc = scn(); st.start = clamp(sc.start.min + Math.round(v) * sc.start.step, sc.start.min, sc.start.max); st.take = false; paint(); } };
    var startKnob = K.drag(layer, knobO);
    var scnTaps = ids.map(function(id){ return K.tap(layer, { label: S.CHAINS[id].title + ': switch to this situation', box: [0, 0, 10, 10], pressed: id === st.id, chip: false,
      onClick: function(){ hideCue(true); tourDid('scene'); setScene(id); } }); });
    function knobRange(){ var sc = scn(); var n = Math.round((sc.start.max - sc.start.min) / sc.start.step); knobO.max = n; startKnob.input.max = String(n); startKnob.input.setAttribute('aria-valuemax', String(n)); startKnob.value(Math.round((st.start - sc.start.min) / sc.start.step)); }
    var cue = K.cue(layer, { key: 'apenv-cs-card', text: 'Tap a card', side: 'up', at: function(){ var b = deckEl.querySelector('.csv-card'); if(!b || !G) return [0, 0]; var r = b.getBoundingClientRect(), o = sceneBox.getBoundingClientRect(), k = layer.scale() || 1; return [(r.left - o.left + r.width / 2) / k, (r.top - o.top) / k]; } });
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    function setScene(id){
      if(id === st.id) return;
      st.id = id; st.start = scn().start.value; st.placed = []; st.take = false; st.last = null;
      scnTaps.forEach(function(t, i){ t.pressed(ids[i] === id); });
      try{ var u = new URL(location.href); u.searchParams.set('scene', id); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      knobRange(); xfade(); layoutNow(true);
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }

    /* ---------------------------------------------------- the board (HTML on the clipboard) */
    function frac(top, bot){ return '<span class="csv-frac"><span class="csv-num">' + top + '</span><span class="csv-bar"></span><span class="csv-den">' + (bot || '<span class="csv-one">1</span>') + '</span></span>'; }
    function uSpan(cells){ return cells.map(function(c){ return '<span class="csv-u' + (c.pair ? ' is-x p' + ((c.pair - 1) % 5 + 1) : '') + '">' + esc(S.pretty(c.u)) + '</span>'; }).join(' '); }
    function numS(v){ return '<span class="csv-n">' + esc(nf(v, 4)) + '</span>'; }
    function drawBoard(fly){
      var sc = scn(), s0 = S.chainState(sc, st.start, st.placed), rows = s0.rows;
      askEl.innerHTML = '<b>' + esc(sc.title) + '.</b> ' + esc(sc.ask) + ' <span class="csv-goal">Goal: ' + esc(s0.targetText) + '</span>';
      var parts = [];
      parts.push('<span class="csv-link csv-start" role="listitem" aria-label="Start: ' + esc(startTxt()) + '">' + frac(numS(st.start) + ' ' + uSpan(rows[0].top), rows[0].bot.length ? uSpan(rows[0].bot) : '') + '</span>');
      rows.slice(1).forEach(function(r, k){
        var tr = trayOf(r.id), f = faceOf(tr, r.flipped), wrong = s0.wrongWay.indexOf(r.id) > -1, dec = r.decoy;
        parts.push('<span class="csv-times" aria-hidden="true">×</span>');
        parts.push('<span class="csv-link csv-placed' + (wrong ? ' is-tilt' : '') + (dec ? ' is-extra' : '') + (fly && k === rows.length - 2 ? ' is-landing' : '') + '" role="listitem" data-k="' + k + '"><button type="button" class="csv-pl" data-k="' + k + '" aria-label="Turn this card over (Delete removes it): ' + esc(nf(f[0], 4) + ' ' + S.pretty(f[1]) + ' per ' + nf(f[2], 4) + ' ' + S.pretty(f[3])) + (wrong ? '; its units do not cancel this way up' : dec ? '; true, but not needed' : '') + '">' +
          frac(numS(f[0]) + ' ' + uSpan(r.top), numS(f[2]) + ' ' + uSpan(r.bot)) + '</button><button type="button" class="csv-rm" data-k="' + k + '" aria-label="Take this card off the chain">×</button></span>');
      });
      parts.push('<span class="csv-eq" aria-hidden="true">=</span>');
      parts.push('<span class="csv-link csv-res' + (s0.done ? ' is-done' : '') + '" role="listitem" aria-label="So far: ' + esc(say(s0.value) + ' ' + s0.leftText) + '"><span class="csv-res-v">' + esc(say(s0.value)) + '</span> <span class="csv-res-u">' + esc(s0.leftText === '1' ? '' : s0.leftText) + '</span></span>');
      chainEl.innerHTML = parts.join('');
      deckEl.innerHTML = sc.tray.map(function(t){
        var used = st.placed.some(function(p){ return p.id === t.id; }), f = faceOf(t, t.flip);
        return '<button type="button" class="csv-card" data-id="' + t.id + '"' + (used ? ' hidden' : '') + ' aria-label="Add the card ' + esc(nf(f[0], 4) + ' ' + S.pretty(f[1]) + ' per ' + nf(f[2], 4) + ' ' + S.pretty(f[3])) + '">' + frac(numS(f[0]) + ' ' + esc(S.pretty(f[1])), numS(f[2]) + ' ' + esc(S.pretty(f[3]))) + '</button>';
      }).join('');
      if(!deckEl.querySelector('.csv-card:not([hidden])')) deckEl.insertAdjacentHTML('beforeend', '<p class="csv-empty">Every card is on the chain.</p>');
      acts.querySelector('.csv-undo').disabled = !st.placed.length; acts.querySelector('.csv-clear').disabled = !st.placed.length;
      return s0;
    }
    function fly(fromRect, id){
      if(K.reduced() || !fromRect){ return; }
      var land = chainEl.querySelector('.csv-placed.is-landing'); if(!land) return;
      var to = land.getBoundingClientRect(), box = sceneBox.getBoundingClientRect();
      var ghost = document.createElement('div'); ghost.className = 'csv-ghost'; ghost.innerHTML = deckEl.querySelector('.csv-card[data-id="' + id + '"]') ? deckEl.querySelector('.csv-card[data-id="' + id + '"]').innerHTML : land.querySelector('.csv-pl').innerHTML;
      ghost.style.left = (fromRect.left - box.left) + 'px'; ghost.style.top = (fromRect.top - box.top) + 'px'; ghost.style.width = fromRect.width + 'px'; ghost.style.height = fromRect.height + 'px';
      sceneBox.appendChild(ghost); land.style.visibility = 'hidden'; flying++;
      requestAnimationFrame(function(){ ghost.style.transform = 'translate(' + (to.left - fromRect.left) + 'px,' + (to.top - fromRect.top) + 'px)'; ghost.style.width = to.width + 'px'; ghost.style.height = to.height + 'px'; });
      setTimeout(function(){ if(ghost.parentNode) ghost.parentNode.removeChild(ghost); land.style.visibility = ''; land.classList.add('is-landed'); flying = Math.max(0, flying - 1); }, 330);
    }

    /* ---------------------------------------------------- the picture */
    var FX = window.LevlFx.art;
    /* a cloud of gas, its middle at (x, y) and r its size: puffs that keep swelling inside it */
    function puffs(x, y, r){ var o = '<g class="csv-gas">'; [[0, 0, 0.62], [-0.5, 0.12, 0.44], [0.5, 0.1, 0.46], [-0.22, -0.4, 0.46], [0.3, -0.38, 0.42], [0, 0.42, 0.4], [0.62, -0.24, 0.26], [-0.64, -0.2, 0.26]].forEach(function(p, i){ o += '<g transform="translate(' + r1(x + p[0] * r) + ' ' + r1(y + p[1] * r) + ')"><circle class="fx-breathe" style="--fx-d:' + (3 + i % 3) + 's;--fx-l:-' + i * 0.7 + 's" r="' + r1(p[2] * r) + '"/></g>'; }); return o + '</g>'; }
    function rising(x, y, r, dy, dx, cls){ var o = ''; for(var i = 0; i < 5; i++) o += '<circle class="fx-rise ' + cls + '" style="--fx-d:4.5s;--fx-l:-' + (i * 0.9).toFixed(1) + 's;--fx-x:' + r1(-dy) + 'px;--fx-o:.7" cx="' + r1(x + dx * i) + '" cy="' + r1(y) + '" r="' + r1(r * (0.8 + (i % 3) * 0.25)) + '"/>'; return o; }
    function drawScene(R){
      var g = G, f = g.f, W = g.sw, H = g.sh, sc = scn(), out = [], id = sc.scene, gy = H - (g.phone ? 34 : 54);
      out.push('<rect class="csv-sky" x="0" y="0" width="' + W + '" height="' + gy + '"/><rect class="csv-ground" x="0" y="' + gy + '" width="' + W + '" height="' + (H - gy) + '"/>');
      if(!g.phone) out.push('<rect class="csv-wall" x="' + g.bx + '" y="0" width="' + g.bw + '" height="' + g.H + '"/><rect class="csv-clipb" x="' + (g.bx + 10) + '" y="10" width="' + (g.bw - 20) + '" height="' + (g.H - 20) + '" rx="14"/><rect class="csv-paper" x="' + (g.bx + 18) + '" y="22" width="' + (g.bw - 36) + '" height="' + (g.H - 40) + '" rx="6"/><rect class="csv-clip" x="' + r1(g.bx + g.bw / 2 - 40) + '" y="4" width="80" height="22" rx="6"/>');
      else if(g.H - g.sh > 14) out.push('<rect class="csv-wall" x="0" y="' + g.sh + '" width="' + g.W + '" height="' + (g.H - g.sh) + '"/><rect class="csv-paper" x="6" y="' + (g.sh + 6) + '" width="' + (g.W - 12) + '" height="' + (g.H - g.sh - 12) + '" rx="10"/>');
      // the scene buttons
      g.btn.forEach(function(b){ var on = b.id === st.id; out.push('<g class="csv-sb' + (on ? ' is-on' : '') + '"><rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="9"/>' + T_(b.x + (b.w - 34) / 2 + 2, b.y + b.h / 2 + 4.5, g.phone ? SCN_S[b.id] : SCN_ICON[b.id], 'csv-sbn' + (on ? ' is-on' : ''), 'middle', f.small) + '</g>'); });
      var a = g.top, mid = (a + gy) / 2, s = clamp(Math.min(W / 440, (gy - a) / 190), 0.8, 2.2);
      g.gy = gy; g.s = s;
      if(id !== 'bulbs'){ var hb = EA.hills(0, W, gy, (gy - a) * 0.34); out.splice(1, 0, '<g class="csv-land">' + (g.phone ? '' : FX.cloud(W * 0.52, a + 44, 84, { i: 1 }) + FX.cloud(W * 0.8, a + 92, 60, { i: 3 })) + hb + '</g>'); }
      var mlab = { plant: 'Electric meter', car: 'Miles a year', home: 'Water meter' }[id] || '', mw = Math.max(68 * s, tw(mlab, f.small, 800) + 18, tw(startTxt(sc.start.max), f.small, 900) + 18);
      if(id === 'plant'){
        var px = W * 0.7, bw = 120 * s, bh = 70 * s;
        var stx = px + bw * 0.28, stT = gy - bh - 90 * s;
        // the cooling tower, the boiler house and its stack
        out.push('<path class="ea-stone" d="M' + r1(px - bw * 0.98) + ' ' + r1(gy) + 'q' + r1(12 * s) + ' ' + r1(-46 * s) + ' ' + r1(5 * s) + ' ' + r1(-84 * s) + 'h' + r1(38 * s) + 'q' + r1(-7 * s) + ' ' + r1(38 * s) + ' ' + r1(5 * s) + ' ' + r1(84 * s) + 'z"/><ellipse class="ea-colsh" cx="' + r1(px - bw * 0.98 + 24 * s) + '" cy="' + r1(gy - 84 * s) + '" rx="' + r1(19 * s) + '" ry="' + r1(3 * s) + '"/>');
        out.push('<path class="ea-chim" d="M' + r1(stx - 1 * s) + ' ' + r1(gy - bh + 4) + 'L' + r1(stx + 2 * s) + ' ' + r1(stT) + 'h' + r1(12 * s) + 'L' + r1(stx + 17 * s) + ' ' + r1(gy - bh + 4) + 'z"/><rect class="ea-chimb" x="' + r1(stx + 1.4 * s) + '" y="' + r1(stT + 8 * s) + '" width="' + r1(13.4 * s) + '" height="' + r1(6 * s) + '"/><rect class="ea-chimb" x="' + r1(stx + 1 * s) + '" y="' + r1(stT + 21 * s) + '" width="' + r1(14.2 * s) + '" height="' + r1(6 * s) + '"/>');
        out.push(rising(px - bw * 0.98 + 20 * s, gy - 90 * s, 10 * s, 46 * s, 3 * s, 'csv-steam'), rising(stx + 8 * s, stT - 4 * s, 6 * s, 40 * s, 3 * s, 'csv-smoke'));
        out.push(EA.factory(px - bw / 2, gy, bw, bh + 12 * s, { cols: 5, rows: 2, lit: 10, part: 0.84 }));
        // the meter on the fence (the start)
        g.meter = [W * 0.2, a + (gy - a) * 0.3]; out.push('<rect class="csv-meterb" x="' + r1(g.meter[0] - mw / 2) + '" y="' + r1(g.meter[1] - 22 * s) + '" width="' + r1(mw) + '" height="' + r1(36 * s) + '" rx="6"/>');
        out.push('<line class="csv-rail" x1="0" x2="' + r1(px - bw / 2 - 8) + '" y1="' + r1(gy - 4) + '" y2="' + r1(gy - 4) + '"/>');
        g.stackTop = [px + bw * 0.28 + 8 * s, gy - bh - 90 * s]; g.train = [W * 0.04, gy - 4, Math.min(W * 0.46, px - bw / 2 - 16)];
      } else if(id === 'car'){
        out.push('<rect class="csv-road" x="0" y="' + r1(gy - 6) + '" width="' + W + '" height="' + r1(H - gy + 6) + '"/><line class="csv-lane" x1="0" x2="' + W + '" y1="' + r1(gy + (H - gy) / 2) + '" y2="' + r1(gy + (H - gy) / 2) + '"/>');
        var cx = W * 0.5, cw = Math.min(150 * s, W * 0.36);
        out.push('<g class="csv-car">' + EA.house(W * 0.06, gy - 6, 54 * s, 32 * s, { k: 1 }) + FX.tree(W * 0.06 + 74 * s, gy - 6, 66 * s, 'oak', 1, 1) + EA.car(cx - cw / 2, gy - 8 * s, cw, 1) + '</g>');
        g.meter = [W - mw / 2 - 10, a + (gy - a) * 0.3]; out.push('<rect class="csv-meterb" x="' + r1(g.meter[0] - mw / 2) + '" y="' + r1(g.meter[1] - 22 * s) + '" width="' + r1(mw) + '" height="' + r1(36 * s) + '" rx="6"/>');
        g.pipe = [cx - cw / 2 - 4, gy - 16 * s]; g.cans = [cx + cw / 2 + 10, gy - 8];
      } else if(id === 'home'){
        var hx = W * 0.36, hw = 130 * s, hh = 80 * s;
        out.push(FX.tree(hx - hw * 0.86, gy, 100 * s, 'oak', 1, 2) + EA.house(hx - hw / 2, gy, hw, hh, { k: 0, roof: 48 * s }));
        for(var k2 = 0; k2 < 5; k2++) out.push('<path class="csv-plantg" d="M' + r1(hx + hw / 2 + 14 + k2 * 12 * s) + ' ' + gy + ' q-4 ' + r1(-16 * s) + ' 2 ' + r1(-24 * s) + '"/>');
        g.meter = [Math.max(mw / 2 + 6, hx - hw / 2 - 40 * s), gy - 70 * s]; out.push('<rect class="csv-meterb" x="' + r1(g.meter[0] - mw / 2) + '" y="' + r1(g.meter[1] - 18 * s) + '" width="' + r1(mw) + '" height="' + r1(30 * s) + '" rx="6"/>');
        g.tank = [W * 0.82, gy];
      } else {
        // a classroom ceiling with its bulbs
        out.splice(1, 0, '<rect class="csv-room" x="0" y="0" width="' + W + '" height="' + r1(gy) + '"/><rect class="csv-floor" x="0" y="' + r1(gy) + '" width="' + W + '" height="' + r1(H - gy) + '"/><rect class="csv-ceil" x="0" y="0" width="' + W + '" height="' + r1(a + 18 * s) + '"/>');
        // the kWh meter is as wide as its longest reading (the year's kWh at the most bulbs)
        var kmax = S.chainState(sc, sc.start.max, S.keyOrder(sc)).value, kbw = Math.max(76 * s, tw('kWh meter', f.small, 900) + 18, tw(say(kmax) + ' kWh/yr', f.small, 900) + 18);
        g.bulbArea = [16, a + 18 * s, W - 16]; g.meter = [Math.min(W * 0.82, W - kbw / 2 - 8), gy - 40 * s];
        out.push('<rect class="csv-meterb" x="' + r1(g.meter[0] - kbw / 2) + '" y="' + r1(g.meter[1] - 22 * s) + '" width="' + r1(kbw) + '" height="' + r1(36 * s) + '" rx="6"/>');
      }
      // the start knob: a drawn track under the meter (the bulbs: under the ceiling), its two ends labelled with the
      // scene's least and greatest start, kept wholly on the picture at every width (review M6 and should fix 9)
      if(mlab) out.push(T_(g.meter[0], g.meter[1] - (id === 'home' ? 18 : 22) * s - 6, mlab, 'csv-metert', 'middle', f.small));
      var unitW = id === 'bulbs' ? ' bulbs' : '', lo = say(sc.start.min) + unitW, hi = say(sc.start.max) + unitW;
      var kl = clamp(W * 0.34, 110, 230), kpad = Math.max(tw(lo, f.small, 800), tw(hi, f.small, 800)) / 2 + 8;
      var ky = id === 'bulbs' ? gy - 52 : g.meter[1] + (id === 'home' ? 12 : 14) * s + 16, kcx = id === 'bulbs' ? W * 0.3 : g.meter[0];
      var kx0 = clamp(kcx - kl / 2, kpad, W - kpad - kl);
      g.ktrack = [kx0, ky, kx0 + kl, ky];
      out.push('<line class="csv-ktrack" x1="' + r1(kx0) + '" x2="' + r1(kx0 + kl) + '" y1="' + r1(ky) + '" y2="' + r1(ky) + '"/><line class="csv-ktick" x1="' + r1(kx0) + '" x2="' + r1(kx0) + '" y1="' + r1(ky - 5) + '" y2="' + r1(ky + 5) + '"/><line class="csv-ktick" x1="' + r1(kx0 + kl) + '" x2="' + r1(kx0 + kl) + '" y1="' + r1(ky - 5) + '" y2="' + r1(ky + 5) + '"/>');
      out.push(T_(kx0, ky + 13 + f.small * 0.7, lo, 'csv-kend', 'middle', f.small) + T_(kx0 + kl, ky + 13 + f.small * 0.7, hi, 'csv-kend', 'middle', f.small));
      // the car's sign post starts under the knob's labels, so it never crosses them
      if(id === 'car') out.push('<line class="csv-post" x1="' + r1(g.meter[0]) + '" x2="' + r1(g.meter[0]) + '" y1="' + r1(ky + 17 + f.small) + '" y2="' + r1(gy - 6) + '"/>');
      gBg.innerHTML = out.join('');
      startKnob.place(g.ktrack);
      g.btn.forEach(function(b, i){ scnTaps[i].place([b.x, b.y, b.w, b.h]); });
    }
    /* what the chain has reached, drawn (the start, and every quantity a card has turned it into) */
    function paintScene(R){
      var g = G, f = g.f, sc = scn(), id = sc.scene, s = g.s, out = [], seen = {};
      R.forEach(function(r, k){ seen[r.text] = r.value; });
      // the meter shows its reading: the start number the knob sets (its name sits above the box)
      if(id !== 'bulbs') out.push(T_(g.meter[0], g.meter[1] + (id === 'home' ? 0 : 2) * s, startTxt(), 'csv-metern', 'middle', f.small));
      var pills = [];
      if(id === 'plant'){
        var coal = seen['ton coal'], co2 = seen['ton CO₂'];
        if(coal != null){ var n = Math.min(4, Math.max(1, Math.ceil(coal / 1500))), carW = (g.train[2] - g.train[0]) / 4; for(var c = 0; c < n; c++){ var x = g.train[0] + c * carW, hh = 6 + 22 * s * Math.min(1, coal / 1500 - c); out.push('<rect class="csv-hopper" x="' + r1(x + 4) + '" y="' + r1(g.train[1] - 22 * s) + '" width="' + r1(carW - 8) + '" height="' + r1(18 * s) + '" rx="2"/><path class="csv-coal" d="M' + r1(x + 6) + ' ' + r1(g.train[1] - 22 * s) + ' Q' + r1(x + carW / 2) + ' ' + r1(g.train[1] - 22 * s - hh) + ' ' + r1(x + carW - 6) + ' ' + r1(g.train[1] - 22 * s) + ' Z"/>'); }
          pills.push([g.train[0] + 4, g.gy + (g.sh - g.gy) / 2, say(coal) + ' tons of coal', 'is-coal', 'start']); }
        if(co2 != null){ var rr = 14 + 48 * s * Math.sqrt(co2 / 11400), ccy = Math.max(g.stackTop[1] - rr * 0.8, g.top + 6 + rr); out.push(puffs(g.stackTop[0] + rr * 0.6, ccy, rr)); pills.push([g.sw - 8, g.top + f.pill + 6, say(co2) + ' tons CO₂', 'is-co2', 'end']); }
      } else if(id === 'car'){
        var gal = seen['gal/yr'], kg = seen['kg CO₂/yr'];
        if(gal != null){ var nc = Math.max(1, Math.round(gal / 100)), cols = 4; for(var j = 0; j < nc; j++){ var cx = g.cans[0] + (j % cols) * 14 * s, cy = g.cans[1] - (Math.floor(j / cols) + 1) * 16 * s; out.push('<rect class="csv-can" x="' + r1(cx) + '" y="' + r1(cy) + '" width="' + r1(11 * s) + '" height="' + r1(14 * s) + '" rx="2"/>'); }
          pills.push([g.cans[0] - 6, g.gy + (g.sh - g.gy) / 2, say(gal) + ' gal/yr (1 can = 100 gal)', 'is-gal', 'middle']); }
        if(kg != null){ var r2 = 12 + 40 * s * Math.sqrt(kg / 7200); out.push(puffs(g.pipe[0] - r2 * 0.7, g.pipe[1] - r2 * 0.9, r2)); pills.push([8, g.top + f.pill + 6, say(kg) + ' kg CO₂/yr', 'is-co2', 'start']); }
      } else if(id === 'home'){
        var lday = seen['L/day'], lyr = seen['L/yr'];
        if(lday != null) pills.push([g.meter[0], g.gy + (g.sh - g.gy) / 2, say(lday) + ' L/day', 'is-water', 'middle']);
        if(lyr != null){ var th = (g.gy - g.top - 40) * Math.min(1, lyr / 830000), tw2 = 60 * s; out.push('<rect class="csv-tank" x="' + r1(g.tank[0] - tw2 / 2) + '" y="' + r1(g.top + 30) + '" width="' + r1(tw2) + '" height="' + r1(g.gy - g.top - 30) + '" rx="6"/><rect class="csv-tankw" x="' + r1(g.tank[0] - tw2 / 2 + 3) + '" y="' + r1(g.gy - th) + '" width="' + r1(tw2 - 6) + '" height="' + r1(th) + '" rx="4"/>'); pills.push([g.tank[0], g.top + 18, say(lyr) + ' L/yr', 'is-water', 'end']); }
      } else {
        var nb = st.start, cols2 = Math.ceil(Math.sqrt(nb * 3)), rows2 = Math.ceil(nb / cols2), ax = g.bulbArea, sp = (ax[2] - ax[0]) / cols2, lit = seen['W'] != null || st.placed.length && R.slice(1).some(function(r){ return /W/.test(r.text); });
        for(var b = 0; b < nb; b++){ var bx = ax[0] + sp * (b % cols2 + 0.5), by = ax[1] + 10 + Math.floor(b / cols2) * 22 * s; out.push('<line class="csv-cord" x1="' + r1(bx) + '" x2="' + r1(bx) + '" y1="' + r1(by - 10) + '" y2="' + r1(by - 3) + '"/><circle class="csv-bulb' + (lit ? ' is-lit' : '') + '" cx="' + r1(bx) + '" cy="' + r1(by + 2) + '" r="' + r1(5 * s) + '"/>'); }
        var kwh = seen['kWh/yr'];
        out.push(T_(g.meter[0], g.meter[1] + 2 * s, kwh != null ? say(kwh) + ' kWh/yr' : 'kWh meter', 'csv-metern', 'middle', f.small));
      }
      pills.forEach(function(p){ out.push(pill(p[0], p[1], p[2], p[3], f.pill, p[4])); });
      gMid.innerHTML = out.join('');
    }

    /* ---------------------------------------------------- paint and layout */
    function paint(flyFrom, flyId){
      if(!G) return;
      var s0 = drawBoard(!!flyFrom), R = runs();
      // a phone's board has its natural height: the picture grows to hold it
      if(G.phone){ var bh = board.offsetHeight + 16; if(Math.abs(G.H - (G.sh + bh)) > 1){ G.H = G.sh + bh; sceneBox.style.height = G.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H); drawScene(R); } }
      paintScene(R);
      if(flyFrom) fly(flyFrom, flyId);
      words(s0, R);
      if(cue.active()) cue.place();
    }
    function words(s0, R){
      var sc = scn(), last = st.placed.length ? st.placed[st.placed.length - 1] : null, parts = [];
      parts.push({ t: startTxt(), role: 'start' });
      R.slice(1).forEach(function(r, k){ parts.push({ t: say(r.value) + ' ' + (r.text === '1' ? '' : r.text), role: k === R.length - 2 ? (r.done ? 'done' : 'now') : 'step' }); });
      // a phone keeps the start and the latest value when a note follows (two rows at most)
      var note = st.placed.length && ((last && s0.wrongWay.indexOf(last.id) > -1) || (s0.decoys.length && last && s0.decoys.indexOf(last.id) > -1));
      if(G.phone && parts.length > (note ? 2 : 3)) parts = [parts[0], parts[parts.length - 1]];
      if(st.take && s0.done) cause.take('Only ' + s0.targetText + ' is left: the setup is done. On the exam, write each factor with its units, then the answer with its unit.');
      else if(!st.placed.length) cause.set([{ t: startTxt(), role: 'start' }, { t: 'tap the card that cancels ' + S.pretty(S.tokens(sc.start.unit, 1)[0].u), role: 'q' }]);
      else if(last && s0.wrongWay.indexOf(last.id) > -1) cause.set(parts.concat([{ t: 'that card did not cancel: tap it to turn it over', role: 'q' }]));
      else if(s0.decoys.length && last && s0.decoys.indexOf(last.id) > -1) cause.set(parts.concat([{ t: 'true, but not needed: take it off with ×', role: 'q' }]));
      else cause.set(parts);
      live.textContent = cause.text();
      G.drawn = { value: s0.value, left: s0.leftText, done: s0.done };
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0;
      G = geo(W);
      board.classList.toggle('is-phone', G.phone);
      board.style.left = G.phone ? '8px' : (G.bx + 26) + 'px'; board.style.top = G.phone ? (G.sh + 10) + 'px' : '34px'; board.style.width = G.phone ? (W - 16) + 'px' : (G.bw - 52) + 'px';
      board.style.maxHeight = G.phone ? '' : (G.H - 56) + 'px';
      sceneBox.style.height = G.H + 'px';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawScene(runs());
      paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- the board's buttons */
    function onClick(e){
      var b = e.target.closest('button'); if(!b || b.disabled || !board.contains(b) && !acts.contains(b)) return;
      hideCue(true); st.take = false;
      if(b.classList.contains('csv-card')){ var id = b.getAttribute('data-id'), tr = trayOf(id), from = b.getBoundingClientRect(); st.placed.push({ id: id, flipped: !!tr.flip }); st.last = id; tourDid('card'); paint(from, id); afterChange(); focusAfter(); return; }
      if(b.classList.contains('csv-pl')){ var k = +b.getAttribute('data-k'); st.placed[k].flipped = !st.placed[k].flipped; tourDid('flip'); paint(); var again = chainEl.querySelector('.csv-pl[data-k="' + k + '"]'); if(again){ again.parentNode.classList.add('is-turning'); again.focus(); } afterChange(); return; }
      if(b.classList.contains('csv-rm')){ st.placed.splice(+b.getAttribute('data-k'), 1); paint(); afterChange(); focusAfter(); return; }
      if(b.classList.contains('csv-undo')){ st.placed.pop(); paint(); afterChange(); return; }
      if(b.classList.contains('csv-clear')){ st.placed = []; paint(); afterChange(); return; }
    }
    function afterChange(){ var s0 = S.chainState(scn(), st.start, st.placed); if(s0.done && !s0.decoys.length){ st.take = true; words(s0, runs()); T.event && T.event('apenv-tool-run', { tool: 'calculation-studio', chain: st.id }); } }
    function onKey(e){ var b = e.target.closest && e.target.closest('.csv-pl'); if(b && (e.key === 'Delete' || e.key === 'Backspace')){ e.preventDefault(); st.placed.splice(+b.getAttribute('data-k'), 1); paint(); focusAfter(true); } }
    function focusAfter(force){ var t = deckEl.querySelector('.csv-card:not([hidden])'); if(t && (force || !document.activeElement || document.activeElement === document.body || document.activeElement.hidden)) t.focus(); }
    board.addEventListener('click', onClick); acts.addEventListener('click', onClick); board.addEventListener('keydown', onKey);

    /* ---------------------------------------------------- Show me how */
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      tour = K.tour({ key: 'apenv-cs', label: 'Show me how', steps: [
        { id: 'card', text: 'Tap a factor card. It joins the chain, and each unit it cancels is struck through in its pair’s color.', target: function(){ return deckEl.querySelector('.csv-card:not([hidden])') || deckEl; } },
        { id: 'flip', text: 'A card the wrong way up cancels nothing and stays tilted: tap it on the chain to turn it over.', target: function(){ return chainEl.querySelector('.csv-pl') || chainEl; } },
        { id: 'start', text: 'This quiet knob changes the start number; the picture and the chain follow.', target: function(){ return startKnob.el.querySelector('.tk2-knob') || startKnob.el; } },
        { id: 'scene', text: 'These buttons switch the situation: a car, a house’s water, a school’s lights.', target: function(){ return scnTaps[1].el; } }] });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var rows = []; ids.forEach(function(id){ S.CHAINS[id].tray.forEach(function(t){ rows.push([esc(S.CHAINS[id].label), esc(nf(t.f[0], 4) + ' ' + S.pretty(t.f[1]) + ' per ' + nf(t.f[2], 4) + ' ' + S.pretty(t.f[3])), esc(t.note)]); }); });
      var key = S.keyOrder(scn()), ex = S.chainState(scn(), scn().start.value, key);
      ref.innerHTML = '<p class="csv-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-title-l">Dimensional analysis</h3>' +
        '<p>A conversion factor is a fraction worth 1: 10,777 BTU per 1 kWh is the same thing said two ways. Multiplying by it changes the units, not the amount. Put the unit you want to get rid of on the <b>bottom</b>, so it cancels the same unit on top; when only the goal unit is left, the number is the answer. Each canceled pair is struck through in its own color.</p>' +
        '<p><b>On the exam</b> the setup earns a point of its own: write every factor with its units and brackets, then the answer with its unit. For this situation:</p><p class="csv-mono">' + esc(nf(scn().start.value, 0) + ' ' + S.pretty(scn().start.unit) + key.map(function(k){ var f = faceOf(trayOf(k.id), k.flipped); return ' × (' + nf(f[0], 4) + ' ' + S.pretty(f[1]) + ' / ' + nf(f[2], 4) + ' ' + S.pretty(f[3]) + ')'; }).join('') + ' = ' + nf(ex.value, ex.value >= 100 ? 0 : 3) + ' ' + ex.targetText) + '</p>' +
        '<p><b>Without a calculator.</b> Multiply the tops, multiply the bottoms, then divide once. Powers of ten move the decimal point: × 1,000 is three places right. Big numbers in words: 53.9 billion = 5.39 × 10¹⁰ = 53,900,000,000.</p>' +
        T.dataTable(['Situation', 'Factor', 'Where it comes from'], rows, 'Every factor card and its source') +
        '<p>Sources: EIA Electric Power Annual 2024, table 8.1 (heat rate 10,777 BTU per kWh for coal); EIA (coal for power about 18.7 million BTU per short ton and about 97 kg of CO₂ per million BTU, so about 2.0 tons of CO₂ per ton of coal; together 2.31 lb, or 1.05 kg, of CO₂ per kWh, the U.S. fleet’s figure at the plant); EIA (8.9 kg of CO₂ per gallon of gasoline); 1 gallon = 3.785 L; 1 kW = 1,000 W.</p>';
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
      knobRange(); layoutNow(true); refHtml();
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      window.addEventListener('resize', function(){ setTimeout(function(){ layoutNow(); }, 60); });
      if(s.mode() === 'explore') cue.show();
      startTour(false);
      sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    }

    window.__csv = { G: function(){ return G; }, S: function(){ return st; }, busy: function(){ return flying > 0; }, runs: runs,
      set: function(o){ if(o.id && o.id !== st.id) setScene(o.id); if(o.start != null){ st.start = o.start; knobRange(); } if(o.placed) st.placed = o.placed.map(function(p){ return { id: p.id, flipped: !!p.flipped }; }); st.take = !!o.take; paint(); if(o.take) afterChange(); },
      key: function(){ return S.keyOrder(scn()); } };
    return {
      studio: studio,
      shown: function(m){
        st.mode = m;
        if(m === 'explore'){ setTimeout(function(){ layoutNow(true); }, 30); }
        else { stopTour(); hideCue(false); }
      }
    };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'calculation-studio', noun: 'calculation',
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      types: S.TYPES, typeLabel: 'Calculation type',
      title: function(p){ var t = S.TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Practice calculation'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); doneLine(host, s, right, api); },
      refit: function(api){ figure(api.fig, api.problem, api.st); },
      newLabel: 'New calculation'
    });
  }

  /* After the last step: say plainly that every answer is now right, and how
     many were right the first time (what is recorded), so a miss on a first
     try never reads as a wrong final answer. Runs after the shared drill's own
     summary (env-tools.js studioDrill done), which it replaces. */
  function doneLine(host, s, right, api){
    api.firsts = (api.firsts || 0) + (right ? 1 : 0);
    var steps = api.problem.steps, n = steps.length;
    if(s !== steps[n - 1]) return;
    var r = api.firsts, st = T.studioOf(host);
    api.firsts = 0;
    setTimeout(function(){
      var msg = r === n ? '<b>All ' + n + ' steps right the first time.</b> The worked solution is under Explanation.'
        : '<b>Done: every answer is now in.</b> First tries: ' + r + ' of ' + n + ' right (the misses go to your review queue). The worked solution is under Explanation.';
      if(st){ st.caption(msg, 'quiz'); st.pills([{ html: r + ' of ' + n + ' first try', tone: r === n ? 'good' : 'warn' }], 'left', 'quiz'); }
    }, 0);
  }

  /* -------------------------------------------------- drill figures */
  function box(){ var ph = phone(), W = ph ? 360 : 640; return { W: W, H: T.figSize(W, ph ? 320 : 340, { max: 0.72 })[1], ph: ph }; }
  function svgOpen(W, H, label){ return '<svg class="cs-fig-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '" preserveAspectRatio="xMidYMid meet">'; }
  function tx(x, y, s, cls, anchor){ return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(s) + '</text>'; }
  function r1(v){ return Math.round(v * 10) / 10; }
  function pill(x, y, s, cls, anchor){
    var w = Math.max(34, String(s).length * 8.2 + 18), x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2;
    return '<g class="cs-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - 15) + '" width="' + r1(w) + '" height="24" rx="12"/>' + tx(x0 + w / 2, y + 2, s, '', 'middle') + '</g>';
  }
  function figure(el, p, st){
    var g = p.figure;
    if(!g || !FIG[g.kind]){ el.innerHTML = ''; return; }
    var b = box(), out = FIG[g.kind](g, b, st || {}, p);
    el.innerHTML = '<figure class="cd-fig cs-fig">' + out + '</figure>';
  }
  var FIG = {};
  /* Two quantities as bars (a change, a part of a whole, a saving). */
  FIG.bars = function(g, b, st){
    var W = b.W, H = b.H, L = 40, R = W - 40, base = H - 46, top = 58, mx = Math.max(g.bars[0].value, g.bars[1].value) * 1.12;
    var bw = Math.min(110, (R - L) / 4), xs = [L + (R - L) * 0.28, L + (R - L) * 0.72], y = function(v){ return base - (base - top) * v / mx; };
    var o = [svgOpen(W, H, 'Bar chart: ' + g.bars.map(function(x){ return x.label + ' ' + (x.hide ? 'unknown' : nf(x.value) + ' ' + g.unit); }).join(', '))];
    o.push(tx(L - 8, 26, g.title || g.unit, 'cs-cap', 'start'));
    o.push('<line class="cs-base" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/>');
    if(g.bars[1].hide){
      // the part inside the whole
      var x = W / 2 - bw * 0.7, w = bw * 1.4, yAll = y(g.bars[0].value), yPart = y(g.bars[1].value), shown = st.answer;
      o.push('<rect class="cs-b1" x="' + r1(x) + '" y="' + r1(yAll) + '" width="' + r1(w) + '" height="' + r1(base - yAll) + '" rx="4"/>');
      o.push('<rect class="cs-b2' + (shown ? '' : ' is-q') + '" x="' + r1(x) + '" y="' + r1(yPart) + '" width="' + r1(w) + '" height="' + r1(base - yPart) + '" rx="4"/>');
      o.push(tx(x + w + 10, yAll + 5, 'All: ' + nf(g.bars[0].value), 'cs-val', 'start'));
      o.push(tx(x + w + 10, yPart + (base - yPart) / 2 + 5, g.bars[1].label + ' = ' + (shown ? g.result : '?'), 'cs-val is-hi', 'start'));
      o.push(tx(W / 2, base + 22, 'The whole, and the part asked for', 'cs-lab', 'middle'));
    } else {
      g.bars.forEach(function(br, i){
        var yy = y(br.value);
        o.push('<rect class="' + (i ? 'cs-b2' : 'cs-b1') + '" x="' + r1(xs[i] - bw / 2) + '" y="' + r1(yy) + '" width="' + r1(bw) + '" height="' + r1(base - yy) + '" rx="4"/>');
        o.push(tx(xs[i], yy - 8, nf(br.value), 'cs-val', 'middle'));
        o.push(tx(xs[i], base + 22, br.label, 'cs-lab', 'middle'));
      });
      var y0 = y(g.bars[0].value), y1 = y(g.bars[1].value), mxX = (xs[0] + xs[1]) / 2;
      if(g.saving){
        o.push('<rect class="cs-gap" x="' + r1(xs[1] - bw / 2) + '" y="' + r1(y0) + '" width="' + r1(bw) + '" height="' + r1(y1 - y0) + '" rx="4"/>');
        o.push(tx(xs[1] + bw / 2 + 6, (y0 + y1) / 2 + 5, 'saved', 'cs-lab is-hi', 'start'));
      } else o.push('<path class="cs-arrow" d="M' + r1(xs[0] + bw / 2 + 6) + ' ' + r1(y0 - 2) + 'Q' + r1(mxX) + ' ' + r1(Math.min(y0, y1) - 40) + ' ' + r1(xs[1] - bw / 2 - 8) + ' ' + r1(y1 - 2) + '" marker-end="url(#cs-ah)"/>');
      o.push(pill(mxX, Math.max(30, Math.min(y0, y1) - 40), st.answer ? g.result : g.ask, st.answer ? 'is-good' : 'is-q'));
    }
    o.push(DEFS + '</svg>');
    return o.join('');
  };
  var DEFS = '<defs><marker id="cs-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="cs-ahp" d="M0 0L10 5L0 10z"/></marker></defs>';
  /* Rule of 70: the population doubling along a time line. */
  FIG.timeline = function(g, b, st){
    var W = b.W, H = b.H, L = 64, R = W - 22, base = H - 48, top = 40, t1 = g.td * 1.35, N = function(t){ return g.n0 * Math.pow(2, t / g.td); };
    var x = function(t){ return L + (R - L) * t / t1; }, y = function(v){ return base - (base - top) * (v - g.n0 * 0.6) / (N(t1) - g.n0 * 0.6); };
    var pts = []; for(var i = 0; i <= 60; i++){ var t = t1 * i / 60; pts.push(r1(x(t)) + ',' + r1(y(N(t)))); }
    var o = [svgOpen(W, H, 'Growth from ' + nf(g.n0) + ' in ' + g.y0 + ' to double that; the doubling year is ' + (st.year ? 'marked' : 'what you find'))];
    o.push('<line class="cs-base" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/><line class="cs-base" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + base + '"/>');
    o.push('<polyline class="cs-curve" points="' + pts.join(' ') + '"/>');
    var yd = y(2 * g.n0), xd = x(g.td);
    o.push('<line class="cs-guide" x1="' + L + '" x2="' + r1(xd) + '" y1="' + r1(yd) + '" y2="' + r1(yd) + '"/><line class="cs-guide" x1="' + r1(xd) + '" x2="' + r1(xd) + '" y1="' + r1(yd) + '" y2="' + base + '"/>');
    o.push('<circle class="cs-dot" cx="' + r1(x(0)) + '" cy="' + r1(y(g.n0)) + '" r="5"/><circle class="cs-dot is-hi" cx="' + r1(xd) + '" cy="' + r1(yd) + '" r="6"/>');
    o.push(tx(L - 6, y(g.n0) + 4, nf(g.n0), 'cs-tk', 'end'), tx(L - 6, yd + 4, nf(2 * g.n0), 'cs-tk is-hi', 'end'));
    o.push(tx(x(0), base + 20, String(g.y0), 'cs-tk', 'middle'));
    o.push(tx(xd, base + 20, st.year ? M.fixed(g.y0 + g.td, 0) : '?', 'cs-tk is-hi', 'middle'));
    o.push(tx((x(0) + xd) / 2, base - 10, st.answer ? 'doubling time ' + nf(g.td, 1) + ' yr' : 'doubling time ?', 'cs-lab', 'middle'));
    o.push(tx(L, 22, (g.scale ? g.noun + ' (' + g.scale + ')' : g.noun), 'cs-axl', 'start'));
    o.push(tx(R, H - 10, 'year', 'cs-axl', 'end'));
    o.push('</svg>');
    return o.join('');
  };
  /* Births, deaths and migration as flows into and out of a town. */
  FIG.flows = function(g, b, st){
    var W = b.W, H = b.H, cx = W / 2, cy = H / 2 + 6, rr = b.ph ? 58 : 66;
    var o = [svgOpen(W, H, 'Flows: ' + nf(g.b) + ' births and ' + nf(g.im) + ' moving in; ' + nf(g.d) + ' deaths and ' + nf(g.em) + ' moving out; population ' + nf(g.N))];
    o.push('<circle class="cs-town" cx="' + cx + '" cy="' + cy + '" r="' + rr + '"/>');
    o.push(tx(cx, cy - 6, nf(g.N), 'cs-val', 'middle'), tx(cx, cy + 14, 'people', 'cs-lab', 'middle'));
    var arm = function(ang, inward, lab, v, cls){
      var a = ang * Math.PI / 180, x1 = cx + Math.cos(a) * (rr + (b.ph ? 70 : 110)), y1 = cy + Math.sin(a) * (rr + 52), x2 = cx + Math.cos(a) * (rr + 6), y2 = cy + Math.sin(a) * (rr + 6);
      var d = inward ? 'M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2) : 'M' + r1(x2) + ' ' + r1(y2) + 'L' + r1(x1) + ' ' + r1(y1);
      var lx = cx + Math.cos(a) * (rr + (b.ph ? 70 : 110)), ly = cy + Math.sin(a) * (rr + 52) + (Math.sin(a) < 0 ? -18 : 26);
      return '<path class="cs-flow ' + cls + '" d="' + d + '" marker-end="url(#cs-ah)"/>' + tx(lx, ly, lab + ' ' + nf(v), 'cs-lab ' + cls, 'middle');
    };
    o.push(arm(-150, true, 'births', g.b, 'is-in'), arm(150, true, 'moved in', g.im, 'is-in'), arm(-30, false, 'deaths', g.d, 'is-out'), arm(30, false, 'moved out', g.em, 'is-out'));
    o.push(pill(cx, 26, 'growth rate ' + (st.answer ? g.result : '?'), st.answer ? 'is-good' : 'is-q'));
    o.push(DEFS + '</svg>');
    return o.join('');
  };
  /* Crude birth and death rates per 1,000 as two bars and their gap. */
  FIG.rates = function(g, b, st){
    var W = b.W, H = b.H, L = b.ph ? 70 : 110, R = W - 30, mx = 45, x = function(v){ return L + (R - L) * v / mx; }, y1 = H * 0.36, y2 = H * 0.62, bh = 34;
    var o = [svgOpen(W, H, 'Crude birth rate ' + g.cbr + ' and crude death rate ' + g.cdr + ' per 1,000 people')];
    o.push(tx(L - 10, y1 + 6, 'Births', 'cs-lab', 'end'), tx(L - 10, y2 + 6, 'Deaths', 'cs-lab', 'end'));
    o.push('<rect class="cs-b2" x="' + L + '" y="' + r1(y1 - bh / 2) + '" width="' + r1(x(g.cbr) - L) + '" height="' + bh + '" rx="4"/><rect class="cs-b1" x="' + L + '" y="' + r1(y2 - bh / 2) + '" width="' + r1(x(g.cdr) - L) + '" height="' + bh + '" rx="4"/>');
    o.push(tx(x(g.cbr) + 6, y1 + 6, g.cbr + ' per 1,000', 'cs-val', 'start'), tx(x(g.cdr) + 6, y2 + 6, g.cdr + ' per 1,000', 'cs-val', 'start'));
    o.push('<rect class="cs-gap" x="' + r1(x(g.cdr)) + '" y="' + r1(y1 - bh / 2) + '" width="' + r1(x(g.cbr) - x(g.cdr)) + '" height="' + bh + '" rx="2"/>');
    o.push('<path class="cs-brace" d="M' + r1(x(g.cdr)) + ' ' + r1(y2 + bh / 2 + 10) + 'v6h' + r1(x(g.cbr) - x(g.cdr)) + 'v-6"/>');
    o.push(tx((x(g.cdr) + x(g.cbr)) / 2, y2 + bh / 2 + 34, (g.cbr - g.cdr) + ' per 1,000 = ' + (st.answer ? g.result : '? %'), 'cs-lab is-hi', 'middle'));
    o.push(tx(L, 26, 'per 1,000 people per year', 'cs-axl', 'start'));
    o.push('</svg>');
    return o.join('');
  };
  /* Exponential growth by doublings or by yearly compounding. */
  FIG.growth = function(g, b, st){
    var W = b.W, H = b.H, L = 70, R = W - 26, base = H - 46, top = 46;
    var steps = g.yearly ? g.t : g.k, pts = [], vals = [];
    for(var i = 0; i <= steps; i++) vals.push(g.yearly ? g.n0 * Math.pow(1 + g.rate / 100, i) : g.n0 * Math.pow(2, i));
    var mx = vals[vals.length - 1] * 1.08, x = function(i){ return L + (R - L) * i / steps; }, y = function(v){ return base - (base - top) * v / mx; };
    var o = [svgOpen(W, H, (g.yearly ? 'Yearly growth' : 'Doublings') + ' from ' + nf(g.n0) + ' ' + g.unit)];
    o.push('<line class="cs-base" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/><line class="cs-base" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + base + '"/>');
    var c = []; for(var j = 0; j <= 60; j++){ var u = steps * j / 60; c.push(r1(x(u)) + ',' + r1(y(g.yearly ? g.n0 * Math.pow(1 + g.rate / 100, u) : g.n0 * Math.pow(2, u)))); }
    o.push('<polyline class="cs-curve" points="' + c.join(' ') + '"/>');
    vals.forEach(function(v, i){
      var last = i === steps;
      o.push('<circle class="cs-dot' + (last ? ' is-hi' : '') + '" cx="' + r1(x(i)) + '" cy="' + r1(y(v)) + '" r="' + (last ? 6 : 4.5) + '"/>');
      o.push(tx(x(i), base + 20, g.yearly ? 'yr ' + i : (i ? '×' + Math.pow(2, i) : 'now'), 'cs-tk', 'middle'));
    });
    o.push(tx(x(0) + 8, y(vals[0]) - 10, nf(g.n0), 'cs-val', 'start'));
    o.push(pill(x(steps), Math.max(30, y(vals[steps]) - 20), st.answer ? g.result : '?', st.answer ? 'is-good' : 'is-q', 'end'));
    if(!g.yearly) o.push(tx((L + R) / 2, H - 8, 'each step: one doubling time, ' + nf(g.td, 1) + ' years', 'cs-axl', 'middle'));
    o.push(tx(L, 24, g.unit, 'cs-axl', 'start'));
    o.push('</svg>');
    return o.join('');
  };
  /* Trophic levels (energy shrinking 10x a level) or a food chain (a toxin
     growing up it): bars drawn on a log scale. Until the answer is in, only the given level is labelled: the levels
     between it and the asked one stay blank, so the answer is never one step from a number on screen. */
  FIG.levels = function(g, b, st){
    var W = b.W, H = b.H, n = g.levels.length, cx = W / 2 + (b.ph ? 0 : 60), maxW = b.ph ? 220 : 320, minW = b.ph ? 58 : 80, top = 22, gap = 8, bh = Math.min(48, (H - top - 14 - gap * (n - 1)) / n);
    var o = [svgOpen(W, H, (g.up ? 'Concentration up a food chain: ' : 'Energy at each trophic level: ') + g.levels.map(function(l, i){ return l + ' ' + (i > 0 && !st.answer ? 'unknown' : nf(g.values[i], 6)); }).join(', '))];
    for(var i = 0; i < n; i++){
      var lvl = i, wd = g.up ? minW + (maxW - minW) * i / Math.max(1, n - 1) : maxW - (maxW - minW) * i / Math.max(1, n - 1);
      var yy = H - 14 - (i + 1) * bh - i * gap, ask = i === g.ask, hidden = i > 0 && !st.answer;   // only the given level shows a value until the answer is in (review should fix 5)
      o.push('<rect class="cs-lvl' + (ask ? ' is-ask' : '') + (g.up ? ' is-up' : '') + '" x="' + r1(cx - wd / 2) + '" y="' + r1(yy) + '" width="' + r1(wd) + '" height="' + r1(bh) + '" rx="6"/>');
      o.push(tx(cx, yy + bh / 2 + 5, hidden ? (ask ? '?' : '') : nf(g.values[i], 6) + (b.ph ? '' : ' ' + g.unit), 'cs-val' + (ask ? ' is-hi' : ''), 'middle'));
      o.push(tx(cx - (b.ph ? maxW / 2 + 4 : maxW / 2 + 12), yy + bh / 2 + 5, g.levels[lvl], 'cs-lab', 'end'));
    }
    if(b.ph) o.push(tx(W - 6, 16, g.unit.replace('/m2/yr', '/m²/yr'), 'cs-axl', 'end'));
    o.push(tx(b.ph ? 6 : W - 8, b.ph ? 16 : H - 4, g.up ? '× factor each step up' : '× 0.1 each step up', 'cs-axl', b.ph ? 'start' : 'end'));
    o.push('</svg>');
    return o.join('');
  };
  /* GPP split into respiration (heat) and NPP (new biomass). */
  FIG.npp = function(g, b, st){
    var W = b.W, H = b.H, L = 24, R = W - 24, y = H * 0.42, bh = 56, x = function(v){ return L + (R - L) * v / g.gpp; };
    var show = { npp: g.ask !== 'npp' || st.answer, gpp: g.ask !== 'gpp' || st.answer, r: g.ask !== 'r' || st.answer };
    var o = [svgOpen(W, H, 'Gross primary productivity split into respiration and net primary productivity')];
    o.push('<path class="cs-brace" d="M' + L + ' ' + r1(y - bh / 2 - 12) + 'v-6h' + r1(R - L) + 'v6"/>');
    o.push(tx((L + R) / 2, y - bh / 2 - 26, 'GPP: all energy captured = ' + (show.gpp ? nf(g.gpp) : '?'), 'cs-lab' + (g.ask === 'gpp' ? ' is-hi' : ''), 'middle'));
    o.push('<rect class="cs-heat' + (g.ask === 'r' && !st.answer ? ' is-q' : '') + '" x="' + L + '" y="' + r1(y - bh / 2) + '" width="' + r1(x(g.resp) - L) + '" height="' + bh + '" rx="6"/>');
    o.push('<rect class="cs-bio' + (g.ask === 'npp' && !st.answer ? ' is-q' : '') + '" x="' + r1(x(g.resp)) + '" y="' + r1(y - bh / 2) + '" width="' + r1(R - x(g.resp)) + '" height="' + bh + '" rx="6"/>');
    o.push(tx((L + x(g.resp)) / 2, y + 6, show.r ? nf(g.resp) : '?', 'cs-val is-on', 'middle'), tx((x(g.resp) + R) / 2, y + 6, show.npp ? nf(g.npp) : '?', 'cs-val is-on', 'middle'));
    o.push(tx((L + x(g.resp)) / 2, y + bh / 2 + 22, 'respiration', 'cs-lab', 'middle'), tx((L + x(g.resp)) / 2, y + bh / 2 + 40, '(lost as heat)', 'cs-axl', 'middle'));
    o.push(tx((x(g.resp) + R) / 2, y + bh / 2 + 22, 'NPP', 'cs-lab', 'middle'), tx((x(g.resp) + R) / 2, y + bh / 2 + 40, '(new biomass: food for consumers)', 'cs-axl', 'middle'));
    o.push(tx(W - 24, H - 8, g.unit.replace('m2', 'm²'), 'cs-axl', 'end'));
    o.push('</svg>');
    return o.join('');
  };
  /* Half-lives: the amount halving at each step. */
  FIG.decay = function(g, b, st){
    var W = b.W, H = b.H, L = 54, R = W - 20, base = H - 46, top = 34, n = g.n, bw = Math.min(54, (R - L) / (n + 1) * 0.6);
    var x = function(i){ return L + (R - L) * (i + 0.5) / (n + 1); }, y = function(v){ return base - (base - top) * v / g.a; };
    var o = [svgOpen(W, H, 'Amount left after each half-life of ' + nf(g.hl) + ' ' + g.tu + ', starting from ' + nf(g.a) + ' ' + g.unit)];
    o.push('<line class="cs-base" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/>');
    var c = []; for(var j = 0; j <= 80; j++){ var u = (n + 0.4) * j / 80 - 0.0; c.push(r1(L + (R - L) * (u + 0.5) / (n + 1)) + ',' + r1(y(g.a * Math.pow(0.5, u)))); }
    o.push('<polyline class="cs-curve is-soft" points="' + c.join(' ') + '"/>');
    for(var i = 0; i <= n; i++){
      var v = g.a * Math.pow(0.5, i), last = i === n, hid = last && !st.answer;
      o.push('<rect class="' + (last ? 'cs-b2' : 'cs-b1') + (hid ? ' is-q' : '') + '" x="' + r1(x(i) - bw / 2) + '" y="' + r1(y(v)) + '" width="' + r1(bw) + '" height="' + r1(base - y(v)) + '" rx="3"/>');
      o.push(tx(x(i), y(v) - 7, hid ? '?' : nf(v, 3), 'cs-val' + (last ? ' is-hi' : ''), 'middle'));
      o.push(tx(x(i), base + 18, nf(i * g.hl), 'cs-tk', 'middle'));
    }
    o.push(tx((L + R) / 2, H - 8, g.tu + (st.n ? ' (' + n + ' half-lives)' : ''), 'cs-axl', 'middle'));
    o.push(tx(L - 30, 22, g.unit, 'cs-axl', 'start'));
    o.push('</svg>');
    return o.join('');
  };
  /* A chain of factors: the givens as cards first; once the setup is
     answered, the same cards as a chain with each cancelled pair struck. */
  FIG.chain = function(g, b, st){
    var W = b.W, H = b.H, o = [svgOpen(W, H, st.setup ? 'The chain of factors with the canceled units struck through' : 'The givens of the problem as cards')];
    var cards = [{ top: nf(g.start.v, 4) + ' ' + g.start.u, bot: '' }].concat(g.factors.map(function(f){ return { top: (f.n === 1 && !f.nu ? '1' : nf(f.n, 4) + (f.nu ? ' ' + f.nu : '')), bot: nf(f.d, 4) + (f.du ? ' ' + f.du : '') }; }));
    if(!st.setup){
      var cw = b.ph ? 150 : 180, ch = 54, per = b.ph ? 2 : 3, gx = (W - per * cw - (per - 1) * 14) / 2;
      o.push(tx(W / 2, 30, 'The givens. Arrange them so the units cancel.', 'cs-lab', 'middle'));
      cards.forEach(function(c, i){
        var col = i % per, row = Math.floor(i / per), x0 = gx + col * (cw + 14), y0 = 56 + row * (ch + 16);
        o.push('<rect class="cs-card" x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + cw + '" height="' + ch + '" rx="10"/>');
        o.push(tx(x0 + cw / 2, y0 + (c.bot ? 23 : 33), c.top, 'cs-val', 'middle'));
        if(c.bot) o.push(tx(x0 + cw / 2, y0 + 44, 'per ' + c.bot, 'cs-lab', 'middle'));
      });
      o.push(pill(W / 2, H - 24, '= ?', 'is-q'));
      o.push('</svg>'); return o.join('');
    }
    // Strike pairs: a unit on a bottom cancels the same unit on an earlier top.
    var units = cards.map(function(c){ return { top: unitOf(c.top), bot: unitOf(c.bot) }; }), pairs = [], used = {};
    units.forEach(function(u, i){ if(!u.bot) return; for(var j = 0; j < i; j++) if(units[j].top === u.bot && !used[j]){ used[j] = true; pairs.push([j, i]); break; } });
    var pc = function(i, side){ for(var k = 0; k < pairs.length; k++) if((side === 'top' && pairs[k][0] === i) || (side === 'bot' && pairs[k][1] === i)) return k % 5 + 1; return 0; };
    var n = cards.length, cw2 = Math.min(b.ph ? 104 : 150, (W - 24 - (n - 1) * 22) / n), x0s = 12 + (W - 24 - n * cw2 - (n - 1) * 22) / 2, ym = H / 2 - 18;
    cards.forEach(function(c, i){
      var x0 = x0s + i * (cw2 + 22), cx = x0 + cw2 / 2;
      if(i) o.push(tx(x0 - 11, ym + 5, '×', 'cs-op', 'middle'));
      o.push(strikeText(cx, ym - 10, c.top, pc(i, 'top'), cw2));
      o.push('<line class="cs-fbar" x1="' + r1(x0 + 4) + '" x2="' + r1(x0 + cw2 - 4) + '" y1="' + r1(ym) + '" y2="' + r1(ym) + '"/>');
      o.push(strikeText(cx, ym + 22, c.bot || '1', pc(i, 'bot'), cw2));
    });
    o.push(pill(W / 2, ym + 76, '= ' + (st.answer ? g.result : '?'), st.answer ? 'is-good' : 'is-q'));
    o.push('</svg>');
    return o.join('');
  };
  function unitOf(s){ var m = /^[\d.,−]+\s*(.*)$/.exec(String(s || '')); return m ? m[1].replace(/ CO₂$/, '').trim() : ''; }
  function strikeText(cx, y, s, pair, w){
    var fs = Math.min(15, Math.max(10.5, w / Math.max(6, String(s).length) * 1.7));
    var out = '<text class="cs-ft" x="' + r1(cx) + '" y="' + r1(y) + '" text-anchor="middle" style="font-size:' + r1(fs) + 'px">' + esc(s) + '</text>';
    if(pair){ var len = String(s).length * fs * 0.52; out += '<line class="cs-strike p' + pair + '" x1="' + r1(cx - len / 2) + '" x2="' + r1(cx + len / 2) + '" y1="' + r1(y - fs * 0.32) + '" y2="' + r1(y - fs * 0.32) + '"/>'; }
    return out;
  }
  /* An energy chain: a band that narrows at each step. */
  FIG.stages = function(g, b, st){
    var W = b.W, H = b.H, n = g.stages.length, L = 18, R = W - 18, bw = (R - L) / (n + 1), mid = H * 0.42, full = b.ph ? 96 : 120, cum = 1;
    var o = [svgOpen(W, H, 'Energy chain: ' + g.stages.map(function(s){ return s.name + ' ' + s.eff + '%'; }).join(', '))];
    for(var i = 0; i < n; i++){
      var h0 = full * cum, h1 = full * cum * g.stages[i].eff / 100, x0 = L + bw * (i + 0.5), x1 = x0 + bw;
      o.push('<path class="cs-band-e" d="M' + r1(x0) + ' ' + r1(mid - h0 / 2) + 'C' + r1(x0 + bw / 2) + ' ' + r1(mid - h0 / 2) + ' ' + r1(x0 + bw / 2) + ' ' + r1(mid - h1 / 2) + ' ' + r1(x1) + ' ' + r1(mid - h1 / 2) + 'V' + r1(mid + h1 / 2) + 'C' + r1(x0 + bw / 2) + ' ' + r1(mid + h1 / 2) + ' ' + r1(x0 + bw / 2) + ' ' + r1(mid + h0 / 2) + ' ' + r1(x0) + ' ' + r1(mid + h0 / 2) + 'z"/>');
      o.push('<path class="cs-flow is-out" d="M' + r1(x0 + bw / 2) + ' ' + r1(mid + h0 / 2 - 2) + 'q4 26 0 44" marker-end="url(#cs-ah)"/>');
      o.push(tx(x0 + bw / 2, mid + full / 2 + 40, 'heat', 'cs-axl', 'middle'));
      o.push(tx(x0 + bw / 2, mid - full / 2 - 26, g.stages[i].name, 'cs-lab', 'middle'));
      o.push(tx(x0 + bw / 2, mid - full / 2 - 8, g.stages[i].eff + '%', 'cs-val', 'middle'));
      cum *= g.stages[i].eff / 100;
    }
    o.push(tx(L + bw * 0.25, mid + 5, '100', 'cs-val is-on', 'middle'));
    o.push(pill(R - bw * 0.35, mid + 5, st.answer ? nf(g.overall, 1) + '%' : '?%', st.answer ? 'is-good' : 'is-q'));
    o.push(DEFS + '</svg>');
    return o.join('');
  };
  /* Dose-response: the measured points, then the LD50 read off at 50%. */
  FIG.curve = function(g, b, st){
    var W = b.W, H = b.H, L = 54, R = W - 20, base = H - 48, top = 30, mx = g.points[g.points.length - 1][0] * 1.05;
    var x = function(v){ return L + (R - L) * v / mx; }, y = function(v){ return base - (base - top) * v / 100; };
    var o = [svgOpen(W, H, 'Dose-response curve: percent died against dose in mg/kg' + (st.read ? '; LD50 ' + nf(g.ld, 1) + ' mg/kg' : ''))];
    [0, 25, 50, 75, 100].forEach(function(v){ o.push('<line class="cs-grid" x1="' + L + '" x2="' + R + '" y1="' + r1(y(v)) + '" y2="' + r1(y(v)) + '"/>' + tx(L - 8, y(v) + 4, String(v), 'cs-tk', 'end')); });
    o.push('<line class="cs-base" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/><line class="cs-base" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + base + '"/>');
    o.push('<polyline class="cs-curve" points="' + g.points.map(function(p){ return r1(x(p[0])) + ',' + r1(y(p[1])); }).join(' ') + '"/>');
    g.points.forEach(function(p){ o.push('<circle class="cs-dot" cx="' + r1(x(p[0])) + '" cy="' + r1(y(p[1])) + '" r="4.5"/>'); if(p[0]) o.push(tx(x(p[0]), base + 18, nf(p[0], 1), 'cs-tk', 'middle')); });
    o.push('<line class="cs-guide' + (st.read ? ' is-hi' : '') + '" x1="' + L + '" x2="' + r1(st.read ? x(g.ld) : R) + '" y1="' + r1(y(50)) + '" y2="' + r1(y(50)) + '"/>');
    if(st.read){ o.push('<line class="cs-guide is-hi" x1="' + r1(x(g.ld)) + '" x2="' + r1(x(g.ld)) + '" y1="' + r1(y(50)) + '" y2="' + base + '"/><circle class="cs-dot is-hi" cx="' + r1(x(g.ld)) + '" cy="' + r1(y(50)) + '" r="6"/>'); o.push(pill(x(g.ld), y(50) - 22, 'LD50 ' + nf(g.ld, 1), 'is-good')); }
    else o.push(tx(R, y(50) - 8, '50% died', 'cs-lab is-hi', 'end'));
    o.push(tx(L, 20, '% died', 'cs-axl', 'start'), tx((L + R) / 2, H - 8, 'dose (mg/kg body mass)', 'cs-axl', 'middle'));
    o.push('</svg>');
    return o.join('');
  };
  /* Age-specific fertility rates as bars, and the TFR they add up to. */
  FIG.tfr = function(g, b, st){
    var W = b.W, H = b.H, L = 40, R = W - 14, base = H - 52, top = 50, n = g.asfr.length, mx = Math.max.apply(null, g.asfr) * 1.15, bw = (R - L) / n * 0.68;
    var x = function(i){ return L + (R - L) * (i + 0.5) / n; }, y = function(v){ return base - (base - top) * v / mx; };
    var o = [svgOpen(W, H, 'Births per 1,000 women by age group: ' + g.asfr.map(function(v, i){ return g.bands[i] + ' ' + v; }).join(', '))];
    o.push('<line class="cs-base" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/>');
    g.asfr.forEach(function(v, i){
      o.push('<rect class="cs-b1" x="' + r1(x(i) - bw / 2) + '" y="' + r1(y(v)) + '" width="' + r1(bw) + '" height="' + r1(base - y(v)) + '" rx="3"/>');
      o.push(tx(x(i), y(v) - 6, String(v), 'cs-val', 'middle'), tx(x(i), base + 16, b.ph ? g.bands[i].split('–')[0] : g.bands[i], 'cs-tk', 'middle'));
    });
    o.push(tx(L, 22, 'births per 1,000 women', 'cs-axl', 'start'), tx((L + R) / 2, H - 10, 'age of mother', 'cs-axl', 'middle'));
    o.push(pill(R, 26, 'TFR ' + (st.answer ? nf(g.tfr, 2) : '?'), st.answer ? 'is-good' : 'is-q', 'end'));
    o.push('</svg>');
    return o.join('');
  };
  /* Scale words and powers of ten: the ladder to read them by. */
  FIG.scale = function(g, b, st){
    var W = b.W, H = b.H, rows = [['thousand', '1,000', '10³'], ['million', '1,000,000', '10⁶'], ['billion', '1,000,000,000', '10⁹'], ['trillion', '1,000,000,000,000', '10¹²']];
    var o = [svgOpen(W, H, 'Scale words and powers of ten: thousand 10 to the 3, million 10 to the 6, billion 10 to the 9, trillion 10 to the 12')];
    var L = b.ph ? 14 : 60, c2 = b.ph ? 110 : 220, c3 = W - (b.ph ? 20 : 70), y0 = 50, rh = b.ph ? 34 : 38;
    o.push(tx(L, 26, 'Scale word', 'cs-axl', 'start'), tx(c2, 26, 'Written out', 'cs-axl', 'start'), tx(c3, 26, 'Power', 'cs-axl', 'end'));
    rows.forEach(function(r, i){
      var yy = y0 + i * rh;
      o.push('<rect class="cs-row' + (i % 2 ? ' is-alt' : '') + '" x="' + (L - 8) + '" y="' + (yy - 4) + '" width="' + (c3 - L + 16) + '" height="' + (rh - 4) + '" rx="8"/>');
      o.push(tx(L, yy + 18, r[0], 'cs-lab', 'start'), tx(c2, yy + 18, r[1], 'cs-mono', 'start'), tx(c3, yy + 18, r[2], 'cs-val', 'end'));
    });
    var yb = y0 + 4 * rh + 26;
    if(st.setup) o.push(tx(W / 2, yb, nf(g.tot) + ' ' + g.tu + ' / ' + nf(g.N) + ' people', 'cs-mono', 'middle'));
    o.push(pill(W / 2, yb + (st.setup ? 34 : 6), st.answer ? nf(g.ans, 0) + ' ' + g.tu + ' per person' : 'per person = ?', st.answer ? 'is-good' : 'is-q'));
    o.push('</svg>');
    return o.join('');
  };
})();
