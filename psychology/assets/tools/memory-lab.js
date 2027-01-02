/* Memory lab trainer page, tools v2 (docs/tools-v2-appsych-memory-lab-brief.md; standard docs/tools-v2-standard.md).
   OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js): Explore is this tool's own stage
   on the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the step drill, unchanged (record ids
   memory-lab:<context>:<step>, ?seed= and #quiz). The model is ApPsychMath.memoryLab
   (psychology/assets/tools/math/memory-lab.js); the content psychology/data/tools/memory-lab.json.

   Explore, three tabs, one idea each, the control on the picture:
     1 Word list     a desk with ten face down word cards and a kitchen timer. Start (on the desk) flips the cards one
                     at a time; the timer, tapped, adds 30 s of counting backward before recall. Recall on the notepad
                     (typing on the picture): each word you remember lights its card in place. Then the class curve
                     (30 simulated learners) for both conditions appears under the cards, your words as filled dots on
                     your condition's curve. The timer, tapped after recall, swaps which class curve is bold.
     2 Forgetting    a fact card on the fridge whose ink is the percent kept on the day you look at, over a 30 day
                     calendar with the forgetting curve. Drag a review card onto a day (or tap the deck for the next
                     spaced review): the curve jumps back to 100% and fades more slowly after. Cram puts three reviews on
                     day 1. Watch 30 days plays the month.
     3 Interference  two lockers: last year's code and this year's. Tap one to recall its code: the other code's digits
                     fly in and take the place of some of the wanted ones; the arrow of interference is drawn the way it
                     acts and named (retroactive: new on old; proactive: old on new).
   Colors by idea: you and the memory you want cerulean; what interferes, the delay and the reviews vermillion;
   the class at once cerulean, after counting vermillion (every curve also named). Everything said on the picture
   and in the cause line is read from what is drawn at that moment. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath, P = window.ApPsychPlot;
  if(!T || !M || !M.memoryLab || M.memoryLab.stub) return;
  var ML = M.memoryLab, S = M.Stats(), esc = T.esc;
  var N = 10, STUDY_MS = 1500, DELAY_S = 30, CLASS = 30;
  var TABS = [{ value: 'list', label: 'Word list', short: 'List' }, { value: 'forget', label: 'Forgetting', short: 'Forgetting' }, { value: 'interf', label: 'Interference', short: 'Interference' }];
  var PURPOSE = { list: 'See which words in a list you remember, and why.', forget: 'See how reviews slow forgetting.', interf: 'See how an old memory and a new one collide.' };
  var MEAS = null;
  function tw(t, size, weight){
    try{
      if(!MEAS) MEAS = document.createElement('canvas').getContext('2d');
      MEAS.font = (weight || 800) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif');
      return MEAS.measureText(String(t)).width;
    }catch(e){ return String(t).length * size * 0.58; }
  }
  function r1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function txt(x, y, s, cls, anchor, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  /* a soft pill with text (fs px), centred at x; returns { svg, w, h } */
  function pill(x, y, s, cls, fs, anchor){
    fs = fs || 13; var w = Math.ceil(tw(s, fs, 800)) + 16, h = fs + 11, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { svg: '<g class="ml2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + txt(x0 + w / 2, y + fs * 0.36, s, '', 'middle', ' font-size="' + fs + '"') + '</g>', w: w, h: h, x0: x0 };
  }

  function explore2(app, data, ctx, K){
    var S0 = { tab: 'list', mode: 'explore' };
    var hashTab = (location.hash.match(/^#(list|forgetting|interference)\b/) || [])[1];
    if(hashTab) S0.tab = { list: 'list', forgetting: 'forget', interference: 'interf' }[hashTab];
    var st = S0;
    // the list run
    var L = { seed: 1000 + Math.floor(Math.random() * 8999), words: null, cond: 'now', phase: 'ready', i: -1, flip: {}, t0: 0, typed: [], hits: [], extra: [], left: DELAY_S, startNum: 0, show: 'now', drawn: 0, timer: null, raf: 0 };
    L.words = ML.list(L.seed, N);
    // the forgetting calendar
    var F = { reviews: [], cram: false, saved: [], day: 30, drag: null, shown: null, anim: 0 };
    // the lockers
    var I = { want: null, t: 0, raf: 0, done: false };
    var CODES = { old: [24, 8, 31], nw: [17, 5, 40] };
    var G = null, timers = [];

    /* ---- the stage */
    var stage = document.createElement('div'); stage.className = 'ml2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS.map(function(t){ return { value: t.value, label: t.label, short: t.short }; }), onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'ml2-scene';
    sceneBox.innerHTML = '<svg class="ml2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="ml2-static"></g><g class="ml2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gStatic = svg.querySelector('.ml2-static'), gDyn = svg.querySelector('.ml2-dyn');
    var scrub = K.scrub(sceneBox, { key: null, label: 'Day to look at', min: 0, max: 30, step: 1, value: 30, rect: [0, 0, 1, 1], chip: false,
      valuetext: function(v){ return 'Day ' + v + ': ' + Math.round(kept(v)) + '% kept'; },
      onStart: function(){ if(player.playing()) player.stop(); hideCue(true); },
      onInput: function(v){ F.day = v; F.shown = null; paintForget(); sayForget(); } });
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'ml2-lines';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var side = document.createElement('div'); side.className = 'ml2-side';
    var newList = document.createElement('button'); newList.type = 'button'; newList.className = 'tk2-btn ml2-small'; newList.textContent = 'New list';
    newList.addEventListener('click', function(){ hideCue(true); L.seed = 1000 + Math.floor(Math.random() * 8999); L.words = ML.list(L.seed, N); resetList(); });
    side.appendChild(newList);
    var clearB = document.createElement('button'); clearB.type = 'button'; clearB.className = 'tk2-btn ml2-small'; clearB.textContent = 'Clear reviews';
    clearB.addEventListener('click', function(){ hideCue(true); F.reviews = []; F.cram = false; F.saved = []; F.day = 30; scrub.value(30); placeForget(); paintForget(); sayForget(); });
    side.appendChild(clearB);
    var player = K.player({ min: 0, max: 30, speed: 6, get: function(){ return F.day; }, set: function(v){ F.day = v; scrub.value(Math.round(v)); paintForget(); },
      onStart: function(){ hideCue(true); }, onEnd: function(){ F.day = 30; paintForget(); cause.take(takeForget()); sayForget(); }, labels: { play: 'Watch 30 days', again: 'Watch again' } });
    player.el.classList.add('is-sm');
    side.appendChild(player.el);
    lines.appendChild(side);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- controls on the picture */
    // List: Start, the timer, the notepad
    var startB = document.createElement('button'); startB.type = 'button'; startB.className = 'tk2-btn tk2-btn-pri ml2-start'; startB.textContent = 'Start: study 10 words';
    startB.addEventListener('click', function(){ hideCue(true); tourDid('start'); startList(); });
    layer.el.appendChild(startB);
    var timerTap = K.tap(layer, { key: 'appsych-memory-timer', label: 'Kitchen timer: recall at once or after 30 seconds of counting', box: [0, 0, 10, 10], pressed: false, chip: false,
      onClick: function(){ hideCue(true); tourDid('timer'); toggleTimer(); } });
    timerTap.el.classList.add('ml2-timer-b');
    var pad = document.createElement('div'); pad.className = 'ml2-pad'; pad.hidden = true;
    pad.innerHTML = '<label class="ml2-pad-l" for="ml2-in">Type each word you remember, then Enter</label><div class="ml2-pad-row"><input id="ml2-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"><button type="button" class="tk2-btn tk2-btn-pri ml2-done">Done</button></div><p class="ml2-pad-x" aria-live="polite"></p>';
    layer.el.appendChild(pad);
    var padIn = pad.querySelector('input'), padDone = pad.querySelector('.ml2-done'), padX = pad.querySelector('.ml2-pad-x');
    padIn.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ',' ){ e.preventDefault(); takeTyped(); } });
    padIn.addEventListener('input', function(){ if(/[\s,]$/.test(padIn.value)) takeTyped(); });
    padIn.addEventListener('focus', function(){ if(window.innerWidth <= 640) setTimeout(function(){ try{ pad.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){} }, 300); });
    padDone.addEventListener('click', function(){ takeTyped(); finishList(); });
    // Forgetting: the deck, the placed reviews, Cram
    var deck = document.createElement('button'); deck.type = 'button'; deck.className = 'ml2-deck';
    deck.setAttribute('aria-label', 'Review card. Drag it onto a day, or press to add the next spaced review');
    deck.innerHTML = '<span class="ml2-deck-c" aria-hidden="true"></span><span class="ml2-deck-c" aria-hidden="true"></span><span class="ml2-deck-t" aria-hidden="true">Review</span>';
    layer.el.appendChild(deck);
    var deckChip = null;
    if(!K.used('appsych-memory-deck')) deck.classList.add('is-new');
    function deckUsed(){ if(deckChip){ deckChip.remove(); deckChip = null; } deck.classList.remove('is-new'); K.markUsed('appsych-memory-deck'); }
    var ghost = document.createElement('div'); ghost.className = 'ml2-ghostcard'; ghost.hidden = true; ghost.setAttribute('aria-hidden', 'true'); ghost.textContent = 'Review';
    layer.el.appendChild(ghost);
    var revTaps = [];
    var cramB = document.createElement('button'); cramB.type = 'button'; cramB.className = 'ml2-cram'; cramB.setAttribute('aria-pressed', 'false'); cramB.textContent = 'Cram: 3 reviews on day 1';
    cramB.addEventListener('click', function(){ hideCue(true); toggleCram(); });
    layer.el.appendChild(cramB);
    // Interference: the two lockers
    var lockTaps = ['old', 'nw'].map(function(k){
      return K.tap(layer, { key: k === 'old' ? 'appsych-memory-locker' : null, label: k === 'old' ? 'Recall last year’s locker code' : 'Recall this year’s locker code', box: [0, 0, 10, 10], pressed: false, chip: false,
        onClick: function(){ hideCue(true); tourDid('lock'); recall(k); } });
    });

    /* ================================================================ geometry */
    function geo(W, H){
      var g = { W: W, H: H, ph: W < 560, tab: st.tab };
      var pad0 = g.ph ? 12 : 22;
      g.pad = pad0;
      if(st.tab === 'list'){
        var one = W >= 760, cols = one ? 10 : 5, gap = g.ph ? 6 : 10;
        var cw = Math.min(one ? 122 : 124, (W - 2 * pad0 - (cols - 1) * gap) / cols), ch = Math.round(Math.min(cw * 0.68, g.ph ? 46 : 82));
        var rowW = cols * cw + (cols - 1) * gap, x0 = (W - rowW) / 2, y0 = g.ph ? 14 : 22;
        g.cards = [];
        for(var i = 0; i < N; i++){ var c = i % cols, rw = Math.floor(i / cols); g.cards.push({ x: x0 + c * (cw + gap), y: y0 + rw * (ch + 22), w: cw, h: ch }); }
        g.cw = cw; g.ch = ch; g.one = one;
        var cardsBot = g.cards[N - 1].y + ch + 18;
        // the timer and Start, on the desk under the cards
        g.tr = g.ph ? 24 : 30; g.tx = g.ph ? pad0 + g.tr + 4 : x0 + g.tr + 6; g.ty = cardsBot + g.tr + (g.ph ? 10 : 16);
        g.tlab = [g.tx + g.tr + 10, g.ty];
        g.mid = g.ty + g.tr + (g.ph ? 16 : 22);
        // the lower area: the notepad, the counting prompt or the class curve
        g.low = [pad0, g.mid, W - pad0, H - (g.ph ? 10 : 16)];
        var px0 = one ? x0 - 2 : pad0 + (g.ph ? 34 : 44), px1 = one ? x0 + rowW + 2 : W - pad0 - 8;
        g.plot = { x0: px0 + (one ? 0 : 0), x1: px1, y0: g.mid + (g.ph ? 26 : 34), y1: g.low[3] - (g.ph ? 30 : 34) };
        g.colX = function(i){ return one ? g.cards[i].x + cw / 2 : g.plot.x0 + (g.plot.x1 - g.plot.x0) * (i + 0.5) / N; };
        g.Y = function(p){ return g.plot.y1 - (g.plot.y1 - g.plot.y0) * p / 100; };
      } else if(st.tab === 'forget'){
        if(g.ph){
          g.fr = [pad0, 12, W - 2 * pad0, 112];
          g.card = [pad0 + 14, 26, W - 2 * pad0 - 28 - 92, 84];
          g.deckAt = [W - pad0 - 84, 34, 70, 64];
          g.plot = { x0: pad0 + 34, x1: W - pad0 - 10, y0: 212, y1: H - 104 };
          g.cramAt = [pad0, H - 46, W - 2 * pad0, 38];
        } else {
          var fw = Math.min(300, Math.max(220, W * 0.27));
          g.fr = [pad0, pad0, fw, H - 2 * pad0];
          g.card = [pad0 + 18, pad0 + 40, fw - 36, Math.min(150, (H - 2 * pad0) * 0.34)];
          g.deckAt = [pad0 + fw / 2 - 46, g.card[1] + g.card[3] + 56, 92, 84];
          g.cramAt = [pad0 + 18, g.deckAt[1] + g.deckAt[3] + 48, fw - 36, 42];
          g.plot = { x0: pad0 + fw + 64, x1: W - pad0 - 24, y0: pad0 + 44, y1: H - pad0 - 74 };
        }
        g.X = function(d){ return g.plot.x0 + (g.plot.x1 - g.plot.x0) * d / 30; };
        g.Y = function(p){ return g.plot.y1 - (g.plot.y1 - g.plot.y0) * p / 100; };
      } else {
        // the thought bubble at the top; two lockers on a hallway wall; the student between; on the floor the time
        // axis and, under it, the arrow of interference (forward or backward in time)
        g.bub = [W / 2, g.ph ? 8 : 16]; g.bubH = g.ph ? 80 : 92;
        var top = g.ph ? 112 : 150, zone = g.ph ? 124 : 150;
        g.floor = H - zone;
        var lh = g.floor - top, lw = g.ph ? Math.min(104, W * 0.29) : Math.min(170, W * 0.15);
        g.lk = { old: [pad0 + (g.ph ? 0 : W * 0.06), top, lw, lh], nw: [W - pad0 - lw - (g.ph ? 0 : W * 0.06), top, lw, lh] };
        g.kid = [W / 2, g.floor];
        g.kidH = Math.min(lh * 0.86, g.ph ? 196 : 420);
        g.timeY = g.floor + (g.ph ? 28 : 34);
        g.arrY = g.floor + (g.ph ? 84 : 102);
      }
      return g;
    }

    /* ================================================================ drawing: shared */
    var DEFS = '<defs>' +
      '<linearGradient id="ml2g-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ml2s-d0"/><stop offset="1" class="ml2s-d1"/></linearGradient>' +
      '<linearGradient id="ml2g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ml2s-w0"/><stop offset="1" class="ml2s-w1"/></linearGradient>' +
      '<linearGradient id="ml2g-lock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ml2s-l0"/><stop offset=".5" class="ml2s-l1"/><stop offset="1" class="ml2s-l0"/></linearGradient>' +
      '<linearGradient id="ml2g-fr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ml2s-f0"/><stop offset="1" class="ml2s-f1"/></linearGradient>' +
      '<radialGradient id="ml2g-tim" cx=".38" cy=".34" r=".7"><stop offset="0" class="ml2s-t0"/><stop offset="1" class="ml2s-t1"/></radialGradient>' +
      '<filter id="ml2f-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-opacity=".18"/></filter>' +
      '</defs>';

    function drawStatic(){
      var g = G, out = [DEFS];
      if(st.tab === 'list'){
        out.push('<rect class="ml2-desk" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
        for(var k = 0; k < 9; k++){ var yy = (k + 0.5) * g.H / 9; out.push('<path class="ml2-grain" d="M0 ' + r1(yy) + ' C' + r1(g.W * 0.3) + ' ' + r1(yy - 6) + ' ' + r1(g.W * 0.6) + ' ' + r1(yy + 7) + ' ' + g.W + ' ' + r1(yy - 2) + '"/>'); }
        g.cards.forEach(function(c, i){ out.push(txt(c.x + c.w / 2, c.y + c.h + 15, String(i + 1), 'ml2-pos', 'middle')); });
      } else if(st.tab === 'forget'){
        out.push('<rect class="ml2-kitchen" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
        var f = g.fr;
        out.push('<rect class="ml2-fridge" x="' + r1(f[0]) + '" y="' + r1(f[1]) + '" width="' + r1(f[2]) + '" height="' + r1(f[3]) + '" rx="16" filter="url(#ml2f-sh)"/>');
        // the calendar sheet under the plot
        var p = g.plot;
        out.push('<rect class="ml2-sheet" x="' + r1(p.x0 - (g.ph ? 30 : 52)) + '" y="' + r1(p.y0 - (g.ph ? 34 : 38)) + '" width="' + r1(p.x1 - p.x0 + (g.ph ? 38 : 70)) + '" height="' + r1(p.y1 - p.y0 + (g.ph ? 82 : 96)) + '" rx="12" filter="url(#ml2f-sh)"/>');
        out.push('<rect class="ml2-sheet-top" x="' + r1(p.x0 - (g.ph ? 30 : 52)) + '" y="' + r1(p.y0 - (g.ph ? 34 : 38)) + '" width="' + r1(p.x1 - p.x0 + (g.ph ? 38 : 70)) + '" height="10" rx="5"/>');
        // day cells: a calendar strip under the axis
        for(var d = 0; d <= 30; d++){
          var x = g.X(d), big = d % (g.ph ? 10 : 5) === 0;
          out.push('<line class="ml2-cal' + (big ? ' is-big' : '') + '" x1="' + r1(x) + '" y1="' + r1(p.y1) + '" x2="' + r1(x) + '" y2="' + r1(p.y1 + (big ? 8 : 5)) + '"/>');
          if(big && d > 0) out.push(txt(x, p.y1 + 20, String(d), 'ml2-tick', 'middle'));
        }
        [0, 50, 100].forEach(function(v){ var y = g.Y(v); out.push('<line class="ml2-grid" x1="' + r1(p.x0) + '" y1="' + r1(y) + '" x2="' + r1(p.x1) + '" y2="' + r1(y) + '"/>' + txt(p.x0 - 6, y + 4, v + '%', 'ml2-tick', 'end')); });
        out.push(txt((p.x0 + p.x1) / 2, p.y1 + 42, 'Days after learning', 'ml2-axt', 'middle'));
        out.push(txt(p.x0 - (g.ph ? 26 : 44), p.y0 - 22, 'Kept', 'ml2-axt', 'start'));
        // the no review curve (faint, solid, named)
        var c0 = ML.curve([], 30), d0 = c0.map(function(q, i){ return (i ? 'L' : 'M') + r1(g.X(q[0])) + ' ' + r1(g.Y(q[1])); }).join('');
        out.push('<path class="ml2-c0" d="' + d0 + '"/>');
        g.c0lab = [g.X(g.ph ? 14 : 18), g.Y(ML.retention([], g.ph ? 14 : 18)) + 18];
      } else {
        out.push('<rect class="ml2-wall" x="0" y="0" width="' + g.W + '" height="' + r1(g.floor) + '"/>');
        out.push('<rect class="ml2-floor" x="0" y="' + r1(g.floor) + '" width="' + g.W + '" height="' + r1(g.H - g.floor) + '"/>');
        out.push('<line class="ml2-base" x1="0" y1="' + r1(g.floor) + '" x2="' + g.W + '" y2="' + r1(g.floor) + '"/>');
        ['old', 'nw'].forEach(function(k){ out.push(lockerSvg(g.lk[k], k)); });
        // the time axis on the floor
        var ya = g.timeY, xa = g.lk.old[0] + g.lk.old[2] / 2, xb = g.lk.nw[0] + g.lk.nw[2] / 2;
        out.push('<line class="ml2-time" x1="' + r1(xa) + '" y1="' + r1(ya) + '" x2="' + r1(xb - 10) + '" y2="' + r1(ya) + '"/><path class="ml2-timeh" d="M' + r1(xb) + ' ' + r1(ya) + ' l-12 -6 v12 z"/>');
        out.push(txt(xa - g.lk.old[2] / 2, ya + 22, 'Learned first', 'ml2-tl', 'start'));
        out.push(txt(xb + g.lk.nw[2] / 2, ya + 22, 'Learned second', 'ml2-tl', 'end'));
        out.push(txt((xa + xb) / 2, ya - 8, 'Time', 'ml2-tick', 'middle'));
      }
      gStatic.innerHTML = out.join('');
    }
    function lockerSvg(b, k){
      var x = b[0], y = b[1], w = b[2], h = b[3], out = [];
      out.push('<g class="ml2-locker is-' + k + '"><rect class="ml2-lk" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="6"/>');
      for(var i = 0; i < 4; i++) out.push('<rect class="ml2-vent" x="' + r1(x + w * 0.22) + '" y="' + r1(y + 14 + i * 9) + '" width="' + r1(w * 0.56) + '" height="4" rx="2"/>');
      out.push('<rect class="ml2-lkh" x="' + r1(x + w - 18) + '" y="' + r1(y + h * 0.46) + '" width="7" height="' + r1(h * 0.12) + '" rx="3"/>');
      // the dial lock and the code tag
      var cx = x + w / 2, cy = y + h * 0.42, R = Math.min(w * 0.2, 22);
      out.push('<circle class="ml2-dial" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(R) + '"/><circle class="ml2-dial-in" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(R * 0.55) + '"/><line class="ml2-dial-m" x1="' + r1(cx) + '" y1="' + r1(cy - R) + '" x2="' + r1(cx) + '" y2="' + r1(cy - R * 0.62) + '"/>');
      var code = CODES[k].join('-'), fs = G.ph ? 13 : 15, tw2 = tw(code, fs, 900) + 18, ty = y + h * 0.62;
      out.push('<rect class="ml2-tag is-' + k + '" x="' + r1(cx - tw2 / 2) + '" y="' + r1(ty) + '" width="' + r1(tw2) + '" height="' + (fs + 12) + '" rx="5"/>' + txt(cx, ty + fs + 3, code, 'ml2-tagt', 'middle', ' font-size="' + fs + '"'));
      out.push(txt(cx, y - 10, k === 'old' ? 'Last year' : 'This year', 'ml2-lkname', 'middle'));
      out.push('</g>');
      return out.join('');
    }

    /* ================================================================ 1 word list */
    function cardSvg(i){
      var c = G.cards[i], f = L.flip[i] || { s: 1, up: false }, up = f.up, hit = L.hits[i] === 1, cx = c.x + c.w / 2, s = f.s;
      var cls = 'ml2-card' + (up ? ' is-up' : '') + (hit ? ' is-hit' : '') + (L.phase === 'study' && L.i === i ? ' is-now' : '') + (L.phase === 'done' && !hit ? ' is-miss' : '');
      var out = '<g class="' + cls + '" transform="translate(' + r1(cx) + ' 0) scale(' + r1(Math.max(0.02, s) * 100) / 100 + ' 1) translate(' + r1(-cx) + ' 0)">';
      out += '<rect x="' + r1(c.x) + '" y="' + r1(c.y) + '" width="' + r1(c.w) + '" height="' + r1(c.h) + '" rx="8"/>';
      if(up){
        var w = L.words[i], fs = Math.min(G.ph ? 14 : 17, Math.floor(15 * (c.w - 10) / Math.max(20, tw(w, 15, 800))));
        out += txt(cx, c.y + c.h / 2 + fs * 0.36, w, 'ml2-cw', 'middle', ' font-size="' + Math.max(11, fs) + '"');
        if(hit) out += '<path class="ml2-ck" d="M' + r1(c.x + c.w - 17) + ' ' + r1(c.y + 9) + ' l3.5 3.5 l7 -7"/>';
      } else {
        out += '<path class="ml2-back" d="M' + r1(c.x + 8) + ' ' + r1(c.y + 8) + ' h' + r1(c.w - 16) + ' v' + r1(c.h - 16) + ' h' + r1(-(c.w - 16)) + ' z"/>';
      }
      return out + '</g>';
    }
    function timerSvg(){
      var g = G, x = g.tx, y = g.ty, R = g.tr, on = L.cond === 'delay', out = [];
      out.push('<g class="ml2-tim' + (on ? ' is-on' : '') + (L.phase === 'count' ? ' is-run' : '') + '">');
      out.push('<circle class="ml2-tim-b" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + R + '"/><rect class="ml2-tim-k" x="' + r1(x - 5) + '" y="' + r1(y - R - 7) + '" width="10" height="8" rx="2"/>');
      var frac = L.phase === 'count' ? L.left / DELAY_S : on ? 1 : 0;
      if(frac > 0){ var a = -Math.PI / 2 + frac * Math.PI * 2, r = R * 0.72, big = frac > 0.5 ? 1 : 0;
        out.push(frac >= 0.999 ? '<circle class="ml2-tim-f" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"/>' : '<path class="ml2-tim-f" d="M' + r1(x) + ' ' + r1(y) + ' L' + r1(x) + ' ' + r1(y - r) + ' A' + r1(r) + ' ' + r1(r) + ' 0 ' + big + ' 1 ' + r1(x + r * Math.cos(a)) + ' ' + r1(y + r * Math.sin(a)) + ' Z"/>'); }
      out.push('<circle class="ml2-tim-c" cx="' + r1(x) + '" cy="' + r1(y) + '" r="3"/></g>');
      var lab = timerLabel();
      out.push(txt(g.tlab[0], g.tlab[1] + 5, lab, 'ml2-timl', 'start'));
      return out.join('');
    }
    function classPct(cond){ return M.repeat(N, function(i){ return Math.round(1000 * ML.recallP(i + 1, N, cond === 'delay')) / 10; }); }
    function plotSvg(){
      var g = G, p = g.plot, out = [], f = L.drawn;
      out.push('<rect class="ml2-plotbg" x="' + r1(Math.min(p.x0, g.colX(0) - 22) - 8) + '" y="' + r1(p.y0 - 24) + '" width="' + r1(Math.max(p.x1, g.colX(N - 1) + 22) - Math.min(p.x0, g.colX(0) - 22) + 16) + '" height="' + r1(p.y1 - p.y0 + 48) + '" rx="12"/>');
      [0, 50, 100].forEach(function(v){ var y = g.Y(v); out.push('<line class="ml2-grid" x1="' + r1(g.colX(0) - 14) + '" y1="' + r1(y) + '" x2="' + r1(g.colX(N - 1) + 14) + '" y2="' + r1(y) + '"/>'); if(!g.one || true) out.push(txt(g.colX(0) - 20, y + 4, v + '%', 'ml2-tick', 'end')); });
      if(!g.one) for(var i = 0; i < N; i++) out.push(txt(g.colX(i), p.y1 + 18, String(i + 1), 'ml2-pos', 'middle'));
      out.push(txt(g.colX(0) - 4, p.y0 - 20, 'A typical class (model)', 'ml2-axt', 'start'));
      ['now', 'delay'].forEach(function(cd){
        var pc = classPct(cd), bold = cd === L.show, pts = pc.map(function(v, i){ return [g.colX(i), g.Y(v)]; });
        var n = Math.max(1, Math.round(f * (N - 1) * 100) / 100), d = '';
        for(var j = 0; j < N; j++){ if(j > n + 1e-9) break; d += (j ? 'L' : 'M') + r1(pts[j][0]) + ' ' + r1(pts[j][1]); }
        var jf = Math.floor(n), fr = n - jf; if(fr > 0 && jf + 1 < N) d += 'L' + r1(pts[jf][0] + (pts[jf + 1][0] - pts[jf][0]) * fr) + ' ' + r1(pts[jf][1] + (pts[jf + 1][1] - pts[jf][1]) * fr);
        out.push('<path class="ml2-curve is-' + cd + (bold ? ' is-bold' : '') + '" d="' + d + '"/>');
        if(cd === L.cond && f >= 1) pts.forEach(function(q, i){ out.push('<circle class="ml2-dot' + (L.hits[i] ? ' is-hit' : '') + '" cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + (L.hits[i] ? 6 : 4.5) + '"/>'); });
      });
      if(f >= 1){
        // the curve names, at the right end, clear of each other
        var a = classPct('now'), b = classPct('delay'), xa = g.colX(N - 1), ya = g.Y(a[N - 1]), yb = g.Y(b[N - 1]);
        var la = L.cond === 'now' ? 'At once (you)' : 'At once', lb = L.cond === 'delay' ? 'After counting (you)' : 'After counting';
        if(g.ph){ la = L.cond === 'now' ? 'At once (you)' : 'At once'; lb = L.cond === 'delay' ? 'Counting (you)' : 'Counting'; }
        var fs = 13, wa = tw(la, fs, 800) + 16, wb = tw(lb, fs, 800) + 16, xL = xa - 8;
        var pa = clamp(ya - 16, p.y0 + 10, p.y1 - 8), pb = clamp(yb + 16, p.y0 + 10, p.y1 + 4);
        if(Math.abs(pa - pb) < 26){ if(pa < pb) pb = pa + 26; else pa = pb + 26; }
        out.push(pill(xL, pa, la, 'is-now' + (L.show === 'now' ? ' is-solid' : ''), fs, 'end').svg);
        out.push(pill(xL, pb, lb, 'is-delay' + (L.show === 'delay' ? ' is-solid' : ''), fs, 'end').svg);
        void wa; void wb;
      }
      return out.join('');
    }
    function lowSvg(){
      var g = G, out = [];
      if(L.phase === 'ready'){
        var cy = (g.low[1] + g.low[3]) / 2;
        out.push(txt(g.W / 2, cy - 44, g.ph ? 'Ten words, one at a time. Then write them down.' : 'Ten words appear one at a time. Then write down every word you remember.', 'ml2-note', 'middle'));
      } else if(L.phase === 'study'){
        out.push(txt(g.W / 2, (g.low[1] + g.low[3]) / 2, 'Word ' + (L.i + 1) + ' of ' + N, 'ml2-big', 'middle'));
      } else if(L.phase === 'count'){
        var cy2 = (g.low[1] + g.low[3]) / 2;
        out.push('<rect class="ml2-paper" x="' + r1(g.low[0] + 6) + '" y="' + r1(g.low[1] + 4) + '" width="' + r1(g.low[2] - g.low[0] - 12) + '" height="' + r1(g.low[3] - g.low[1] - 8) + '" rx="10"/>');
        out.push(txt(g.W / 2, cy2 - 44, 'Count backward by 3s, out loud, from', 'ml2-note', 'middle'));
        out.push(txt(g.W / 2, cy2 + 16, String(L.startNum), 'ml2-huge', 'middle'));
        out.push(txt(g.W / 2, cy2 + 56, Math.ceil(L.left) + ' s', 'ml2-note', 'middle'));
      } else if(L.phase === 'done' || L.phase === 'reveal'){
        out.push(plotSvg());
      }
      return out.join('');
    }
    function paintList(){
      if(!G || st.tab !== 'list') return;
      var out = [];
      for(var i = 0; i < N; i++) out.push(cardSvg(i));
      out.push(timerSvg());
      out.push(lowSvg());
      if(L.phase === 'done' || L.phase === 'reveal'){
        var n = L.hits.filter(Boolean).length;
        out.push(txt(G.colX(N - 1) + 14, G.plot.y0 - 20, 'You: ' + n + ' of ' + N, 'ml2-you', 'end'));
      }
      gDyn.innerHTML = out.join('');
      // controls
      startB.hidden = L.phase !== 'ready';
      if(!startB.hidden){ var k = layer.scale(), bw = Math.min(G.ph ? 220 : 260, G.W - 2 * G.pad); startB.style.left = ((G.W - bw) / 2) * k + 'px'; startB.style.top = (((G.low[1] + G.low[3]) / 2) - 26) * k + 'px'; startB.style.width = bw * k + 'px'; }
      timerTap.el.hidden = false;
      timerTap.place([G.tx - G.tr - 6, G.ty - G.tr - 10, (G.ph ? 2 * G.tr + 12 : 2 * G.tr + 12 + tw(timerLabel(), 14, 700) + 14), 2 * G.tr + 16]);
      timerTap.pressed(L.cond === 'delay');
      timerTap.el.setAttribute('aria-disabled', String(L.phase === 'study' || L.phase === 'count' || L.phase === 'recall'));
      pad.hidden = L.phase !== 'recall';
      if(!pad.hidden){ var k2 = layer.scale(); pad.style.left = (G.low[0] + 6) * k2 + 'px'; pad.style.top = (G.low[1] + 4) * k2 + 'px'; pad.style.width = (G.low[2] - G.low[0] - 12) * k2 + 'px'; pad.style.height = (G.low[3] - G.low[1] - 8) * k2 + 'px'; }
      sceneBox.setAttribute('aria-label', listLabel());
    }
    function timerLabel(){
      if(L.phase === 'count') return Math.ceil(L.left) + ' s of counting left';
      if(L.phase === 'done') return G && G.ph ? (L.show === 'delay' ? 'Tap: the class at once' : 'Tap: the class after counting') : (L.show === 'delay' ? 'Tap the timer: the class at once' : 'Tap the timer: the class after counting');
      if(L.phase === 'ready') return L.cond === 'delay' ? 'Timer on: count 30 s first' : 'Timer off: recall at once';
      return L.cond === 'delay' ? 'Timer on: count 30 s first' : 'Timer off: recall at once';
    }
    function listLabel(){
      if(L.phase === 'done' || L.phase === 'reveal') return 'Ten word cards; you recalled positions ' + L.hits.map(function(h, i){ return h ? i + 1 : null; }).filter(Boolean).join(', ') + '. Class curves: at once and after counting.';
      return 'Ten word cards on a desk, a kitchen timer ' + (L.cond === 'delay' ? 'set for 30 seconds of counting.' : 'switched off.');
    }
    function causeList(){
      if(L.phase === 'ready') return cause.set([{ t: 'Study 10 words', role: 'you' }, { t: L.cond === 'delay' ? 'count 30 s' : 'recall at once', role: L.cond === 'delay' ? 'int' : 'you' }, { t: 'which positions stick?', role: 'ink' }]);
      if(L.phase === 'study') return cause.set([{ t: 'Word ' + (L.i + 1) + ' of ' + N, role: 'you' }, { t: 'hold as many as you can', role: 'ink' }]);
      if(L.phase === 'count') return cause.set([{ t: 'Counting backward', role: 'int' }, { t: 'fills short term memory', role: 'ink' }]);
      if(L.phase === 'recall') return cause.set([{ t: 'Type every word you remember', role: 'you' }, { t: L.hits.filter(Boolean).length + ' so far', role: 'ink' }]);
      var d = L.show === 'delay';
      cause.set(d ? [{ t: '30 s of counting', role: 'int' }, { t: 'last words pushed out', role: 'int' }, { t: 'recency gone, primacy stays', role: 'ink' }] :
        [{ t: 'At once', role: 'you' }, { t: 'last words still in short term', role: 'you' }, { t: 'both ends high', role: 'ink' }]);
    }
    function takeList(){ return L.show === 'delay' ? 'Counting pushed the last words out of short term memory: recency gone.' : 'First words reach long term memory; the last are still in short term.'; }
    function setTimer(fn, ms){ var t = setTimeout(function(){ timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); return t; }
    function clearTimers(){ timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(L.raf); cancelAnimationFrame(F.anim); cancelAnimationFrame(I.raf); }
    function animFlip(i, up, then){
      if(K.reduced()){ L.flip[i] = { s: 1, up: up }; paintList(); if(then) then(); return; }
      var t0 = performance.now(), D = 260, was = (L.flip[i] || {}).up;
      (function fr(t){
        var f = clamp((t - t0) / D, 0, 1), s = f < 0.5 ? 1 - f * 2 : (f - 0.5) * 2;
        L.flip[i] = { s: s, up: f < 0.5 ? was : up }; paintList();
        if(f < 1) L.raf = requestAnimationFrame(fr); else if(then) then();
      })(t0);
    }
    function resetList(){
      clearTimers(); L.phase = 'ready'; L.i = -1; L.flip = {}; L.typed = []; L.hits = []; L.extra = []; L.drawn = 0; L.left = DELAY_S; L.show = L.cond;
      padIn.value = ''; padX.textContent = ''; paintList(); causeList(); showCue();
    }
    function startList(){
      if(L.phase !== 'ready') return;
      hideCue(false); L.phase = 'study'; L.i = -1; L.flip = {}; L.hits = M.repeat(N, function(){ return 0; }); L.typed = []; L.extra = [];
      say('Study the words. ' + N + ' words, one every ' + (STUDY_MS / 1000) + ' seconds.');
      nextWord();
    }
    function nextWord(){
      L.i++;
      if(L.i >= N){ return L.cond === 'delay' ? startCount() : startRecall(); }
      paintList(); causeList(); say(L.words[L.i]);
      animFlip(L.i, true, function(){ setTimer(function(){ animFlip(L.i, false, function(){ setTimer(nextWord, 120); }); }, STUDY_MS - 380); });
    }
    function startCount(){
      L.phase = 'count'; L.left = DELAY_S; L.startNum = 300 + Math.floor(Math.random() * 600);
      paintList(); causeList(); say('Count backward by threes from ' + L.startNum + ' for 30 seconds.');
      var t0 = performance.now();
      (function tick(t){
        if(L.phase !== 'count') return;
        L.left = Math.max(0, DELAY_S - (t - t0) / 1000);
        paintList();
        if(L.left <= 0){ startRecall(); return; }
        L.raf = requestAnimationFrame(tick);
      })(t0);
    }
    function startRecall(){
      L.phase = 'recall'; L.i = -1; paintList(); causeList();
      say('Type each word you remember, then press Enter.');
      setTimer(function(){ try{ padIn.focus({ preventScroll: window.innerWidth > 640 }); }catch(e){} }, 60);
    }
    function takeTyped(){
      var parts = padIn.value.split(/[\s,]+/).map(function(x){ return x.trim(); }).filter(Boolean);
      if(!parts.length){ padIn.value = ''; return; }
      L.typed = L.typed.concat(parts); padIn.value = '';
      var sc = ML.score(L.words, L.typed), was = L.hits.slice();
      L.hits = sc.hits; L.extra = sc.extra;
      var lit = [];
      sc.hits.forEach(function(h, i){ if(h && !was[i]){ lit.push(i); animFlip(i, true); } });
      padX.textContent = L.extra.length ? 'Not on the list: ' + L.extra.join(', ') : '';
      causeList();
      say(lit.length ? lit.map(function(i){ return L.words[i] + ', position ' + (i + 1); }).join('; ') : 'Not on the list: ' + parts.join(', '));
    }
    function finishList(){
      if(L.phase !== 'recall') return;
      L.phase = 'reveal'; L.show = L.cond; L.drawn = 0;
      for(var i = 0; i < N; i++) L.flip[i] = { s: 1, up: true };
      try{ padIn.blur(); }catch(e){}
      causeList(); paintList();
      var t0 = performance.now(), D = K.reduced() ? 1 : 900;
      (function fr(t){
        L.drawn = K.reduced() ? 1 : ease(clamp((t - t0) / D, 0, 1)); paintList();
        if(L.drawn < 1){ L.raf = requestAnimationFrame(fr); return; }
        L.phase = 'done'; paintList(); causeList(); cause.take(takeList());
        var n = L.hits.filter(Boolean).length, a = L.hits.slice(0, 3).filter(Boolean).length, z = L.hits.slice(N - 3).filter(Boolean).length;
        say('You recalled ' + n + ' of ' + N + ': ' + a + ' of the first 3 and ' + z + ' of the last 3. ' + takeList());
      })(t0);
    }
    function toggleTimer(){
      if(L.phase === 'study' || L.phase === 'count' || L.phase === 'recall') return;
      if(L.phase === 'ready'){ L.cond = L.cond === 'delay' ? 'now' : 'delay'; L.show = L.cond; paintList(); causeList(); say(L.cond === 'delay' ? 'Timer on: you will count backward for 30 seconds before recall.' : 'Timer off: you will recall at once.'); return; }
      // after recall: compare the class in the other condition (your own words stay as they were)
      L.show = L.show === 'delay' ? 'now' : 'delay'; paintList(); causeList();
      setTimer(function(){ if(L.phase === 'done') cause.take(takeList()); }, 1400);
      say((L.show === 'delay' ? 'The class after 30 seconds of counting: ' : 'The class recalling at once: ') + takeList());
    }

    /* ================================================================ 2 forgetting */
    function revs(){ return F.cram ? [1, 1.04, 1.08] : F.reviews.slice(); }
    function kept(d, list){ return ML.retention(list || revs(), d); }
    function nextSpaced(){
      var r = F.reviews.slice().sort(function(a, b){ return a - b; });
      if(!r.length) return 1;
      var last = r[r.length - 1], gap = r.length > 1 ? last - r[r.length - 2] : last;
      var d = Math.min(29, last + Math.max(2, gap * 2));
      while(d <= 29 && !freeDay(d)) d++;
      return d <= 29 ? d : null;
    }
    function minGap(){ return G && G.X ? Math.max(2, Math.ceil(30 / (G.X(1) - G.X(0)))) : 2; }
    function freeDay(d){ var m = minGap(); return F.reviews.every(function(x){ return Math.abs(x - d) >= m; }); }
    function addReview(d){
      if(d == null || F.reviews.length >= 5) return false;
      if(F.cram){ F.cram = false; F.reviews = F.saved.slice(); }
      // the nearest free day (reviews sit at least 2 days apart, so each can be tapped)
      var best = null;
      for(var k = 0; k <= 29; k++){ [d - k, d + k].forEach(function(x){ if(best == null && x >= 1 && x <= 29 && freeDay(x)) best = x; }); if(best != null) break; }
      if(best == null) return false;
      F.reviews.push(best); F.reviews.sort(function(a, b){ return a - b; });
      placeForget(); animateCurve(); sayForget('Review added on day ' + best + '.');
      return true;
    }
    function removeReview(d){ F.reviews = F.reviews.filter(function(x){ return x !== d; }); placeForget(); animateCurve(); sayForget('Review on day ' + d + ' removed.'); }
    function toggleCram(){
      if(!F.cram){ F.saved = F.reviews.slice(); F.cram = true; } else { F.cram = false; F.reviews = F.saved.slice(); }
      cramB.setAttribute('aria-pressed', String(F.cram));
      placeForget(); animateCurve(); sayForget(F.cram ? 'Cram: three reviews on day 1.' : 'Cram off.');
    }
    // a change of reviews is animated: the curve morphs from the old one to the new one (the number reads the drawn curve)
    function curvePts(list){ return ML.curve(list, 30).map(function(q){ return q[1]; }); }
    var drawnC = null;
    function animateCurve(){
      var to = curvePts(revs()), from = drawnC || to.slice();
      cancelAnimationFrame(F.anim);
      if(K.reduced()){ drawnC = to; paintForget(); return; }
      var t0 = performance.now(), D = 520;
      (function fr(t){
        var f = ease(clamp((t - t0) / D, 0, 1));
        drawnC = to.map(function(v, i){ return from[i] + (v - from[i]) * f; });
        paintForget();
        if(f < 1) F.anim = requestAnimationFrame(fr); else { drawnC = to; paintForget(); }
      })(t0);
    }
    function drawnAt(d){ if(!drawnC) drawnC = curvePts(revs()); var i = clamp(d * 10, 0, 300), a = Math.floor(i), b = Math.min(300, a + 1); return drawnC[a] + (drawnC[b] - drawnC[a]) * (i - a); }
    function paintForget(){
      if(!G || st.tab !== 'forget') return;
      var g = G, p = g.plot, out = [], day = F.day, preview = F.drag && F.drag.day != null ? F.drag.day : null;
      var list = revs(), curve = drawnC || curvePts(list);
      if(preview != null){ curve = curvePts(list.concat([preview])); }
      var playing = player.playing(), upto = playing ? day : 30;
      // the curve with your reviews (cerulean), drawn up to the day while the month plays
      var d = '';
      for(var i = 0; i <= Math.round(upto * 10); i++) d += (i ? 'L' : 'M') + r1(g.X(i / 10)) + ' ' + r1(g.Y(curve[i]));
      out.push('<path class="ml2-c1' + (preview != null ? ' is-preview' : '') + '" d="' + d + '"/>');
      // reviews: cards standing on the calendar, a line up to the jump
      var shownRev = preview != null ? list.concat([preview]) : list;
      var cramDrawn = false;
      shownRev.forEach(function(rd){
        var x = g.X(rd), isPrev = rd === preview && preview != null;
        if(F.cram && !isPrev){ if(cramDrawn) return; cramDrawn = true; }
        out.push('<line class="ml2-rline' + (isPrev ? ' is-preview' : '') + '" x1="' + r1(x) + '" y1="' + r1(p.y1) + '" x2="' + r1(x) + '" y2="' + r1(g.Y(100)) + '"/>');
        var cw = g.ph ? 22 : 26, chh = g.ph ? 16 : 18, cy = p.y1 - chh - 3;
        var stack = F.cram && !isPrev ? 3 : 1;
        for(var s = stack - 1; s >= 0; s--) out.push('<rect class="ml2-rcard' + (isPrev ? ' is-preview' : '') + '" x="' + r1(x - cw / 2 + s * 3) + '" y="' + r1(cy - s * 3) + '" width="' + cw + '" height="' + chh + '" rx="3"/>');
      });
      // the cursor (the day you look at) and its number
      var dk = Math.round(day * 10) / 10, v = preview != null ? curve[Math.round(day * 10)] : drawnAt(day), cx = g.X(day), cy2 = g.Y(v);
      out.push('<line class="ml2-cursor" x1="' + r1(cx) + '" y1="' + r1(p.y0 - 6) + '" x2="' + r1(cx) + '" y2="' + r1(p.y1) + '"/>');
      out.push('<circle class="ml2-cdot" cx="' + r1(cx) + '" cy="' + r1(cy2) + '" r="6"/>');
      var lab = 'Day ' + Math.round(dk) + ': ' + Math.round(v) + '% kept', fs = g.ph ? 13 : 14, lw = tw(lab, fs, 800) + 16, side = cx + 12 + lw > p.x1 + 8 ? 'end' : 'start';
      var ly = clamp(cy2 - 22, p.y0 + 2, p.y1 - 30);
      out.push(pill(side === 'end' ? cx - 12 : cx + 12, ly, lab, 'is-you is-solid', fs, side).svg);
      // the no review curve's name (kept off the pill and the cursor)
      var nlx = g.c0lab[0], nly = g.c0lab[1], nw2 = tw('No review', 13, 800) / 2 + 10;
      if(Math.abs(nlx - cx) < nw2) nlx = cx + (cx < g.X(15) ? nw2 + 4 : -nw2 - 4);
      if(Math.abs(nly - ly) < 26 && (side === 'start' ? nlx + nw2 > cx && nlx - nw2 < cx + 12 + lw : nlx - nw2 < cx && nlx + nw2 > cx - 12 - lw)) nly = nly + 28 < p.y1 - 6 ? nly + 28 : nly - 50;
      out.push(txt(nlx, nly, 'No review', 'ml2-c0t', 'middle'));
      // the fact card on the fridge: its ink is the percent kept on this day
      var c = g.card, ink = clamp(v / 100, 0, 1), fsz = g.ph ? 20 : 26;
      out.push('<g class="ml2-fact"><rect class="ml2-index" x="' + r1(c[0]) + '" y="' + r1(c[1]) + '" width="' + r1(c[2]) + '" height="' + r1(c[3]) + '" rx="6" filter="url(#ml2f-sh)"/>' +
        '<line class="ml2-redline" x1="' + r1(c[0] + 8) + '" y1="' + r1(c[1] + 24) + '" x2="' + r1(c[0] + c[2] - 8) + '" y2="' + r1(c[1] + 24) + '"/>' +
        '<circle class="ml2-magnet" cx="' + r1(c[0] + c[2] / 2) + '" cy="' + r1(c[1] + 2) + '" r="7"/>' +
        txt(c[0] + c[2] / 2, c[1] + c[3] * 0.56 + fsz * 0.2, 'el perro = the dog', 'ml2-ink', 'middle', ' font-size="' + fsz + '" style="opacity:' + ink.toFixed(3) + '"') +
        txt(c[0] + c[2] / 2, c[1] + c[3] - 10, Math.round(v) + '% of the ink left on day ' + Math.round(dk), 'ml2-inkt', 'middle') + '</g>');
      if(!g.ph) out.push(txt(g.fr[0] + g.fr[2] / 2, g.card[1] - 14, 'What you learned on day 0', 'ml2-frt', 'middle'));
      if(!g.ph) out.push(txt(g.deckAt[0] + g.deckAt[2] / 2, g.deckAt[1] - 12, 'Drag a review onto a day', 'ml2-frt', 'middle'));
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'Forgetting curve over 30 days' + (list.length ? ' with reviews on day ' + (F.cram ? '1 (three, crammed)' : F.reviews.join(', ')) : ' with no review') + '. Day ' + Math.round(dk) + ': ' + Math.round(v) + '% kept.');
      if(!F.drag) causeForget(v);
    }
    function causeForget(v){
      var list = revs(), n = list.length, d30 = Math.round(drawnAt(30)), base = Math.round(kept(30, []));
      if(!n) return cause.set([{ t: 'No review', role: 'ink' }, { t: 'fast fade, then slow', role: 'int' }, { t: 'day 30: ' + d30 + '% kept', role: 'you' }]);
      if(F.cram) return cause.set([{ t: '3 reviews on day 1', role: 'int' }, { t: 'little forgotten yet', role: 'ink' }, { t: 'day 30: ' + d30 + '% (no review ' + base + '%)', role: 'you' }]);
      cause.set([{ t: n + (n === 1 ? ' review' : ' spaced reviews'), role: 'int' }, { t: 'each slows the fade', role: 'ink' }, { t: 'day 30: ' + d30 + '% (no review ' + base + '%)', role: 'you' }]);
    }
    function takeForget(){ var list = revs(); return !list.length ? 'Most forgetting comes in the first days. Drag a review onto a day.' : F.cram ? 'Cramming reviews before you forget anything adds little. Spread them out.' : 'Reviews spaced out, after a little forgetting, keep the most.'; }
    function sayForget(pre){ var v = Math.round(drawnAt(F.day)); say((pre ? pre + ' ' : '') + 'Day ' + Math.round(F.day) + ': ' + v + '% kept. Day 30: ' + Math.round(kept(30)) + '%.'); }
    function placeForget(){
      if(!G || st.tab !== 'forget') return;
      var g = G, k = layer.scale(), p = g.plot;
      var dk = g.deckAt; deck.style.left = dk[0] * k + 'px'; deck.style.top = dk[1] * k + 'px'; deck.style.width = dk[2] * k + 'px'; deck.style.height = dk[3] * k + 'px';
      deck.setAttribute('aria-disabled', String(F.reviews.length >= 5 && !F.cram));
      var ca = g.cramAt; cramB.style.left = ca[0] * k + 'px'; cramB.style.top = ca[1] * k + 'px'; cramB.style.width = ca[2] * k + 'px'; cramB.style.height = ca[3] * k + 'px';
      cramB.setAttribute('aria-pressed', String(F.cram));
      scrub.place([p.x0, p.y0, p.x1, p.y1]);
      // one tap target per placed review (or the cram stack): tap to remove
      revTaps.forEach(function(t){ t.el.remove(); }); revTaps = [];
      var items = F.cram ? [1] : F.reviews;
      items.forEach(function(d){
        var x = g.X(d), near = items.filter(function(e){ return e !== d; }).map(function(e){ return Math.abs(g.X(e) - x); }), w = Math.max(16, Math.min(36, near.length ? Math.min.apply(null, near) - 2 : 36)), h = 44;
        var t = K.tap(layer, { key: null, label: F.cram ? 'Crammed reviews on day 1: tap to remove' : 'Review on day ' + d + ': tap to remove', box: [x - w / 2, p.y1 - h + 6, w, h], chip: false,
          onClick: function(){ hideCue(true); if(F.cram) toggleCram(); else removeReview(d); } });
        t.el.classList.add('ml2-rtap');
        revTaps.push(t);
      });
    }
    // dragging a review card from the deck
    (function(){
      var pid = null, sx = 0, sy = 0, moved = false;
      function dayAt(e){
        var r = sceneBox.getBoundingClientRect(), k = layer.scale(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, p = G.plot;
        if(x < p.x0 - 20 || x > p.x1 + 20 || y < p.y0 - 40 || y > p.y1 + 60) return null;
        return clamp(Math.round((x - p.x0) / (p.x1 - p.x0) * 30), 1, 29);
      }
      deck.addEventListener('pointerdown', function(e){
        if(pid != null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        pid = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
        try{ deck.setPointerCapture(pid); }catch(x){}
        e.preventDefault(); hideCue(true);
      });
      deck.addEventListener('pointermove', function(e){
        if(e.pointerId !== pid) return;
        if(!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
        if(!moved){ moved = true; deckUsed(); tourDid('deck'); if(player.playing()) player.stop(); F.drag = { day: null }; ghost.hidden = false; }
        var r = sceneBox.getBoundingClientRect();
        ghost.style.left = (e.clientX - r.left) + 'px'; ghost.style.top = (e.clientY - r.top) + 'px';
        var d = dayAt(e);
        if(d != null && !F.cram){ var ok = null; for(var k = 0; k <= 29 && ok == null; k++) [d - k, d + k].forEach(function(x){ if(ok == null && x >= 1 && x <= 29 && freeDay(x)) ok = x; }); d = ok; }
        if(d !== F.drag.day){ F.drag.day = d; paintForget(); if(d != null) cause.set([{ t: 'Review on day ' + d, role: 'int' }, { t: 'back to 100%', role: 'you' }, { t: 'let go to add it', role: 'ink' }]); }
      });
      function end(e){
        if(e.pointerId !== pid) return;
        pid = null; ghost.hidden = true;
        var d = F.drag ? F.drag.day : null; F.drag = null;
        if(moved){ if(d != null) addReview(d); else { paintForget(); } }
        else { deckUsed(); tourDid('deck'); if(F.reviews.length < 5 || F.cram) addReview(nextSpaced()); }
      }
      deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
      deck.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); deckUsed(); tourDid('deck'); addReview(nextSpaced()); } });
    })();

    /* ================================================================ 3 interference */
    function recall(k){
      cancelAnimationFrame(I.raf);
      I.want = k; I.done = false; I.t = 0;
      lockTaps.forEach(function(t, j){ t.pressed((j === 0 ? 'old' : 'nw') === k); });
      var t0 = performance.now(), D = K.reduced() ? 1 : 1700;
      (function fr(t){
        I.t = K.reduced() ? 1 : clamp((t - t0) / D, 0, 1); paintInterf();
        if(I.t < 1){ I.raf = requestAnimationFrame(fr); return; }
        I.done = true; paintInterf(); cause.take(takeInterf());
        say((k === 'old' ? 'Trying to recall last year’s code, 24-8-31: this year’s 5 and 40 come out instead. Retroactive interference: new learning disrupts old.' : 'Trying to recall this year’s code, 17-5-40: last year’s 8 and 31 come out instead. Proactive interference: old learning disrupts new.'));
      })(t0);
    }
    function takeInterf(){ return I.want === 'old' ? 'Retro means backward: the new code reaches back and disrupts the old one.' : 'Pro means forward: the old code reaches forward and disrupts the new one.'; }
    function kidSvg(x, y, h){
      var rk = window.LevlFx.art.cast({ x: x, y: y, h: h, age: 16, who: 'adult3', pose: 'phone', facing: 1 });
      if(rk) return { svg: '<g class="ml2-kid">' + rk.svg + '</g>', top: y - h * 1.02 };
      // a student seen from the front, backpack straps, thinking
      var hr = h * 0.12, out = [];
      out.push('<g class="ml2-kid"><path class="ml2-kid-leg" d="M' + r1(x - h * 0.08) + ' ' + r1(y) + ' L' + r1(x - h * 0.07) + ' ' + r1(y - h * 0.42) + ' M' + r1(x + h * 0.08) + ' ' + r1(y) + ' L' + r1(x + h * 0.07) + ' ' + r1(y - h * 0.42) + '"/>');
      out.push('<path class="ml2-kid-body" d="M' + r1(x - h * 0.16) + ' ' + r1(y - h * 0.4) + ' Q' + r1(x - h * 0.18) + ' ' + r1(y - h * 0.74) + ' ' + r1(x) + ' ' + r1(y - h * 0.76) + ' Q' + r1(x + h * 0.18) + ' ' + r1(y - h * 0.74) + ' ' + r1(x + h * 0.16) + ' ' + r1(y - h * 0.4) + ' Z"/>');
      out.push('<path class="ml2-kid-strap" d="M' + r1(x - h * 0.1) + ' ' + r1(y - h * 0.74) + ' L' + r1(x - h * 0.12) + ' ' + r1(y - h * 0.46) + ' M' + r1(x + h * 0.1) + ' ' + r1(y - h * 0.74) + ' L' + r1(x + h * 0.12) + ' ' + r1(y - h * 0.46) + '"/>');
      out.push('<path class="ml2-kid-arm" d="M' + r1(x - h * 0.16) + ' ' + r1(y - h * 0.7) + ' Q' + r1(x - h * 0.26) + ' ' + r1(y - h * 0.55) + ' ' + r1(x - h * 0.12) + ' ' + r1(y - h * 0.82) + '"/>');
      out.push('<path class="ml2-kid-arm" d="M' + r1(x + h * 0.16) + ' ' + r1(y - h * 0.7) + ' Q' + r1(x + h * 0.25) + ' ' + r1(y - h * 0.56) + ' ' + r1(x + h * 0.2) + ' ' + r1(y - h * 0.42) + '"/>');
      var hy = y - h * 0.76 - hr * 1.05;
      out.push('<circle class="ml2-kid-head" cx="' + r1(x) + '" cy="' + r1(hy) + '" r="' + r1(hr) + '"/><path class="ml2-kid-hair" d="M' + r1(x - hr) + ' ' + r1(hy - hr * 0.1) + ' Q' + r1(x - hr * 0.9) + ' ' + r1(hy - hr * 1.25) + ' ' + r1(x) + ' ' + r1(hy - hr * 1.1) + ' Q' + r1(x + hr * 1.0) + ' ' + r1(hy - hr * 1.2) + ' ' + r1(x + hr) + ' ' + r1(hy - hr * 0.05) + ' Q' + r1(x + hr * 0.5) + ' ' + r1(hy - hr * 0.6) + ' ' + r1(x - hr) + ' ' + r1(hy - hr * 0.1) + 'Z"/>');
      out.push('<circle class="ml2-kid-eye" cx="' + r1(x - hr * 0.36) + '" cy="' + r1(hy) + '" r="' + r1(hr * 0.1) + '"/><circle class="ml2-kid-eye" cx="' + r1(x + hr * 0.36) + '" cy="' + r1(hy) + '" r="' + r1(hr * 0.1) + '"/>');
      out.push('<path class="ml2-kid-mouth" d="M' + r1(x - hr * 0.25) + ' ' + r1(hy + hr * 0.45) + ' q' + r1(hr * 0.25) + ' ' + r1(-hr * 0.08) + ' ' + r1(hr * 0.5) + ' 0"/></g>');
      return { svg: out.join(''), top: hy - hr * 1.2 };
    }
    function paintInterf(){
      if(!G || st.tab !== 'interf') return;
      var g = G, out = [], kid = kidSvg(g.kid[0], g.kid[1], g.kidH);
      out.push(kid.svg);
      var k = I.want, t = I.t;
      // the thought bubble: the code being recalled, three numbers, some of them the other code's
      var bw = g.ph ? Math.min(g.W - 2 * g.pad, 240) : 320, bh = g.bubH, bx = g.W / 2 - bw / 2, by = g.bub[1];
      var tailY = kid.top;
      out.push('<g class="ml2-bub' + (k ? ' is-on' : '') + '"><rect x="' + r1(bx) + '" y="' + r1(by) + '" width="' + r1(bw) + '" height="' + bh + '" rx="' + (bh / 2) + '"/>' +
        '<circle cx="' + r1(g.W / 2 - 6) + '" cy="' + r1(by + bh + (tailY - by - bh) * 0.35) + '" r="7"/><circle cx="' + r1(g.W / 2 - 2) + '" cy="' + r1(by + bh + (tailY - by - bh) * 0.7) + '" r="4"/></g>');
      if(!k){
        out.push(txt(g.W / 2, by + bh / 2 + 5, g.ph ? 'Tap a locker to recall its code' : 'Tap a locker to recall its code', 'ml2-bubq', 'middle'));
      } else {
        var want = CODES[k], other = CODES[k === 'old' ? 'nw' : 'old'], fs = g.ph ? 24 : 30;
        // which numbers intrude: the 2nd and 3rd (the start is right), shown flying in from the other locker
        var slots = [want[0], other[1], other[2]], intr = [false, true, true];
        var gapX = bw / 4, sx = bx + gapX * 0.7;
        out.push(txt(bx + bw / 2, by + 18, k === 'old' ? 'Last year’s code was…' : 'This year’s code is…', 'ml2-bubs', 'middle'));
        var lb = g.lk[k === 'old' ? 'nw' : 'old'], fromX = lb[0] + lb[2] / 2, fromY = lb[1] + lb[3] * 0.62 + 12;
        slots.forEach(function(v, i){
          var x = sx + i * gapX * 1.15 + gapX * 0.15, y = by + bh - (g.ph ? 14 : 16), f = clamp(t * 1.6 - 0.25 - i * 0.18, 0, 1), e = ease(f);
          if(!intr[i]){ out.push(txt(x, y, String(v), 'ml2-num', 'middle', ' font-size="' + fs + '" style="opacity:' + clamp(t * 4, 0, 1).toFixed(2) + '"')); }
          else if(f > 0){
            var cx = fromX + (x - fromX) * e, cy = fromY + (y - fromY) * e - Math.sin(Math.PI * e) * 40;
            out.push(txt(cx, cy, String(v), 'ml2-num is-intr', 'middle', ' font-size="' + fs + '"'));
          }
          if(i < 2 && t > 0.2) out.push(txt(x + gapX * 0.6, y - fs * 0.1, '-', 'ml2-dash', 'middle', ' font-size="' + Math.round(fs * 0.8) + '"'));
        });
        // the arrow of interference, under the time axis: from the intruding memory to the one being recalled, named
        if(t >= 0.75){
          var a = clamp((t - 0.75) / 0.25, 0, 1), xo = g.lk.old[0] + g.lk.old[2] / 2, xn = g.lk.nw[0] + g.lk.nw[2] / 2;
          var x0 = k === 'old' ? xn : xo, x1 = k === 'old' ? xo : xn, dir = x1 > x0 ? 1 : -1, y0 = g.arrY, xe = x0 + (x1 - x0) * a;
          out.push('<line class="ml2-iarrow" x1="' + r1(x0) + '" y1="' + r1(y0) + '" x2="' + r1(xe - dir * 10) + '" y2="' + r1(y0) + '"/>');
          if(a >= 1){ out.push('<path class="ml2-iarrowh" d="M' + r1(x1) + ' ' + r1(y0) + ' l' + r1(-dir * 14) + ' -8 v16 z"/>');
            var nm = k === 'old' ? (g.ph ? 'Retroactive: new on old' : 'Retroactive: the new code disrupts the old') : (g.ph ? 'Proactive: old on new' : 'Proactive: the old code disrupts the new');
            out.push(pill((x0 + x1) / 2, y0, nm, 'is-int is-solid', g.ph ? 13 : 15).svg); }
        }
      }
      gDyn.innerHTML = out.join('');
      lockTaps.forEach(function(tp, j){ var b = g.lk[j === 0 ? 'old' : 'nw']; tp.el.hidden = false; tp.place([b[0] - 4, b[1] - 4, b[2] + 8, b[3] + 8]); });
      sceneBox.setAttribute('aria-label', 'Two lockers: last year’s code 24-8-31 and this year’s 17-5-40, a student between them.' + (k && I.done ? (k === 'old' ? ' Recalling last year’s code, the new numbers intrude: retroactive interference.' : ' Recalling this year’s code, the old numbers intrude: proactive interference.') : ''));
      if(!k) cause.set([{ t: 'Two similar codes', role: 'ink' }, { t: 'tap one to recall it', role: 'you' }]);
      else if(!I.done) cause.set([{ t: k === 'old' ? 'Recall last year’s code' : 'Recall this year’s code', role: 'you' }, { t: '…', role: 'ink' }]);
      else cause.set(k === 'old' ? [{ t: 'Recall last year’s code', role: 'you' }, { t: 'this year’s gets in', role: 'int' }, { t: 'retroactive', role: 'int' }] :
        [{ t: 'Recall this year’s code', role: 'you' }, { t: 'last year’s gets in', role: 'int' }, { t: 'proactive', role: 'int' }]);
    }

    /* ================================================================ tabs, cue, tour */
    var CUE = {
      list: { text: 'Tap Start', at: function(){ return G && G.low ? [G.W / 2, (G.low[1] + G.low[3]) / 2 + 30] : [0, 0]; }, side: 'below' },
      forget: { text: 'Drag a review onto a day', at: function(){ return G && G.deckAt ? (G.ph ? [G.deckAt[0] + G.deckAt[2] / 2, G.fr[1] + G.fr[3] + 4] : [G.deckAt[0] + G.deckAt[2], G.deckAt[1] + G.deckAt[3] / 2]) : [0, 0]; }, side: function(){ return G && !G.ph ? 'right' : 'below'; } },
      interf: { text: 'Tap a locker', at: function(){ return G && G.lk ? [G.lk.old[0] + G.lk.old[2] / 2, G.lk.old[1] + G.lk.old[3] * 0.78] : [0, 0]; }, side: 'below' } };
    var cues = {};
    TABS.forEach(function(t){ var co = { key: 'appsych-memory-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); } };
      Object.defineProperty(co, 'side', { get: function(){ var sd = CUE[t.value].side; return typeof sd === 'function' ? sd() : sd; } });
      cues[t.value] = K.cue(layer, co); });
    function hideCue(used){ var c = cues[st.tab]; if(c && c.active()) c.hide(used); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(st.tab === 'list' && L.phase !== 'ready') return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      list: [{ id: 'timer', text: 'The timer: recall at once, or count backward for 30 seconds first.', target: function(){ return timerTap.el; } },
        { id: 'start', text: 'Start shows ten words, one at a time. Then type the ones you remember.', target: function(){ return startB.hidden ? sceneBox : startB; } },
        { id: 'read', text: 'Your words light up in place; the class curve shows which positions stick.', target: function(){ return sceneBox; } }],
      forget: [{ id: 'deck', text: 'Drag a review card onto a day. A tap adds the next spaced review.', target: function(){ return deck; } },
        { id: 'read', text: 'The card’s ink is what is left on the day you look at.', target: function(){ return sceneBox.querySelector('.ml2-fact') || sceneBox; } },
        { id: 'cram', text: 'Compare: three reviews crammed on day 1.', target: function(){ return cramB; } }],
      interf: [{ id: 'lock', text: 'Tap a locker to recall its code.', target: function(){ return lockTaps[0].el; } },
        { id: 'read', text: 'The arrow shows which memory gets in the way, and its name.', target: function(){ return sceneBox; } }] };
    var tours = {};
    TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-memory-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }

    function setTab(v){
      if(v === st.tab) return;
      stopAll(); hideCue(false);
      if(st.tab === 'list' && L.phase !== 'ready' && L.phase !== 'done') resetList();
      st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]);
      try{ history.replaceState(null, '', location.pathname + location.search + '#' + { list: 'list', forget: 'forgetting', interf: 'interference' }[v]); }catch(e){}
      layoutNow(true); showCue();
    }
    function showFor(){
      var t = st.tab;
      startB.hidden = t !== 'list' || L.phase !== 'ready'; timerTap.el.hidden = t !== 'list'; pad.hidden = t !== 'list' || L.phase !== 'recall';
      newList.hidden = t !== 'list';
      deck.hidden = t !== 'forget'; cramB.hidden = t !== 'forget'; clearB.hidden = t !== 'forget'; player.el.hidden = t !== 'forget'; scrub.el.hidden = t !== 'forget';
      revTaps.forEach(function(x){ x.el.hidden = t !== 'forget'; });
      lockTaps.forEach(function(x){ x.el.hidden = t !== 'interf'; });
    }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect();
      if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === H && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H); svg.setAttribute('width', Wd); svg.setAttribute('height', H);
      G = geo(Wd, H); drawStatic(); showFor();
      if(st.tab === 'list'){ paintList(); causeList(); if(L.phase === 'done') cause.take(takeList()); }
      else if(st.tab === 'forget'){ placeForget(); paintForget(); }
      else paintInterf();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    function stopAll(){
      if(player.playing()) player.stop();
      cancelAnimationFrame(F.anim); if(drawnC) drawnC = curvePts(revs());
      cancelAnimationFrame(I.raf); if(I.want && !I.done){ I.t = 1; I.done = true; }
      TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); });
    }

    /* ================================================================ "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec ml2-ref';
    var none30 = Math.round(ML.retention([], 30)), sp30 = Math.round(ML.retention([1, 3, 7], 30)), ms30 = Math.round(ML.retention([1, 1.04, 1.08], 30));
    ref.innerHTML = '<p class="ml2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">Word list: the serial position effect</h3>' +
      '<p>When people study a list and then recall it in any order, they remember the first few words (the <b>primacy effect</b>) and the last few (the <b>recency effect</b>) better than the middle. The first words get the most rehearsal, so more of them reach long-term memory. The last words are still in short-term memory when recall starts. Thirty seconds of counting backward fills short-term memory: the recency effect disappears, the primacy effect stays (Glanzer and Cunitz, 1966; the curve itself: Murdock, 1962).</p>' +
      '<p class="bt-small">The class curve is a teaching model with the published shape (each point is the model’s chance of recalling that position), not data from one study. Your recall is scored forgivingly: capitals, a plural and one wrong letter in a longer word still count.</p>' +
      '<h3 class="ls-title-l">Forgetting: the curve and the spacing effect</h3>' +
      '<p>Ebbinghaus (1885) found that forgetting is fast at first and then slows; a modern replication found the same shape (Murre and Dros, 2015). Each review brings the memory back, and a review that comes after some forgetting makes it fade more slowly afterward. Reviews spread over days (<b>distributed practice</b>) keep far more than the same reviews crammed together (<b>massed practice</b>): the spacing effect, one of the most reliable findings in memory research (Cepeda and others, 2006). Testing yourself (retrieval practice) helps more than rereading.</p>' +
      '<p class="bt-small">In this model a memory keeps ' + none30 + '% on day 30 with no review, ' + sp30 + '% with reviews on days 1, 3 and 7, and ' + ms30 + '% with three crammed on day 1. The numbers are illustrative, not measured; the shape is the published one. The card’s ink is the percent kept.</p>' +
      '<h3 class="ls-title-l">Interference</h3>' +
      '<p>Two similar memories get in each other’s way at retrieval. <b>Retroactive interference</b>: new learning disrupts recall of something older (retro means backward). <b>Proactive interference</b>: older learning disrupts recall of something newer (pro means forward). Name it by which memory you are trying to retrieve: the one learned first or the one learned second. Interference is worst when the two memories are alike.</p>' +
      '<aside class="psy-myth bt-small"><b>Not a real effect:</b> matching study to a “visual” or “auditory” learning style does not improve memory. What helps everyone: spacing, testing yourself and connecting new material to what you know.</aside>' +
      '<p class="bt-small">Sources: OpenStax Psychology 2e, 8.1 to 8.3; Murdock (1962); Glanzer and Cunitz (1966); Ebbinghaus (1885); Murre and Dros (2015); Cepeda and others (2006); the AP® Psychology course framework, topics 2.4 to 2.7.</p>' +
      '<p class="ml-notes">Notes for these topics: <a href="../notes/encoding-memories.html">Encoding memories</a> and <a href="../notes/forgetting.html">Forgetting</a></p>';
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio && ctx.studio.close) try{ ctx.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx.go) ctx.go('explore'); setTimeout(startTour, 60); });

    /* ---- modes, hiding, resizing */
    function shown(mode){
      st.mode = mode;
      if(mode !== 'explore'){ stopAll(); hideCue(false); if(L.phase === 'study' || L.phase === 'count' || L.phase === 'reveal'){ resetList(); } return; }
      setTimeout(function(){ layoutNow(true); showCue(); }, 30);
    }
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ if(player.playing()){ player.stop(); F.day = 30; paintForget(); } if(L.phase === 'study'){ resetList(); } } });
    try{ new MutationObserver(function(){ if(G){ drawStatic(); layoutNow(true); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });
    causeList();

    // for the sweep (scripts/tools-v2/appsych-memory-lab-sweep.mjs): the state, the geometry, a setter
    window.__ml2 = { S: function(){ return { tab: st.tab, phase: L.phase, cond: L.cond, show: L.show, hits: L.hits.slice(), words: L.words.slice(), reviews: revs(), cram: F.cram, day: F.day, want: I.want, done: I.done }; },
      G: function(){ return G; }, busy: function(){ return player.playing() || L.phase === 'reveal' || (st.tab === 'interf' && I.want && !I.done) || (drawnC && drawnC.join() !== curvePts(revs()).join()); },
      ML: ML, kept: kept, drawnAt: drawnAt, classPct: classPct,
      set: function(o){
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.cond){ L.cond = o.cond; L.show = o.cond; }
        if(o.phase === 'ready') resetList();
        if(o.phase && o.phase !== 'ready') hideCue(false);
        if(o.phase === 'done'){ clearTimers(); L.phase = 'recall'; L.hits = M.repeat(N, function(){ return 0; }); L.typed = []; (o.typed || []).forEach(function(w){ padIn.value = w; takeTyped(); }); for(var i = 0; i < N; i++) L.flip[i] = { s: 1, up: !!L.hits[i] }; finishList(); }
        if(o.phase === 'recall'){ clearTimers(); L.phase = 'recall'; L.hits = M.repeat(N, function(){ return 0; }); L.typed = []; L.flip = {}; paintList(); causeList(); }
        if(o.phase === 'count'){ clearTimers(); L.cond = 'delay'; startCount(); }
        if(o.show){ L.show = o.show; paintList(); causeList(); }
        if(o.reviews){ cancelAnimationFrame(F.anim); F.cram = false; F.reviews = o.reviews.slice(); drawnC = null; placeForget(); }
        if(o.cram != null){ if(!!o.cram !== F.cram) toggleCram(); cancelAnimationFrame(F.anim); drawnC = curvePts(revs()); }
        if(o.day != null){ F.day = o.day; scrub.value(o.day); }
        if(o.want !== undefined){ if(o.want) recall(o.want); else { I.want = null; I.done = false; lockTaps.forEach(function(t){ t.pressed(false); }); } }
        if(st.tab === 'forget'){ paintForget(); } if(st.tab === 'interf') paintInterf();
      } };

    return { stage: stage, ref: ref, shown: shown };
  }

  /* ------------------------------------------------------------ mount */
  // the course adapter (T.kit2, psy-tools.js): Explore is this stage, full width; Test yourself the drills.
  T.mount('memory-lab', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'memory-lab',
      explore: function(host){
        ex = explore2(app, data, ctx, window.LevlKit2);
        host.appendChild(ex.stage); host.appendChild(ex.ref);
        return { stage: ex.stage, ref: ex.ref, shown: function(m){ ex.shown(m); }, ready: function(s){ ctx.studio = s; } };
      },
      quiz: function(host){ quiz(host, data); } });
    ctx.go = function(m){ md.show(m, true); };
  });

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'memory-lab', noun: 'drill',
      generate: function(r, ctx, type){ return ML.generate(r, ctx, type); },
      types: [{ value: 'serial', label: 'Serial position curve' }, { value: 'spacing', label: 'Massed vs spaced study' }, { value: 'interference', label: 'Proactive or retroactive' }, { value: 'forgetting', label: 'The forgetting curve' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { serial: 'A serial position study', spacing: 'A spacing experiment', interference: 'Which interference?', forgetting: 'Reading a forgetting curve' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); }
    });
  }
  function figure(el, p, st){
    var g = p.figure, wide = (window.innerWidth || 1280) > 900, PW = wide ? 680 : 380, PH = wide ? 380 : Math.round(Math.max(280, Math.min(460, (window.innerHeight || 800) * 0.5))), html = '';
    if(!g){ el.innerHTML = ''; return; }
    // Every value is written on the plot (no table on the stage), on the
    // side away from the other series.
    if(g.kind === 'serial'){
      var labs = [];
      g.imm.forEach(function(v, i){ var d = g.del[i], up = v >= d; labs.push({ at: [i + 1, v + (up ? 6 : -9)], text: String(v), cls: 's1' }, { at: [i + 1, d + (up ? -9 : 6)], text: String(d), cls: 's2' }); });
      html = P.svg({ label: 'Percent recalled by list position: at once ' + g.imm.join(', ') + '; after the 30-second task ' + g.del.join(', ') + '.', kind: 'line', width: PW, height: PH, x: [0.6, g.imm.length + 0.4], y: [0, 112], xStep: 1, yStep: 20,
        series: [{ name: 'Recall at once (%)', points: g.imm.map(function(v, i){ return [i + 1, v]; }) }, { name: 'After the 30 s task (%)', points: g.del.map(function(v, i){ return [i + 1, v]; }), dashed: true }], labels: labs, xLabel: 'Position in the list', yLabel: 'Percent recalled' });
    } else if(g.kind === 'groups'){
      var show = st.massed && st.spaced, ms = S.mean(g.massed), ss = S.mean(g.spaced), bl = [];
      g.massed.forEach(function(v, j){ bl.push({ at: [j + 0.311, v + g.max * 0.035], text: String(v), cls: 's1' }, { at: [j + 0.661, g.spaced[j] + g.max * 0.035], text: String(g.spaced[j]), cls: 's2' }); });
      html = P.svg({ label: 'Each participant’s test score: massed ' + g.massed.join(', ') + '; spaced ' + g.spaced.join(', ') + (show ? '; group means ' + M.fixed(ms, 1) + ' and ' + M.fixed(ss, 1) : '') + '.', kind: 'bar', width: PW, height: PH,
        categories: g.massed.map(function(v, i){ return 'P' + (i + 1); }), series: [{ name: 'Massed', values: g.massed }, { name: 'Spaced', values: g.spaced }], y: [0, g.max * 1.08], yLabel: 'Score (out of ' + g.max + ')', labels: bl }) +
        (show ? '<p class="ml-means">Mean: massed <b>' + M.fixed(ms, 1) + '</b>, spaced <b>' + M.fixed(ss, 1) + '</b></p>' : '');
    } else if(g.kind === 'forget'){
      html = P.svg({ label: 'Percent remembered after each delay: ' + g.pts.map(function(q){ return 'day ' + q[0] + ' ' + q[1] + '%'; }).join(', ') + '.', kind: 'line', width: PW, height: PH, x: [-1, 34], y: [0, 112], xStep: 5, yStep: 20,
        series: [{ name: 'Remembered', points: g.pts }], labels: g.pts.map(function(q){ return q[0] === 0 ? { at: [1.6, 95], text: '100%', anchor: 'start', cls: 's1' } : { at: [q[0] + 0.6, q[1] + 4], text: q[1] + '%', anchor: 'start', cls: 's1' }; }), xLabel: 'Days since learning', yLabel: 'Percent remembered' });
    } else if(g.kind === 'interf'){
      var named = st.kind, want = g.testOld ? g.old : g.nw;
      html = '<div class="ml-qtl"><div class="ml-qc' + (named && !g.testOld ? ' is-intr' : '') + (named && g.testOld ? ' is-want' : '') + '"><span>Learned first</span><b>' + esc(g.old) + '</b></div><div class="ml-qa" aria-hidden="true">→</div>' +
        '<div class="ml-qc' + (named && g.testOld ? ' is-intr' : '') + (named && !g.testOld ? ' is-want' : '') + '"><span>Learned second</span><b>' + esc(g.nw) + '</b></div><div class="ml-qa" aria-hidden="true">→</div>' +
        '<div class="ml-qc is-test"><span>Now: trying to recall</span><b>' + (st.which ? esc(want) : '?') + '</b></div></div>' +
        (named ? '<p class="ml-means">' + (g.testOld ? 'The newer memory reaches back: retroactive interference.' : 'The older memory reaches forward: proactive interference.') + '</p>' : '');
    }
    el.innerHTML = '<figure class="cd-fig ml-qfig">' + html + '</figure>';
  }
})();
