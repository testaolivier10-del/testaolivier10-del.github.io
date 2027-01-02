/* Conditioning lab trainer page, tools v2 (docs/tools-v2-appsych-conditioning-lab-brief.md; standard
   docs/tools-v2-standard.md). OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js):
   Explore is this tool's own stage on the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the
   step drill (record ids conditioning-lab:<context>:<step>, ?seed= and #quiz). The model is
   ApPsychMath.conditioningLab (psychology/assets/tools/math/conditioning-lab.js); the content
   psychology/data/tools/conditioning-lab.json.

   Explore, three tabs, one idea each, the control on the picture:
     1 Classical     a calm dog in a harness, a speaker, a food dish, a tube that counts drops of saliva and a window.
                     Tap the dish: the tone sounds, then food comes (a pairing). Tap the speaker: the tone alone. Tap
                     the window: a day of rest. Each trial's drops to the tone (the CR, from the model) fall into the
                     tube and become a point on the record under the scene, phases named as the trial kinds make them.
                     The tone is labeled neutral, then CS once learned; food UCS, drool UCR.
     2 Schedules     a rat in a Skinner box and a cumulative recorder. The dial on the box picks the reward rule (FR,
                     VR, FI, VI); the whole 10 minute record redraws at once (one simulated session per schedule, cached)
                     and the ones tried stay as thin named lines. Run 10 minutes plays it with the rat pressing.
     3 Consequences  a child doing homework; four things can follow it. Move a thing into the room (a sticker, extra
                     chores) or out of it (the phone, a nagging alarm): the homework meter goes up or down over the next
                     weeks and the cell's name (positive or negative, reinforcement or punishment) appears on the thing.
   Colors: learned (CS, CR, the record) cerulean; unlearned (UCS, UCR, food) vermillion; neutral grey. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath, P = window.ApPsychPlot;
  if(!T || !M || !M.conditioningLab || M.conditioningLab.stub) return;
  var CL = M.conditioningLab, S = M.Stats(), esc = T.esc;
  var MEAS = null;
  function tw(t, size, weight){
    try{
      if(!MEAS) MEAS = document.createElement('canvas').getContext('2d');
      MEAS.font = (weight || 800) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif');
      return MEAS.measureText(String(t)).width;
    }catch(e){ return String(t).length * size * 0.58; }
  }
  function txt(x, y, s, cls, anchor){ return '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '">' + esc(s) + '</text>'; }
  function tag(x, y, s, cls, anchor){
    var w = tw(s, 12.5, 900) + 16, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2;
    return '<g class="cl-tag ' + (cls || '') + '"><rect x="' + x0.toFixed(1) + '" y="' + (y - 15).toFixed(1) + '" width="' + w.toFixed(1) + '" height="22" rx="11"/>' + txt(x0 + w / 2, y + 0.5, s, 'cl-tagt') + '</g>';
  }
  function r0(x){ return String(Math.round(x)); }


  /* --------------------------------------------------- illustrations */
  /* --------------------------------------------------- illustrations */
  /* A dog's head in profile, facing right, at (x, y) scale k. */
  function dog(x, y, k, open){
    return '<g class="cl-dog" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k.toFixed(3) + ')">' +
      '<path class="cl-dog-neck" d="M-62 40 C-70 80 -58 120 -40 128 L40 128 C34 100 30 72 22 52 Z"/>' +
      '<path class="cl-dog-head" d="M-46 -6 C-46 -44 -8 -60 22 -52 C44 -46 54 -30 58 -14 L92 -8 C110 -5 118 6 116 18 C114 30 104 36 90 36 L52 38 C40 52 14 60 -10 56 C-36 52 -48 30 -46 -6 Z"/>' +
      '<path class="cl-dog-ear" d="M-18 -46 C-44 -50 -66 -30 -64 4 C-62 30 -50 44 -40 40 C-30 34 -24 10 -16 -10 C-12 -22 -10 -38 -18 -46 Z"/>' +
      '<circle class="cl-dog-eye" cx="34" cy="-20" r="5.5"/><circle class="cl-dog-glint" cx="35.8" cy="-21.8" r="1.6"/>' +
      '<path class="cl-dog-brow" d="M26 -32 Q35 -36 44 -31"/>' +
      '<ellipse class="cl-dog-nose" cx="112" cy="6" rx="9" ry="7"/>' +
      (open ? '<path class="cl-dog-mouth" d="M60 30 Q86 44 104 30 L104 34 Q86 54 60 36 Z"/><path class="cl-dog-tongue" d="M70 38 Q82 50 94 40 Q86 46 74 42 Z"/>' : '<path class="cl-dog-lip" d="M58 30 Q84 38 104 28"/>') +
      '<path class="cl-dog-collar" d="M-58 70 C-30 84 8 84 30 72 L32 84 C8 96 -32 96 -60 82 Z"/><circle class="cl-dog-tagc" cx="-14" cy="92" r="6"/>' +
      '</g>';
  }
  /* A speaker facing right, with n sound arcs. */
  function speaker(x, y, k, on){
    var g = '<g class="cl-spk" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k.toFixed(3) + ')"><rect class="cl-spk-box" x="-18" y="-12" width="14" height="24" rx="3"/><path class="cl-spk-cone" d="M-4 -12 L14 -26 L14 26 L-4 12 Z"/>';
    if(on) for(var i = 0; i < 3; i++) g += '<path class="cl-wave' + (on === 2 ? ' is-anim' : '') + '" style="animation-delay:' + (i * 0.12) + 's" d="M' + (22 + i * 10) + ' -' + (14 + i * 7) + ' Q' + (30 + i * 12) + ' 0 ' + (22 + i * 10) + ' ' + (14 + i * 7) + '"/>';
    return g + '</g>';
  }
  /* A food dish. */
  function dish(x, y, k, full){
    return '<g class="cl-dish" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k.toFixed(3) + ')">' + (full ? '<ellipse class="cl-food" cx="0" cy="-8" rx="26" ry="9"/><circle class="cl-food2" cx="-10" cy="-12" r="5"/><circle class="cl-food2" cx="6" cy="-14" r="5.5"/><circle class="cl-food2" cx="14" cy="-9" r="4.5"/>' : '') +
      '<path class="cl-dish-bowl" d="M-36 -6 L36 -6 L28 12 L-28 12 Z"/><rect class="cl-dish-rim" x="-38" y="-9" width="76" height="6" rx="3"/></g>';
  }
  /* The Skinner box: lever on the left wall, a light above, the food tray, a rat. */
  function skinner(x, y, w, h, press, pellet, light){
    var g = [], fl = y + h - 16, rx = x + w * 0.42, ry = fl - 2;
    g.push('<rect class="cl-box" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="10"/>');
    g.push('<rect class="cl-box-wall" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (w * 0.2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="10"/>');
    for(var i = 1; i < 14; i++){ var gx = x + w * 0.2 + (w * 0.8) * i / 14; g.push('<line class="cl-grid-bar" x1="' + gx.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y1="' + fl + '" y2="' + (y + h - 4) + '"/>'); }
    g.push('<line class="cl-floor" x1="' + x.toFixed(1) + '" x2="' + (x + w).toFixed(1) + '" y1="' + fl + '" y2="' + fl + '"/>');
    var lx = x + w * 0.2, ly = y + h * 0.5;
    g.push('<circle class="cl-light' + (light ? ' is-on' : '') + '" cx="' + (lx - w * 0.1).toFixed(1) + '" cy="' + (y + h * 0.2).toFixed(1) + '" r="' + Math.max(5, w * 0.03).toFixed(1) + '"/>');
    g.push('<rect class="cl-lever" x="' + lx.toFixed(1) + '" y="' + (ly + (press ? 4 : 0)).toFixed(1) + '" width="' + (w * 0.09).toFixed(1) + '" height="6" rx="3" transform="rotate(' + (press ? 14 : 0) + ' ' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')"/>');
    var tx = x + w * 0.1, ty = fl - 6;
    g.push('<path class="cl-tray" d="M' + (tx - w * 0.07).toFixed(1) + ' ' + (ty - 8) + ' h' + (w * 0.14).toFixed(1) + ' l-6 10 h-' + (w * 0.14 - 12).toFixed(1) + ' Z"/>');
    if(pellet) g.push('<circle class="cl-pellet" cx="' + tx.toFixed(1) + '" cy="' + (ty - 10) + '" r="4"/>');
    // the rat, facing the lever (left)
    var k = Math.min(w / 260, h / 150);
    g.push('<g class="cl-rat" transform="translate(' + (lx + w * 0.2).toFixed(1) + ' ' + ry.toFixed(1) + ') scale(' + k.toFixed(3) + ')">' +
      '<path class="cl-rat-tail" d="M58 -14 C90 -12 104 6 128 -4"/>' +
      '<path class="cl-rat-body" d="M-34 -22 C-30 -44 6 -54 36 -46 C60 -40 70 -22 64 -6 C60 6 30 6 0 4 C-20 4 -36 -6 -34 -22 Z"/>' +
      '<path class="cl-rat-head" d="M-30 -30 C-46 -38 -62 -34 -76 -' + (press ? 34 : 24) + ' C-66 -' + (press ? 22 : 14) + ' -48 -10 -30 -12 Z"/>' +
      '<circle class="cl-rat-ear" cx="-36" cy="-38" r="8"/><circle class="cl-rat-eye" cx="-52" cy="-' + (press ? 32 : 26) + '" r="2.6"/>' +
      '<path class="cl-rat-paw" d="M' + (press ? '-58 -44 L-74 -58' : '-28 0 L-30 4') + '"/><path class="cl-rat-paw" d="M20 2 L18 6"/>' +
      '</g>');
    return g.join('');
  }


  /* Consequences: what each example's behavior and consequence look like.
     Keyed by the model's behavior text; nice = the consequence is pleasant. */

  function r1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function tx(x, y, s, cls, anchor, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  function pill(x, y, s, cls, fs, anchor){
    fs = fs || 13; var w = Math.ceil(tw(s, fs, 800)) + 16, h = fs + 11, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { svg: '<g class="cl2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + tx(x0 + w / 2, y + fs * 0.36, s, '', 'middle', ' font-size="' + fs + '"') + '</g>', w: w, h: h, x0: x0 };
  }
  var TABS = [{ value: 'cc', label: 'Classical', short: 'Classical' }, { value: 'op', label: 'Schedules', short: 'Schedules' }, { value: 'cq', label: 'Consequences', short: 'Consequences' }];
  var PURPOSE = { cc: 'See a tone become a signal for food.', op: 'See how the reward rule shapes pressing.', cq: 'See what makes a behavior go up or down.' };
  var SCH = { fr: { cz: 'every 30th press', czs: 'runs, then pauses', name: 'Fixed ratio', how: 'a reward every 30 presses', shape: 'fast runs, pause after each reward', take: 'A set number of presses: fast runs, with a pause after each reward.' },
    vr: { cz: 'an unpredictable press', czs: 'steepest, steady', name: 'Variable ratio', how: 'a reward after an unpredictable number of presses', shape: 'the steepest, steadiest pressing', take: 'An unpredictable number of presses: the fastest, steadiest pressing.' },
    fi: { cz: 'first press after 60 s', czs: 'scallops', name: 'Fixed interval', how: 'the first press after each 60 s pays', shape: 'scallops: slow, then faster', take: 'A set time: slow after each reward, faster as the time comes near.' },
    vi: { cz: 'first press after a varied wait', czs: 'slow, steady', name: 'Variable interval', how: 'the first press after a varying time pays', shape: 'slow, steady pressing', take: 'An unpredictable time: slow, steady pressing with no pauses.' } };
  var SK4 = ['fr', 'vr', 'fi', 'vi'];
  /* Consequences: what follows doing homework. home: 'in' (in the room at the start) or 'out' (in the tray). */
  var THINGS = [
    { k: 'sticker', short: 'Sticker', name: 'Gold sticker', home: 'out', nice: true, verb: 'Sticker added', cell: 'Positive reinforcement', rule: 'add something pleasant' },
    { k: 'chores', short: 'Chores', name: 'Extra chores', home: 'out', nice: false, verb: 'Chores added', cell: 'Positive punishment', rule: 'add something unpleasant' },
    { k: 'phone', short: 'Phone', name: 'Phone', home: 'in', nice: true, verb: 'Phone taken away', cell: 'Negative punishment', rule: 'remove something pleasant' },
    { k: 'nag', short: 'Alarm', name: 'Nagging alarm', home: 'in', nice: false, verb: 'Nagging alarm stops', cell: 'Negative reinforcement', rule: 'remove something unpleasant' }];

  function explore2(app, data, ctx, K){
    var st = { tab: 'cc', mode: 'explore' };
    var hashTab = (location.hash.match(/^#(classical|schedules|consequences)\b/) || [])[1];
    if(hashTab) st.tab = { classical: 'cc', schedules: 'op', consequences: 'cq' }[hashTab];
    // classical: the trials so far, the trial being animated
    var C = { trials: [], anim: null, raf: 0, auto: false };
    // schedules: the dial, the run's time (minutes), the tried records, the redraw sweep
    var O = { k: 'vr', t: 5, tried: ['vr'], sweep: 1, raf: 0, runs: {} };
    // consequences: which thing is moved (away from its home), the animation
    var Q = { moved: null, f: 1, from: null, raf: 0, meter: 0.5, meterTo: 0.5 };
    var G = null;

    /* ---- the stage */
    var stage = document.createElement('div'); stage.className = 'cl2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS.map(function(t){ return { value: t.value, label: t.label, short: t.short }; }), onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'cl2-scene';
    sceneBox.innerHTML = '<svg class="cl2-svg cl-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="cl2-static"></g><g class="cl2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gStatic = svg.querySelector('.cl2-static'), gDyn = svg.querySelector('.cl2-dyn');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'cl2-lines';
    var cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var side = document.createElement('div'); side.className = 'cl2-side';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn cl2-small'; again.textContent = 'Start over';
    again.addEventListener('click', function(){ hideCue(true); stopAll(); if(st.tab === 'cc'){ C.trials = []; C.anim = null; paintCC(); } else if(st.tab === 'op'){ O.tried = [O.k]; O.t = 5; paintOP(); } else { Q.moved = null; Q.meter = Q.meterTo = 0.5; Q.f = 1; placeCQ(); paintCQ(); } });
    side.appendChild(again);
    // the classic run (8 pairings, 8 tone alone, a day of rest, 3 tone alone), a trial a second
    var CLASSIC = [].concat(rep('pair', 8), rep('tone', 8), ['rest'], rep('tone', 3));
    function rep(x, n){ var a = []; for(var i = 0; i < n; i++) a.push(x); return a; }
    var ccPlay = K.player({ min: 0, max: CLASSIC.length, speed: 1.4, get: function(){ return C.autoAt || 0; }, set: function(v){ autoTo(v); },
      before: function(){ hideCue(true); if((C.autoAt || 0) >= CLASSIC.length - 1e-9 || !C.auto){ C.trials = []; C.autoAt = 0; C.auto = true; } },
      onEnd: function(){ C.auto = false; paintCC(); cause.take(takeCC()); }, labels: { play: 'Watch the classic run', again: 'Watch it again' } });
    ccPlay.el.classList.add('is-sm'); side.appendChild(ccPlay.el);
    var opPlay = K.player({ min: 0, max: 5, speed: 0.6, get: function(){ return O.t; }, set: function(v){ O.t = v; paintOP(); },
      before: function(){ hideCue(true); }, onEnd: function(){ O.t = 5; paintOP(); cause.take(SCH[O.k].take); }, labels: { play: 'Run 5 minutes', again: 'Run it again' } });
    opPlay.el.classList.add('is-sm'); side.appendChild(opPlay.el);
    lines.appendChild(side);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---- controls on the picture */
    var tapTone = K.tap(layer, { key: null, label: 'Tone alone: sound the tone with no food', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('tone'); trial('tone'); } });
    var tapFood = K.tap(layer, { key: 'appsych-cond-food', label: 'Tone + food: sound the tone, then give food', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('food'); trial('pair'); } });
    var tapRest = K.tap(layer, { key: null, label: 'Rest a day', box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); tourDid('rest'); trial('rest'); } });
    var dial = K.handle(layer, { key: 'appsych-cond-dial', label: 'Reinforcement schedule', value: SK4.indexOf(O.k), min: 0, max: 3, step: 1, chip: false,
      at: function(v){ return G && G.dial ? dialPt(v) : [0, 0]; },
      pick: function(x, y){ if(!G || !G.dial) return null; var d = G.dial, a = Math.atan2(y - d.cy, x - d.cx) * 180 / Math.PI, best = 0, bd = 1e9; SK4.forEach(function(k, i){ var dd = Math.abs(((a - d.ang[i]) + 540) % 360 - 180); if(dd < bd){ bd = dd; best = i; } }); return best; },
      dir: function(v){ return G && G.dial ? G.dial.ang[v] + 90 : 0; },
      valuetext: function(v){ return SCH[SK4[v]].name + ': ' + SCH[SK4[v]].how; },
      onStart: function(){ hideCue(true); if(opPlay.playing()) opPlay.stop(); },
      onInput: function(v){ tourDid('dial'); setSched(SK4[Math.round(v)]); } });
    var dialStops = SK4.map(function(k, i){ return K.tap(layer, { key: null, label: SCH[k].name, box: [0, 0, 10, 10], chip: false, onClick: function(){ hideCue(true); if(opPlay.playing()) opPlay.stop(); dial.value(i); setSched(k); } }); });
    dialStops.forEach(function(t){ t.el.classList.add('cl2-stop'); });
    var thingTaps = THINGS.map(function(th, i){
      var t = K.tap(layer, { key: null, label: '', box: [0, 0, 10, 10], chip: false, onClick: function(){ if(t.dragged){ t.dragged = false; return; } hideCue(true); tourDid('thing'); moveThing(th.k); } });
      t.el.classList.add('cl2-thing');
      // drag it too: let go past the line between the room and the tray
      var pid = null, sx = 0, sy = 0;
      t.el.addEventListener('pointerdown', function(e){ pid = e.pointerId; sx = e.clientX; sy = e.clientY; t.dragged = false; try{ t.el.setPointerCapture(pid); }catch(x){} });
      t.el.addEventListener('pointermove', function(e){ if(e.pointerId !== pid) return; var dx = e.clientX - sx, dy = e.clientY - sy; if(Math.hypot(dx, dy) > 8){ t.dragged = true; t.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; } });
      function up(e){ if(e.pointerId !== pid) return; pid = null; t.el.style.transform = ''; if(t.dragged){ hideCue(true); tourDid('thing'); var r = sceneBox.getBoundingClientRect(), k = layer.scale(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k; var inTray = G && G.tray && x >= G.tray[0] - 10 && y >= G.tray[1] - 10 && x <= G.tray[0] + G.tray[2] + 10 && y <= G.tray[1] + G.tray[3] + 10; var where = posOf(th.k); if((where === 'in') === inTray) moveThing(th.k); } }
      t.el.addEventListener('pointerup', up); t.el.addEventListener('pointercancel', up);
      return t;
    });

    /* ================================================================ geometry */
    function geo(W, H){
      var g = { W: W, H: H, ph: W < 560, tab: st.tab }, pad = g.ph ? 10 : 20; g.pad = pad;
      if(st.tab === 'cc'){
        var sh = Math.round(H * (g.ph ? 0.56 : 0.6));
        g.sceneH = sh;
        var k = Math.min(sh / (g.ph ? 270 : 250), (W - 2 * pad) / (g.ph ? 380 : 640)), cx = W * (g.ph ? 0.46 : 0.48);
        g.k = k; g.dog = [cx - 20 * k, sh * 0.42];
        g.mouth = [g.dog[0] + 86 * k, g.dog[1] + 36 * k];
        g.table = g.dog[1] + 128 * k;
        g.tube = { x: g.dog[0] + 60 * k, y0: g.table - 94 * k, y1: g.table - 8 * k, w: Math.max(16, 22 * k) };
        g.dish = [g.dog[0] + (g.ph ? 150 : 175) * k, g.table - 4];
        g.spk = [Math.max(pad + 40 * k, g.dog[0] - (g.ph ? 150 : 210) * k), g.dog[1] - 50 * k];
        g.win = [W - pad - (g.ph ? 70 : 110), g.ph ? 12 : 18, g.ph ? 62 : 96, g.ph ? 52 : 74];
        g.rec = { x0: pad + (g.ph ? 32 : 46), x1: W - pad - (g.ph ? 8 : 16), y0: sh + (g.ph ? 40 : 46), y1: H - (g.ph ? 40 : 56) };
      } else if(st.tab === 'op'){
        if(g.ph){
          g.box = [pad, 10, W - 2 * pad, 150];
          g.dial = { cx: W / 2, cy: 226, r: 28 };
          g.rec = { x0: pad + 40, x1: W - pad - 12, y0: 318, y1: H - 50 };
        } else {
          var bw = Math.min(380, W * 0.34);
          g.box = [pad + 10, pad + 20, bw, Math.min(260, H * 0.48)];
          g.dial = { cx: pad + 10 + bw / 2, cy: g.box[1] + g.box[3] + Math.min(110, H * 0.2), r: Math.min(46, H * 0.08) };
          g.rec = { x0: pad + bw + 100, x1: W - pad - 28, y0: pad + 50, y1: H - pad - 58 };
        }
        var d = g.dial; d.ang = [-150, -110, -70, -30].map(function(a){ return a + (g.ph ? 0 : 0); });
        // the stop labels around the dial
        d.lab = d.ang.map(function(a){ var rr = d.r + (g.ph ? 18 : 24), q = a * Math.PI / 180; return [d.cx + rr * Math.cos(q), d.cy + rr * Math.sin(q)]; });
      } else {
        // the bedroom: the child at the desk on the left, the tray of things that could be added on the right
        var tw2 = g.ph ? W - 2 * pad : Math.min(300, W * 0.28);
        g.room = g.ph ? [0, 0, W, H - 140] : [0, 0, W - tw2 - 2 * pad, H];
        g.tray = g.ph ? [pad, H - 128, W - 2 * pad, 116] : [W - tw2 - pad, pad + 40, tw2, H - 2 * pad - 40];
        var rw = g.room[2], rh = g.room[3];
        g.floor = rh * (g.ph ? 0.86 : 0.84);
        g.desk = [rw * (g.ph ? 0.08 : 0.12), g.floor - rh * 0.3, rw * (g.ph ? 0.6 : 0.5), rh * 0.3];
        g.kid = [g.desk[0] + g.desk[2] * 0.42, g.floor];
        g.kidH = rh * (g.ph ? 0.46 : 0.52);
        g.meter = g.ph ? [rw - pad - 64, rh * 0.14, 34, rh * 0.56] : [rw - pad - 110, rh * 0.16, 46, rh * 0.58];
        // where each thing sits at home and when moved
        var dk = g.desk, ts = g.ph ? 46 : 60;
        g.ts = ts;
        var inPos = { phone: [dk[0] + dk[2] * 0.64, dk[1] - ts * 0.42], nag: [dk[0] + dk[2] * 0.92, dk[1] - ts * 0.42], sticker: [g.kid[0] + g.kidH * 0.34, g.floor - g.kidH * 1.08], chores: [dk[0] + dk[2] * 0.72, dk[1] - ts * 1.9] };
        var tr = g.tray, slots = g.ph ? [[tr[0] + tr[2] * 0.125, tr[1] + 66], [tr[0] + tr[2] * 0.375, tr[1] + 66], [tr[0] + tr[2] * 0.625, tr[1] + 66], [tr[0] + tr[2] * 0.875, tr[1] + 66]] :
          [[tr[0] + tr[2] * 0.28, tr[1] + 130], [tr[0] + tr[2] * 0.72, tr[1] + 130], [tr[0] + tr[2] * 0.28, tr[1] + 130 + tr[3] * 0.4], [tr[0] + tr[2] * 0.72, tr[1] + 130 + tr[3] * 0.4]];
        g.at = { sticker: { out: slots[0], in: inPos.sticker }, chores: { out: slots[1], in: inPos.chores }, phone: { in: inPos.phone, out: slots[2] }, nag: { in: inPos.nag, out: slots[3] } };
      }
      return g;
    }
    function dialPt(v){ var d = G.dial, a = d.ang[Math.round(clamp(v, 0, 3))] * Math.PI / 180, rr = d.r * 0.62; return [d.cx + rr * Math.cos(a), d.cy + rr * Math.sin(a)]; }

    /* ================================================================ 1 classical */
    function crs(list){ return CL.classical(list).cr; }
    /* The tone's role uses the same value as the drops in the tube: during or after a tone, the association before
       that trial (review fix M2); with no tone yet or after a rest, what the next tone would bring. */
    function roleV(list){ var pre = CL.classical(list).pre; return pre.length ? pre[pre.length - 1] : 0; }
    function dropsWord(d){ return d === 1 ? '1 drop' : d + ' drops'; }
    function segs(list){ return CL.segments(list); }
    function drawStaticCC(){
      var g = G, k = g.k, out = [];
      out.push('<rect class="cl2-wall" x="0" y="0" width="' + g.W + '" height="' + r1(g.table) + '"/>');
      out.push('<rect class="cl2-tablef" x="0" y="' + r1(g.table) + '" width="' + g.W + '" height="' + r1(g.sceneH - g.table) + '"/>');
      out.push('<line class="cl2-edge" x1="0" y1="' + r1(g.table) + '" x2="' + g.W + '" y2="' + r1(g.table) + '"/>');
      // the record paper
      var R = g.rec;
      out.push('<rect class="cl2-paper" x="0" y="' + r1(g.sceneH) + '" width="' + g.W + '" height="' + r1(g.H - g.sceneH) + '"/>');
      for(var v = 0; v <= 12; v += 4){ var y = recY(v); out.push('<line class="cl2-grid" x1="' + r1(R.x0) + '" y1="' + r1(y) + '" x2="' + r1(R.x1) + '" y2="' + r1(y) + '"/>' + tx(R.x0 - 6, y + 4, String(v), 'cl2-tick', 'end')); }
      out.push(tx(R.x0 - (g.ph ? 28 : 40), R.y0 - 22, g.ph ? 'Drops to the tone, each trial' : 'Drops of saliva to the tone, trial by trial', 'cl2-axt', 'start'));
      out.push(tx((R.x0 + R.x1) / 2, R.y1 + (G.ph ? 28 : 46), 'Trial', 'cl2-axt', 'middle'));
      // the stand and the harness frame
      var d = g.dog;
      out.push('<rect class="cl2-stand" x="' + r1(d[0] - 120 * k) + '" y="' + r1(g.table - 6) + '" width="' + r1(250 * k) + '" height="10" rx="4"/>');
      out.push('<path class="cl2-frame" d="M' + r1(d[0] - 110 * k) + ' ' + r1(g.table) + ' V' + r1(d[1] - 70 * k) + ' H' + r1(d[0] + 40 * k) + ' V' + r1(g.table) + '"/>');
      out.push('<path class="cl2-harness" d="M' + r1(d[0] - 110 * k) + ' ' + r1(d[1] - 70 * k) + ' L' + r1(d[0] - 52 * k) + ' ' + r1(d[1] + 64 * k) + ' M' + r1(d[0] + 40 * k) + ' ' + r1(d[1] - 70 * k) + ' L' + r1(d[0] + 4 * k) + ' ' + r1(d[1] + 74 * k) + '"/>');
      // the window frame
      var w = g.win;
      out.push('<rect class="cl2-winf" x="' + r1(w[0]) + '" y="' + r1(w[1]) + '" width="' + r1(w[2]) + '" height="' + r1(w[3]) + '" rx="6"/>');
      gStatic.innerHTML = DEFS + out.join('');
    }
    function recN(){ var n = C.trials.filter(function(t){ return t !== 'rest'; }).length; return Math.max(g20(), n); }
    function g20(){ return G && G.ph ? 14 : 20; }
    function recX(i, n){ var R = G.rec; return R.x0 + (R.x1 - R.x0) * (i - 0.5) / n; }
    function recY(v){ var R = G.rec; return R.y1 - (R.y1 - R.y0) * v / 12; }
    function paintCC(){
      if(!G || st.tab !== 'cc') return;
      var g = G, k = g.k, out = [], a = C.anim, list = C.trials, shownList = a ? list.slice(0, -1) : list;
      var cr = crs(list), lastCR = Math.round(cr[cr.length - 1] || 0);
      var tA = a ? a.t : 9, kind = a ? a.kind : null, night = kind === 'rest' && tA < 1.4;
      // the window: day or night
      var w = g.win, nightF = kind === 'rest' ? Math.sin(Math.PI * clamp(tA / 1.4, 0, 1)) : 0;
      out.push('<rect class="cl2-sky" x="' + r1(w[0] + 4) + '" y="' + r1(w[1] + 4) + '" width="' + r1(w[2] - 8) + '" height="' + r1(w[3] - 8) + '" rx="3" style="opacity:' + (1 - nightF).toFixed(2) + '"/>');
      out.push('<rect class="cl2-night" x="' + r1(w[0] + 4) + '" y="' + r1(w[1] + 4) + '" width="' + r1(w[2] - 8) + '" height="' + r1(w[3] - 8) + '" rx="3" style="opacity:' + nightF.toFixed(2) + '"/>');
      var sx = w[0] + w[2] * (0.3 + 0.4 * clamp(tA / 1.4, 0, 1) * (kind === 'rest' ? 1 : 0)), sy = w[1] + w[3] * 0.45;
      out.push(nightF > 0.5 ? '<path class="cl2-moon" d="M' + r1(sx) + ' ' + r1(sy - 10) + ' a10 10 0 1 0 8 16 a8 8 0 1 1 -8 -16z"/>' : '<circle class="cl2-sun" cx="' + r1(w[0] + w[2] * 0.7) + '" cy="' + r1(w[1] + w[3] * 0.42) + '" r="' + r1(w[3] * 0.18) + '"/>');
      out.push('<line class="cl2-mull" x1="' + r1(w[0] + w[2] / 2) + '" y1="' + r1(w[1]) + '" x2="' + r1(w[0] + w[2] / 2) + '" y2="' + r1(w[1] + w[3]) + '"/>');
      out.push(tx(w[0] + w[2] / 2, w[1] + w[3] + 16, 'Rest a day', 'cl2-act', 'middle'));
      // the speaker and its sound rings
      var sp = g.spk, ring = (kind === 'pair' || kind === 'tone') && tA < 0.9;
      out.push(speaker(sp[0], sp[1], k * 1.3, false));
      if(ring && !K.reduced()) for(var i = 0; i < 3; i++){ var f = (tA * 1.6 + i * 0.33) % 1; out.push('<path class="cl2-ring" style="opacity:' + (1 - f).toFixed(2) + '" d="M' + r1(sp[0] + (26 + f * 40) * k) + ' ' + r1(sp[1] - (18 + f * 26) * k) + ' Q' + r1(sp[0] + (36 + f * 50) * k) + ' ' + r1(sp[1]) + ' ' + r1(sp[0] + (26 + f * 40) * k) + ' ' + r1(sp[1] + (18 + f * 26) * k) + '"/>'); }
      else if(ring) out.push('<path class="cl2-ring" d="M' + r1(sp[0] + 34 * k) + ' ' + r1(sp[1] - 24 * k) + ' Q' + r1(sp[0] + 46 * k) + ' ' + r1(sp[1]) + ' ' + r1(sp[0] + 34 * k) + ' ' + r1(sp[1] + 24 * k) + '"/>');
      // the tone's role: neutral until learned (V >= 0.25), then CS
      // once learned, the tone stays a CS through extinction and recovery (extinction suppresses, it does not erase)
      var preAll = CL.classical(list).pre, learned = Math.max.apply(null, [roleV(list)].concat(preAll)) >= CL.CS_AT;
      out.push(pill(sp[0] + 4 * k, Math.max(18, sp[1] - 52 * k), learned ? 'Tone: CS' : 'Tone: neutral', learned ? 'is-cs' : 'is-ns', g.ph ? 12 : 13).svg);
      out.push(tx(sp[0] + 4 * k, sp[1] + 54 * k, 'Tone alone', 'cl2-act', 'middle'));
      // the dish: food arrives at 0.7 s on a pairing
      var dsh = g.dish, food = kind === 'pair' && tA >= 0.7 && tA < 1.9;
      out.push(dish(dsh[0], dsh[1] - 12 * k, k * 1.15, food));
      out.push(tx(dsh[0], dsh[1] + (g.ph ? 40 : 46), 'Tone + food', 'cl2-act', 'middle'));
      if(food) out.push(pill(dsh[0], dsh[1] - 52 * k, 'Food: UCS', 'is-ucs', g.ph ? 12 : 13).svg);
      // the dog (mouth open while eating)
      var eat = food && tA > 0.9;
      out.push(dog(g.dog[0], g.dog[1], k, eat));
      // the drops: the CR to the tone falls into the tube (counted as drawn)
      var T = g.tube, drops = a && (kind === 'pair' || kind === 'tone') ? Math.round(lastCR * clamp((tA - 0.3) / 0.8, 0, 1)) : (a ? 0 : (list.length && list[list.length - 1] !== 'rest' ? lastCR : 0));
      out.push('<path class="cl2-tube" d="M' + r1(T.x - T.w / 2) + ' ' + r1(T.y0) + ' V' + r1(T.y1) + ' a' + r1(T.w / 2) + ' ' + r1(T.w / 2) + ' 0 0 0 ' + r1(T.w) + ' 0 V' + r1(T.y0) + '"/>');
      var lev = T.y1 - (T.y1 - T.y0 - 6) * drops / 13;
      if(drops > 0) out.push('<path class="cl2-saliva" d="M' + r1(T.x - T.w / 2 + 2) + ' ' + r1(lev) + ' V' + r1(T.y1) + ' a' + r1(T.w / 2 - 2) + ' ' + r1(T.w / 2 - 2) + ' 0 0 0 ' + r1(T.w - 4) + ' 0 V' + r1(lev) + 'Z"/>');
      for(var m = 1; m < 13; m += 2){ var yy = T.y1 - (T.y1 - T.y0 - 6) * m / 13; out.push('<line class="cl2-tick2" x1="' + r1(T.x + T.w / 2 - 6) + '" y1="' + r1(yy) + '" x2="' + r1(T.x + T.w / 2) + '" y2="' + r1(yy) + '"/>'); }
      if(a && (kind === 'pair' || kind === 'tone') && tA > 0.3 && tA < 1.1 && lastCR > 0){ var ph = (tA * 3) % 1; out.push('<circle class="cl2-drop" cx="' + r1(T.x) + '" cy="' + r1(g.mouth[1] + (T.y0 - g.mouth[1]) * ph) + '" r="' + r1(3.4 * k + 1) + '"/>'); }
      out.push('<path class="cl2-tubel" d="M' + r1(g.mouth[0] - 18 * k) + ' ' + r1(g.mouth[1] + 4 * k) + ' Q' + r1(T.x + 4) + ' ' + r1(g.mouth[1] + 10 * k) + ' ' + r1(T.x) + ' ' + r1(T.y0) + '"/>');
      var noTone = !list.length || list[list.length - 1] === 'rest', dl = noTone ? 'No tone yet' : dropsWord(drops);
      out.push(pill(T.x, g.table + (g.ph ? 16 : 20), (drops ? 'CR: ' : '') + dl, drops ? 'is-cs is-solid' : 'is-ns', g.ph ? 12 : 13, 'middle').svg);
      if(eat) out.push(pill(g.mouth[0] + 26 * k, g.mouth[1] + 30 * k, 'Drool: UCR', 'is-ucs', g.ph ? 12 : 13, 'start').svg);
      // the record: each trial's drops at the tone, food marked under the axis, rests as a night band, phases named
      var R = g.rec, n = recN(), crShown = crs(shownList.concat(a && kind !== 'rest' && tA >= 1.15 ? [kind] : [])), i2 = 0, pts = [], restX = [];
      var full = shownList.concat(a && kind !== 'rest' && tA >= 1.15 ? [kind] : []);
      full.forEach(function(t, j){ if(t === 'rest'){ restX.push(i2 + 0.5); return; } i2++; pts.push([i2, Math.round(crShown[j]), t]); });
      restX.forEach(function(rx){ var x = recX(rx, n) + (R.x1 - R.x0) / n / 2; out.push('<rect class="cl2-restband" x="' + r1(x - 6) + '" y="' + r1(R.y0) + '" width="12" height="' + r1(R.y1 - R.y0) + '" rx="4"/><path class="cl2-moon2" d="M' + r1(x) + ' ' + r1(R.y0 + 4) + ' a6 6 0 1 0 5 9 a5 5 0 1 1 -5 -9z"/>'); });
      var sg = segs(full);
      sg.filter(function(s){ return s.ph !== 'pre'; }).forEach(function(s){ var x0 = recX(s.a, n) - 6, x1 = recX(s.b, n) + 6, nm = { acq: 'Acquisition', ext: 'Extinction', rec: g.ph ? 'Recovery' : 'Spontaneous recovery' }[s.ph], fw = tw(nm, 12, 800);
        out.push('<line class="cl2-seg is-' + s.ph + '" x1="' + r1(x0) + '" y1="' + r1(R.y0 - 4) + '" x2="' + r1(x1) + '" y2="' + r1(R.y0 - 4) + '"/>');
        if(fw + 6 < x1 - x0 + 12) out.push(tx((x0 + x1) / 2, R.y0 + 10, nm, 'cl2-segt is-' + s.ph, 'middle')); });
      if(pts.length > 1) out.push('<path class="cl2-recl" d="' + pts.map(function(p, j){ var brk = j && restX.some(function(rx){ return rx > pts[j - 1][0] && rx < p[0]; }); return (j && !brk ? 'L' : 'M') + r1(recX(p[0], n)) + ' ' + r1(recY(p[1])); }).join('') + '"/>');
      pts.forEach(function(p){ out.push('<circle class="cl2-recp' + (p[2] === 'pair' ? ' is-pair' : '') + '" cx="' + r1(recX(p[0], n)) + '" cy="' + r1(recY(p[1])) + '" r="' + (g.ph ? 4.5 : 5.5) + '"/>'); if(p[2] === 'pair') out.push('<rect class="cl2-foodtick" x="' + r1(recX(p[0], n) - 3) + '" y="' + r1(R.y1 + 4) + '" width="6" height="6" rx="1.5"/>'); });
      if(pts.some(function(p){ return p[2] === 'pair'; })) out.push(tx(R.x1, R.y1 + (g.ph ? 28 : 46), 'Squares: food given', 'cl2-tick', 'end'));
      else if(!pts.length) out.push(tx((R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2 + 5, 'Each trial adds a point here.', 'cl2-note', 'middle'));
      if(n > 0 && !g.ph) for(var q = 5; q <= n; q += 5) out.push(tx(recX(q, n), R.y1 + 24, String(q), 'cl2-tick', 'middle'));
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'A dog in a harness, a speaker, a food dish and a tube that counts drops of saliva. ' + pts.length + ' trials so far' + (pts.length ? '; the last brought ' + pts[pts.length - 1][1] + ' drops.' : '.'));
      placeCC();
      if(!a) causeCC();
    }
    function placeCC(){
      var g = G, k = g.k;
      tapTone.place([g.spk[0] - 36 * k, g.spk[1] - 40 * k, 84 * k, 80 * k + 26]);
      tapFood.place([g.dish[0] - 52 * k, g.dish[1] - 46 * k, 104 * k, 46 * k + (g.ph ? 50 : 56)]);
      tapRest.place([g.win[0] - 4, g.win[1] - 4, g.win[2] + 8, g.win[3] + 26]);
    }
    function causeCC(){
      var list = C.trials, real = list.filter(function(t){ return t !== 'rest'; }), n = real.length, cr = crs(list), last = list[list.length - 1];
      if(!list.length) return cause.set([{ t: 'Tone + food', role: 'cs' }, { t: 'pair them a few times', role: 'ink' }, { t: 'then try the tone alone', role: 'ink' }]);
      var d = Math.round(cr[cr.length - 1]);
      if(last === 'rest') return cause.set([{ t: 'A day of rest', role: 'ink' }, { t: 'now try the tone alone', role: 'cs' }]);
      var sg = segs(list), ph = sg[sg.length - 1].ph;
      if(ph === 'pre') return cause.set([{ t: 'Trial ' + n + ': a neutral tone', role: 'ns' }, { t: 'no drops yet', role: 'ns' }, { t: 'pair it with food first', role: 'ink' }], 'Tone alone:');
      if(ph === 'acq') return cause.set([{ t: 'Trial ' + n + ': tone + food', role: 'ucs' }, { t: 'the tone brought ' + dropsWord(d), role: 'cs' }], 'Acquisition:');
      if(ph === 'rec') return cause.set([{ t: 'Rest, then tone alone', role: 'ink' }, { t: dropsWord(d) + ': back, but weaker', role: 'cs' }], 'Spontaneous recovery:');
      cause.set([{ t: 'Trial ' + n + ': tone alone', role: 'ns' }, { t: 'down to ' + dropsWord(d), role: 'cs' }], 'Extinction:');
    }
    function takeCC(){
      var sg = segs(C.trials), ph = sg.length ? sg[sg.length - 1].ph : null;
      if(ph === 'rec') return 'After rest the response comes back, weaker: spontaneous recovery.';
      if(ph === 'ext') return 'Without food the tone loses its pull: extinction.';
      if(ph === 'pre') return 'A tone never paired with food is neutral: it brings no saliva.';
      return 'Paired with food, the tone alone now brings saliva: it is a CS.';
    }
    function trial(kind, quick){
      if(st.tab !== 'cc') return;
      if(C.anim){ finishTrial(); }
      if(kind === 'rest' && (!C.trials.length || C.trials[C.trials.length - 1] === 'rest')){ say('Rest does something only after some trials.'); }
      if(C.trials.filter(function(t){ return t !== 'rest'; }).length >= 40 && kind !== 'rest'){ say('The record is full. Start over to try again.'); return; }
      C.trials.push(kind);
      var D = quick ? 0.75 : kind === 'rest' ? 1.5 : 1.9;
      if(K.reduced()){ C.anim = null; paintCC(); sayTrial(); return; }
      C.anim = { kind: kind, t: 0, D: D };
      var t0 = performance.now();
      (function fr(t){
        if(!C.anim) return;
        C.anim.t = (t - t0) / 1000 * (1.9 / D);
        paintCC();
        if(C.anim.t >= 1.9){ C.anim = null; paintCC(); sayTrial(); return; }
        C.raf = requestAnimationFrame(fr);
      })(t0);
    }
    function finishTrial(){ cancelAnimationFrame(C.raf); C.anim = null; paintCC(); }
    function sayTrial(){ var list = C.trials, cr = crs(list), last = list[list.length - 1]; say(last === 'rest' ? 'A day of rest.' : (last === 'pair' ? 'Tone and food. ' : 'Tone alone. ') + 'The tone brought ' + dropsWord(Math.round(cr[cr.length - 1])) + '. ' + cause.text()); }
    function autoTo(v){
      C.autoAt = v;
      var want = Math.floor(v + 1e-9);
      while(C.trials.length < want && C.trials.length < CLASSIC.length){ trial(CLASSIC[C.trials.length], true); }
    }

    /* ================================================================ 2 schedules */
    var MINS = 5;
    function runOf(k){ return O.runs[k] || (O.runs[k] = (function(){ var s = CL.session(k, 7, MINS); return { s: s, cum: CL.cumulative(s.presses, MINS, 0.02) }; })()); }
    var YMAX = (function(){ var m = 0; SK4.forEach(function(k){ m = Math.max(m, CL.session(k, 7, 5).presses.length); }); return Math.ceil(m / 100) * 100; })();
    function drawStaticOP(){
      var g = G, out = [];
      out.push('<rect class="cl2-lab" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>');
      var R = g.rec;
      // the recorder: a paper roll with a grid
      out.push('<rect class="cl2-roll" x="' + r1(R.x0 - (g.ph ? 34 : 60)) + '" y="' + r1(R.y0 - (g.ph ? 30 : 36)) + '" width="' + r1(R.x1 - R.x0 + (g.ph ? 42 : 78)) + '" height="' + r1(R.y1 - R.y0 + (g.ph ? 66 : 84)) + '" rx="10"/>');
      out.push('<rect class="cl2-drum" x="' + r1(R.x1 + 4) + '" y="' + r1(R.y0 - (g.ph ? 30 : 36)) + '" width="' + (g.ph ? 6 : 10) + '" height="' + r1(R.y1 - R.y0 + (g.ph ? 66 : 84)) + '" rx="4"/>');
      for(var m = 0; m <= MINS; m += 1){ var x = recXo(m); out.push('<line class="cl2-grid" x1="' + r1(x) + '" y1="' + r1(R.y0) + '" x2="' + r1(x) + '" y2="' + r1(R.y1) + '"/>' + (m ? tx(x, R.y1 + 16, String(m), 'cl2-tick', 'middle') : '')); }
      for(var v = 0; v <= YMAX; v += YMAX / 4){ var y = recYo(v); out.push('<line class="cl2-grid" x1="' + r1(R.x0) + '" y1="' + r1(y) + '" x2="' + r1(R.x1) + '" y2="' + r1(y) + '"/>' + (v > 0 && v < YMAX ? tx(R.x0 - 6, y + 4, String(v), 'cl2-tick', 'end') : '')); }
      out.push(tx((R.x0 + R.x1) / 2, R.y1 + 38, 'Minutes', 'cl2-axt', 'middle'));
      out.push(tx(R.x0 - (g.ph ? 30 : 50), R.y0 - 14, g.ph ? 'Total presses' : 'Total presses (cumulative record)', 'cl2-axt', 'start'));
      // the dial plate
      var d = g.dial;
      out.push('<circle class="cl2-plate" cx="' + r1(d.cx) + '" cy="' + r1(d.cy) + '" r="' + r1(d.r + (g.ph ? 30 : 40)) + '"/>');
      gStatic.innerHTML = DEFS + out.join('');
    }
    function recXo(m){ var R = G.rec; return R.x0 + (R.x1 - R.x0) * m / MINS; }
    function recYo(v){ var R = G.rec; return R.y1 - (R.y1 - R.y0) * v / YMAX; }
    function lineOf(k, upto){ var c = runOf(k).cum, out = ''; for(var i = 0; i < c.length; i++){ if(c[i][0] > upto + 1e-9) break; out += (i ? 'L' : 'M') + r1(recXo(c[i][0])) + ' ' + r1(recYo(c[i][1])); } return out; }
    function presAt(k, tMin){ var s = runOf(k).s, n = 0; for(var i = 0; i < s.presses.length; i++){ if(s.presses[i] > tMin * 60) break; n++; } return n; }
    function paintOP(){
      if(!G || st.tab !== 'op') return;
      var g = G, out = [], k = O.k, upto = Math.min(O.t, MINS * O.sweep), sec = upto * 60, s = runOf(k).s;
      // the box: the rat presses when a press falls near this moment; a pellet in the cup after a reward
      var press = s.presses.some(function(p){ return p <= sec && p > sec - 0.6; }) && O.t < MINS, pellet = s.rewards.some(function(p){ return p <= sec && p > sec - 3; }) && O.t < MINS, light = pellet;
      out.push(skinner(g.box[0], g.box[1], g.box[2], g.box[3], press || O.t >= MINS, pellet || O.t >= MINS, light));
      if(!g.ph) out.push(tx(g.box[0] + g.box[2] / 2, g.box[1] - 8, 'Lever press = a chance at food', 'cl2-axt', 'middle'));
      // the tried records (thin, solid, named) and this one (bold), drawn up to the time
      var R = g.rec, labs = [];
      O.tried.forEach(function(kk){ if(kk === k) return; out.push('<path class="cl2-rec is-old is-' + kk + '" d="' + lineOf(kk, MINS) + '"/>'); var n = presAt(kk, MINS); labs.push({ k: kk, y: recYo(n), txt: SCH[kk].name, cls: 'is-old' }); });
      out.push('<path class="cl2-rec is-' + k + '" d="' + lineOf(k, upto) + '"/>');
      // reward marks: small ticks on the line (the recorder's pen marks)
      s.rewards.forEach(function(rt){ if(rt > sec) return; var n = presAt(k, rt / 60), x = recXo(rt / 60), y = recYo(n); out.push('<line class="cl2-rew" x1="' + r1(x) + '" y1="' + r1(y) + '" x2="' + r1(x + 5) + '" y2="' + r1(y + 6) + '"/>'); });
      var nNow = presAt(k, upto), px = recXo(upto), py = recYo(nNow);
      out.push('<circle class="cl2-pen" cx="' + r1(px) + '" cy="' + r1(py) + '" r="5"/>');
      labs.push({ k: k, y: py, txt: SCH[k].name + ': ' + nNow + ' presses', cls: 'is-now', x: px });
      // names at the line ends, kept apart
      labs.sort(function(a, b){ return a.y - b.y; });
      for(var i = 1; i < labs.length; i++) if(labs[i].y - labs[i - 1].y < 24) labs[i].y = labs[i - 1].y + 24;
      labs.forEach(function(L){
        var fs = g.ph ? 12 : 13, w = tw(L.txt, fs, 800) + 16, x = L.cls === 'is-now' ? Math.min(L.x + 10, R.x1 - w) : R.x1 - w - 4, y = clamp(L.y - 14, R.y0 + 8, R.y1 - 8);
        if(L.cls === 'is-now' && x + w > R.x1){ x = R.x1 - w; }
        out.push(pill(x, y, L.txt, L.cls + ' is-' + L.k + (L.cls === 'is-now' ? ' is-solid' : ''), fs, 'start').svg);
      });
      // the dial's stop names and the knob's pointer
      var d = g.dial;
      out.push('<circle class="cl2-knobc" cx="' + r1(d.cx) + '" cy="' + r1(d.cy) + '" r="' + r1(d.r) + '"/>');
      var pa = d.ang[SK4.indexOf(k)] * Math.PI / 180;
      out.push('<line class="cl2-pointer" x1="' + r1(d.cx) + '" y1="' + r1(d.cy) + '" x2="' + r1(d.cx + d.r * 0.85 * Math.cos(pa)) + '" y2="' + r1(d.cy + d.r * 0.85 * Math.sin(pa)) + '"/>');
      SK4.forEach(function(kk, j){ var p = d.lab[j]; out.push(tx(p[0], p[1] + 5, kk.toUpperCase(), 'cl2-stopt' + (kk === k ? ' is-on' : ''), 'middle')); });
      out.push(tx(d.cx, d.cy + d.r + (g.ph ? 22 : 30), g.ph ? 'Schedule' : 'Reward rule (schedule)', 'cl2-axt', 'middle'));
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'A rat in a Skinner box and its cumulative record on ' + SCH[k].name.toLowerCase() + ': ' + nNow + ' presses in ' + Math.round(upto * 10) / 10 + ' minutes.');
      placeOP();
      if(!opPlay.playing() && O.sweep >= 1) causeOP();
    }
    function placeOP(){
      dial.place();
      var d = G.dial;
      dialStops.forEach(function(t, j){ var p = d.lab[j]; t.place([p[0] - 22, p[1] - 18, 44, 36]); });
    }
    function causeOP(){ var s = SCH[O.k]; cause.set([{ t: s.name, role: 'cs', say: s.name }, { t: s.cz, role: 'ucs', say: s.how }, { t: s.czs, role: 'ink', say: s.shape }]); }
    function setSched(k){
      if(k === O.k && O.sweep >= 1) return;
      O.k = k; if(O.tried.indexOf(k) < 0) O.tried.push(k);
      if(opPlay.playing()) opPlay.stop();
      O.t = 5; causeOP();
      cancelAnimationFrame(O.raf);
      if(K.reduced()){ O.sweep = 1; paintOP(); sayOP(); return; }
      var t0 = performance.now(); O.sweep = 0;
      (function fr(t){ O.sweep = clamp((t - t0) / 700, 0, 1); paintOP(); if(O.sweep < 1) O.raf = requestAnimationFrame(fr); else { paintOP(); sayOP(); } })(t0);
    }
    function sayOP(){ var s = SCH[O.k]; say(s.name + ': ' + s.how + '. ' + presAt(O.k, 5) + ' presses in 5 minutes: ' + s.shape + '.'); }

    /* ================================================================ 3 consequences */
    function posOf(key){ var th = THINGS.filter(function(x){ return x.k === key; })[0]; return Q.moved === key ? (th.home === 'in' ? 'out' : 'in') : th.home; }
    function drawStaticCQ(){
      var g = G, out = [], r = g.room;
      out.push('<rect class="cl2-bwall" x="0" y="0" width="' + r1(r[2]) + '" height="' + r1(g.floor) + '"/><rect class="cl2-bfloor" x="0" y="' + r1(g.floor) + '" width="' + r1(r[2]) + '" height="' + r1(r[3] - g.floor) + '"/>');
      var wx = r[2] * 0.56, ww = r[2] * 0.2;
      if(!g.ph) out.push('<rect class="cl2-bwin" x="' + r1(wx) + '" y="' + r1(r[3] * 0.1) + '" width="' + r1(ww) + '" height="' + r1(r[3] * 0.24) + '" rx="6"/><line class="cl2-mull" x1="' + r1(wx + ww / 2) + '" y1="' + r1(r[3] * 0.1) + '" x2="' + r1(wx + ww / 2) + '" y2="' + r1(r[3] * 0.34) + '"/>');
      var dk = g.desk;
      out.push('<rect class="cl2-desk" x="' + r1(dk[0]) + '" y="' + r1(dk[1]) + '" width="' + r1(dk[2]) + '" height="12" rx="4"/><rect class="cl2-desk" x="' + r1(dk[0] + 8) + '" y="' + r1(dk[1] + 12) + '" width="12" height="' + r1(g.floor - dk[1] - 12) + '"/><rect class="cl2-desk" x="' + r1(dk[0] + dk[2] - 20) + '" y="' + r1(dk[1] + 12) + '" width="12" height="' + r1(g.floor - dk[1] - 12) + '"/>');
      // homework on the desk
      out.push('<rect class="cl2-hw" x="' + r1(dk[0] + dk[2] * 0.3) + '" y="' + r1(dk[1] - 6) + '" width="' + r1(dk[2] * 0.22) + '" height="7" rx="1" transform="rotate(-4 ' + r1(dk[0] + dk[2] * 0.4) + ' ' + r1(dk[1]) + ')"/>');
      var tr = g.tray;
      out.push('<rect class="cl2-tray" x="' + r1(tr[0]) + '" y="' + r1(tr[1]) + '" width="' + r1(tr[2]) + '" height="' + r1(tr[3]) + '" rx="14"/>');
      out.push(tx(tr[0] + tr[2] / 2, tr[1] + (g.ph ? 20 : 28), 'Out of the room', 'cl2-axt', 'middle'));
      if(!g.ph) out.push(tx(tr[0] + tr[2] / 2, tr[1] + 54, 'Tap a thing to move it', 'cl2-tick', 'middle'));
      out.push(tx(r[2] * 0.06, g.ph ? 22 : 34, 'Right after doing homework:', 'cl2-axt', 'start'));
      // the meter
      var m = g.meter;
      out.push('<rect class="cl2-mbg" x="' + r1(m[0]) + '" y="' + r1(m[1]) + '" width="' + r1(m[2]) + '" height="' + r1(m[3]) + '" rx="10"/>');
      out.push(tx(m[0] + m[2] / 2, m[1] - 10, g.ph ? 'Homework' : 'Homework done', 'cl2-axt', 'middle'));
      out.push(tx(m[0] + m[2] / 2, m[1] + m[3] + 18, g.ph ? 'next weeks' : 'over the next weeks', 'cl2-tick', 'middle'));
      gStatic.innerHTML = DEFS + out.join('');
    }
    function thingSvg(th, x, y, s){
      var o = '<g class="cl2-th is-' + th.k + '">';
      if(th.k === 'sticker') o += '<path class="cl2-star" d="' + starPath(x, y, s * 0.42, s * 0.2) + '"/>';
      else if(th.k === 'chores') o += '<rect class="cl2-note" x="' + r1(x - s * 0.32) + '" y="' + r1(y - s * 0.42) + '" width="' + r1(s * 0.64) + '" height="' + r1(s * 0.84) + '" rx="4"/>' + [0, 1, 2].map(function(i){ return '<line class="cl2-noteln" x1="' + r1(x - s * 0.2) + '" y1="' + r1(y - s * 0.2 + i * s * 0.2) + '" x2="' + r1(x + s * 0.2) + '" y2="' + r1(y - s * 0.2 + i * s * 0.2) + '"/>'; }).join('');
      else if(th.k === 'phone') o += '<rect class="cl2-phone" x="' + r1(x - s * 0.22) + '" y="' + r1(y - s * 0.4) + '" width="' + r1(s * 0.44) + '" height="' + r1(s * 0.8) + '" rx="6"/><rect class="cl2-screen" x="' + r1(x - s * 0.17) + '" y="' + r1(y - s * 0.32) + '" width="' + r1(s * 0.34) + '" height="' + r1(s * 0.58) + '" rx="2"/>';
      else { o += '<circle class="cl2-clock" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(s * 0.34) + '"/><circle class="cl2-bell" cx="' + r1(x - s * 0.26) + '" cy="' + r1(y - s * 0.3) + '" r="' + r1(s * 0.12) + '"/><circle class="cl2-bell" cx="' + r1(x + s * 0.26) + '" cy="' + r1(y - s * 0.3) + '" r="' + r1(s * 0.12) + '"/><line class="cl2-hand" x1="' + r1(x) + '" y1="' + r1(y) + '" x2="' + r1(x) + '" y2="' + r1(y - s * 0.22) + '"/><line class="cl2-hand" x1="' + r1(x) + '" y1="' + r1(y) + '" x2="' + r1(x + s * 0.16) + '" y2="' + r1(y) + '"/>';
        if(posOf('nag') === 'in' && !(Q.moved === 'nag' && Q.f < 1)) o += '<path class="cl2-buzz" d="M' + r1(x - s * 0.55) + ' ' + r1(y - s * 0.3) + ' l-6 -6 M' + r1(x + s * 0.55) + ' ' + r1(y - s * 0.3) + ' l6 -6 M' + r1(x - s * 0.6) + ' ' + r1(y) + ' h-8 M' + r1(x + s * 0.6) + ' ' + r1(y) + ' h8"/>'; }
      return o + '</g>';
    }
    function starPath(cx, cy, R, rr){ var p = ''; for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr : R; p += (i ? 'L' : 'M') + r1(cx + q * Math.cos(a)) + ' ' + r1(cy + q * Math.sin(a)); } return p + 'Z'; }
    function thingAt(th){
      var g = G, where = posOf(th.k), to = g.at[th.k][where];
      if(Q.moved === th.k && Q.f < 1 && Q.from){ var e = ease(Q.f), fr = g.at[th.k][Q.from]; return [fr[0] + (to[0] - fr[0]) * e, fr[1] + (to[1] - fr[1]) * e - Math.sin(Math.PI * e) * 60]; }
      if(Q.back === th.k && Q.fb < 1){ var e2 = ease(Q.fb), home = g.at[th.k][th.home], away = g.at[th.k][th.home === 'in' ? 'out' : 'in']; return [away[0] + (home[0] - away[0]) * e2, away[1] + (home[1] - away[1]) * e2 - Math.sin(Math.PI * e2) * 50]; }
      return to;
    }
    function kidSvg(x, y, h, mood){
      var rk = window.LevlFx.art.cast({ x: x - h * 0.12, y: y, h: h * 1.12, age: 9, pose: 'write', facing: 1 });
      if(rk) return '<rect class="cl2-chair" x="' + r1(x - h * 0.34) + '" y="' + r1(y - h * 0.3) + '" width="' + r1(h * 0.36) + '" height="8" rx="3"/><path class="cl2-chairl" fill="none" d="M' + r1(x - h * 0.31) + ' ' + r1(y) + 'V' + r1(y - h * 0.72) + 'M' + r1(x - h * 0.02) + ' ' + r1(y - h * 0.3) + 'V' + r1(y) + '"/>' + rk.svg;
      var hr = h * 0.13, o = [];
      // the chair, the child seated at the desk (side view), an arm on the homework
      o.push('<rect class="cl2-chair" x="' + r1(x - h * 0.3) + '" y="' + r1(y - h * 0.42) + '" width="' + r1(h * 0.34) + '" height="8" rx="3"/><line class="cl2-chairl" x1="' + r1(x - h * 0.27) + '" y1="' + r1(y - h * 0.42) + '" x2="' + r1(x - h * 0.27) + '" y2="' + r1(y) + '"/><line class="cl2-chairl" x1="' + r1(x + h * 0.02) + '" y1="' + r1(y - h * 0.42) + '" x2="' + r1(x + h * 0.02) + '" y2="' + r1(y) + '"/><line class="cl2-chairl" x1="' + r1(x - h * 0.3) + '" y1="' + r1(y - h * 0.42) + '" x2="' + r1(x - h * 0.33) + '" y2="' + r1(y - h * 0.9) + '"/>');
      o.push('<path class="cl2-legs" d="M' + r1(x - h * 0.12) + ' ' + r1(y - h * 0.46) + ' h' + r1(h * 0.22) + ' v' + r1(h * 0.44) + '"/>');
      o.push('<path class="cl2-torso" d="M' + r1(x - h * 0.2) + ' ' + r1(y - h * 0.44) + ' Q' + r1(x - h * 0.22) + ' ' + r1(y - h * 0.78) + ' ' + r1(x - h * 0.05) + ' ' + r1(y - h * 0.8) + ' Q' + r1(x + h * 0.06) + ' ' + r1(y - h * 0.7) + ' ' + r1(x + h * 0.04) + ' ' + r1(y - h * 0.44) + ' Z"/>');
      o.push('<path class="cl2-arm" d="M' + r1(x - h * 0.08) + ' ' + r1(y - h * 0.72) + ' Q' + r1(x + h * 0.06) + ' ' + r1(y - h * 0.56) + ' ' + r1(x + h * 0.26) + ' ' + r1(y - h * 0.6) + '"/>');
      var hy = y - h * 0.8 - hr * 1.05, hx = x - h * 0.04;
      o.push('<circle class="cl2-head" cx="' + r1(hx) + '" cy="' + r1(hy) + '" r="' + r1(hr) + '"/><path class="cl2-hair" d="M' + r1(hx - hr) + ' ' + r1(hy) + ' Q' + r1(hx - hr) + ' ' + r1(hy - hr * 1.3) + ' ' + r1(hx + hr * 0.3) + ' ' + r1(hy - hr * 1.05) + ' Q' + r1(hx + hr * 1.05) + ' ' + r1(hy - hr * 0.6) + ' ' + r1(hx + hr * 0.9) + ' ' + r1(hy - hr * 0.2) + ' Q' + r1(hx) + ' ' + r1(hy - hr * 0.7) + ' ' + r1(hx - hr) + ' ' + r1(hy) + 'Z"/>');
      o.push('<circle class="cl2-eye" cx="' + r1(hx + hr * 0.5) + '" cy="' + r1(hy - hr * 0.05) + '" r="' + r1(hr * 0.1) + '"/>');
      o.push('<path class="cl2-mouth" d="M' + r1(hx + hr * 0.3) + ' ' + r1(hy + hr * 0.45) + ' q' + r1(hr * 0.25) + ' ' + r1(mood > 0 ? hr * 0.18 : mood < 0 ? -hr * 0.16 : 0) + ' ' + r1(hr * 0.5) + ' 0"/>');
      return o.join('');
    }
    function paintCQ(){
      if(!G || st.tab !== 'cq') return;
      var g = G, out = [], th = Q.moved ? THINGS.filter(function(x){ return x.k === Q.moved; })[0] : null, up = th ? (th.cell.indexOf('reinforcement') > -1) : null;
      out.push(kidSvg(g.kid[0], g.kid[1], g.kidH, Q.meter > 0.55 ? 1 : Q.meter < 0.45 ? -1 : 0));
      THINGS.forEach(function(t){ var p = thingAt(t); out.push(thingSvg(t, p[0], p[1], g.ts)); out.push(tx(p[0], p[1] + g.ts * 0.6 + 12, g.ph || g.tray[2] < 280 ? t.short : t.name, 'cl2-thn', 'middle')); });
      // the meter: homework done over the next weeks (animated toward its new level)
      var m = g.meter, f = Q.meter, h = m[3] * f;
      out.push('<rect class="cl2-mfill' + (up === true ? ' is-up' : up === false ? ' is-down' : '') + '" x="' + r1(m[0] + 4) + '" y="' + r1(m[1] + m[3] - h) + '" width="' + r1(m[2] - 8) + '" height="' + r1(Math.max(0, h - 4)) + '" rx="7"/>');
      out.push('<line class="cl2-mmid" x1="' + r1(m[0] - 6) + '" y1="' + r1(m[1] + m[3] / 2) + '" x2="' + r1(m[0] + m[2] + 6) + '" y2="' + r1(m[1] + m[3] / 2) + '"/>');
      if(th && Q.f >= 1 && Math.abs(Q.meter - Q.meterTo) < 0.01){
        var ax = m[0] - (g.ph ? 18 : 24), ay = m[1] + m[3] / 2;
        out.push('<path class="cl2-arrowud ' + (up ? 'is-up' : 'is-down') + '" d="M' + r1(ax) + ' ' + r1(ay + (up ? 22 : -22)) + ' V' + r1(ay + (up ? -22 : 22)) + ' m-8 ' + (up ? 10 : -10) + ' l8 ' + (up ? -10 : 10) + ' l8 ' + (up ? 10 : -10) + '"/>');
        // the cell's name on the thing that moved
        var p = thingAt(th), inTray = posOf(th.k) === 'out', pw = tw(th.cell, g.ph ? 12 : 14, 800) / 2 + 12;
        var py = inTray && g.ph ? g.tray[1] - 16 : p[1] - g.ts * 0.62 - 14, pxc = inTray ? clamp(p[0], g.tray[0] + pw, g.tray[0] + g.tray[2] - pw) : clamp(p[0], pw + 6, g.room[2] - pw - 6);
        out.push(pill(pxc, py, th.cell, (up ? 'is-cs' : 'is-ucs') + ' is-solid', g.ph ? 12 : 14).svg);
      }
      gDyn.innerHTML = out.join('');
      sceneBox.setAttribute('aria-label', 'A child doing homework in a bedroom. ' + THINGS.map(function(t){ return t.name + (posOf(t.k) === 'in' ? ' in the room' : ' out of the room'); }).join(', ') + '.' + (th ? ' ' + th.cell + ': homework ' + (up ? 'goes up.' : 'goes down.') : ''));
      placeCQ();
      if(!th) cause.set([{ t: 'Move one thing in or out', role: 'ink' }, { t: 'watch the homework', role: 'cs' }]);
    }
    function placeCQ(){
      if(!G || st.tab !== 'cq') return;
      THINGS.forEach(function(t, i){ var p = thingAt(t), s = G.ts; thingTaps[i].place([p[0] - s * 0.55, p[1] - s * 0.55, s * 1.1, s * 1.1 + 16]); thingTaps[i].el.setAttribute('aria-label', t.name + ': ' + (posOf(t.k) === 'in' ? 'in the room. Tap to take it away after homework.' : 'out of the room. Tap to bring it in after homework.')); });
    }
    function moveThing(key){
      var th = THINGS.filter(function(x){ return x.k === key; })[0];
      cancelAnimationFrame(Q.raf);
      var prev = Q.moved;
      if(prev === key){ Q.back = key; Q.fb = 0; Q.moved = null; Q.meterTo = 0.5; }
      else { if(prev){ Q.back = prev; Q.fb = 0; } else Q.back = null; Q.moved = key; Q.from = th.home; Q.f = 0; Q.meterTo = th.cell.indexOf('reinforcement') > -1 ? 0.84 : 0.18; }
      var t0 = performance.now(), D = K.reduced() ? 1 : 600, M0 = Q.meter;
      (function fr(t){
        var f = clamp((t - t0) / D, 0, 1);
        if(Q.moved) Q.f = f; if(Q.back) Q.fb = f;
        // the meter moves once the thing has landed (the weeks after)
        var fm = clamp((t - t0 - D) / (K.reduced() ? 1 : 900), 0, 1);
        Q.meter = M0 + (Q.meterTo - M0) * ease(fm);
        paintCQ();
        if(f < 1 || fm < 1){ Q.raf = requestAnimationFrame(fr); return; }
        Q.back = null; paintCQ();
        if(Q.moved){ var up = th.cell.indexOf('reinforcement') > -1;
          cause.set([{ t: th.verb, role: th.nice ? 'cs' : 'ucs' }, { t: th.nice ? 'pleasant' : 'unpleasant', role: 'ink' }, { t: 'homework ' + (up ? 'goes up' : 'goes down'), role: up ? 'cs' : 'ucs' }]);
          setTimeout(function(){ if(Q.moved === key && st.tab === 'cq') cause.take(th.cell + ': ' + th.rule + ', and the behavior ' + (up ? 'increases.' : 'decreases.')); }, 1600);
          say(th.verb + ' right after homework. ' + th.cell + ': homework ' + (up ? 'goes up.' : 'goes down.')); }
        else { cause.set([{ t: 'Move one thing in or out', role: 'ink' }, { t: 'watch the homework', role: 'cs' }]); say(th.name + ' back where it was.'); }
      })(t0);
    }

    /* ================================================================ shared */
    var DEFS = '<defs><filter id="cl2f-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-opacity=".18"/></filter></defs>';
    var CUE = {
      cc: { text: 'Tap the food: tone + food', at: function(){ return G && G.dish ? [G.dish[0], G.dish[1] - 52 * G.k] : [0, 0]; }, side: 'above' },
      op: { text: 'Turn the dial', at: function(){ return G && G.dial ? (G.ph ? [G.dial.cx + G.dial.r + 32, G.dial.cy] : [G.dial.cx, G.dial.cy + G.dial.r + 34]) : [0, 0]; }, side: null },
      cq: { text: 'Tap a thing to move it', at: function(){ return G && G.at ? (function(){ var p = G.at.sticker.out; return [p[0], p[1] + G.ts * 0.6 + 22]; })() : [0, 0]; }, side: 'below' } };
    var cues = {};
    TABS.forEach(function(t){ var co = { key: 'appsych-cond-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); } }; Object.defineProperty(co, 'side', { get: function(){ return CUE[t.value].side || (G && G.ph ? 'right' : 'below'); } }); cues[t.value] = K.cue(layer, co); });
    function hideCue(used){ var c = cues[st.tab]; if(c && c.active()) c.hide(used); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      cc: [{ id: 'food', text: 'Tap the food: the tone sounds, then food comes.', target: function(){ return tapFood.el; } },
        { id: 'tone', text: 'Tap the speaker: the tone alone. How many drops now?', target: function(){ return tapTone.el; } },
        { id: 'rest', text: 'Tap the window to rest a day, then try the tone again.', target: function(){ return tapRest.el; } }],
      op: [{ id: 'dial', text: 'Turn the dial to change the reward rule.', target: function(){ return dial.knob; } },
        { id: 'read', text: 'The pen draws every press. Steeper means faster pressing.', target: function(){ return sceneBox; } }],
      cq: [{ id: 'thing', text: 'Tap a thing to bring it in or take it away right after homework.', target: function(){ return thingTaps[0].el; } },
        { id: 'read', text: 'The meter shows homework over the next weeks.', target: function(){ return sceneBox; } }] };
    var tours = {};
    TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-cond-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }
    function setTab(v){
      if(v === st.tab) return;
      stopAll(); hideCue(false);
      st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]);
      try{ history.replaceState(null, '', location.pathname + location.search + '#' + { cc: 'classical', op: 'schedules', cq: 'consequences' }[v]); }catch(e){}
      layoutNow(true); showCue();
    }
    function showFor(){
      var t = st.tab;
      [tapTone, tapFood, tapRest].forEach(function(x){ x.el.hidden = t !== 'cc'; }); ccPlay.el.hidden = t !== 'cc';
      dial.hide(t !== 'op'); dialStops.forEach(function(x){ x.el.hidden = t !== 'op'; }); opPlay.el.hidden = t !== 'op';
      thingTaps.forEach(function(x){ x.el.hidden = t !== 'cq'; });
    }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect();
      if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === H && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H); svg.setAttribute('width', Wd); svg.setAttribute('height', H);
      G = geo(Wd, H); showFor();
      if(st.tab === 'cc'){ drawStaticCC(); paintCC(); }
      else if(st.tab === 'op'){ drawStaticOP(); paintOP(); }
      else { drawStaticCQ(); paintCQ(); }
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    function stopAll(){
      if(ccPlay.playing()) ccPlay.stop(); C.auto = false; if(C.anim) finishTrial();
      if(opPlay.playing()){ opPlay.stop(); O.t = 5; }
      cancelAnimationFrame(O.raf); O.sweep = 1;
      if(Q.f < 1 || (Q.back && Q.fb < 1) || Q.meter !== Q.meterTo){ cancelAnimationFrame(Q.raf); Q.f = 1; Q.back = null; Q.meter = Q.meterTo; }
      TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); });
    }

    /* ================================================================ "?" */
    var ref = document.createElement('div'); ref.className = 'ls-sec cl2-ref';
    var cl8 = Math.round(CL.classical(rep('pair', 8).concat(['tone'])).cr[8]);
    ref.innerHTML = '<p class="cl2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">Classical conditioning</h3>' +
      '<p>Food in the mouth makes a dog salivate with no learning: the food is the <b>unconditioned stimulus (UCS)</b> and the salivating the <b>unconditioned response (UCR)</b>. A tone means nothing at first (a <b>neutral stimulus</b>). Sounded just before the food again and again, the tone becomes a <b>conditioned stimulus (CS)</b>: alone, it now brings salivation, the <b>conditioned response (CR)</b>. Learning it is <b>acquisition</b>; the tone alone again and again makes the CR fade (<b>extinction</b>); after a rest the CR comes back, weaker (<b>spontaneous recovery</b>), so extinction suppresses the learning instead of erasing it. Responding to a similar tone is <b>generalization</b>; responding only to the trained one is <b>discrimination</b>.</p>' +
      '<p class="bt-small">The drops are a teaching model (an association that grows by 30% of what is left on each pairing and fades the same way; a rest gives back 45% of what extinction took): ' + cl8 + ' drops after 8 pairings. The shape is the published one; the numbers are illustrative. The dog in this picture is calm and cared for, as in a modern lab.</p>' +
      '<h3 class="ls-title-l">Reinforcement schedules</h3>' +
      '<p>A ratio schedule rewards a number of responses; an interval schedule rewards the first response after some time. Fixed means the number or time is set; variable means it changes unpredictably around an average. Typical records (Ferster and Skinner, 1957): fixed ratio, fast runs with a pause after each reward; variable ratio, the fastest and steadiest; fixed interval, scallops (slow after a reward, faster as the time nears); variable interval, slow and steady. Partial reinforcement, and variable schedules most of all, keep a behavior going longest once rewards stop (resistance to extinction).</p>' +
      '<p class="bt-small">The record is one simulated 5 minute session with typical relative rates (FR 30, VR 30, FI 60 s, VI 60 s), not data from one study. The pen marks each reward with a small tick.</p>' +
      '<h3 class="ls-title-l">Consequences</h3>' +
      '<p><b>Reinforcement</b> makes a behavior more likely; <b>punishment</b> makes it less likely. <b>Positive</b> means something is added; <b>negative</b> means something is taken away. So negative reinforcement (an unpleasant thing stops, like a nagging alarm) increases a behavior: it is not punishment.</p>' +
      '<div class="table-wrap" tabindex="0" role="region" aria-label="The four consequences"><table class="ls-tbl"><thead><tr><th scope="col"></th><th scope="col">Behavior goes up</th><th scope="col">Behavior goes down</th></tr></thead><tbody><tr><th scope="row">Something added</th><td>Positive reinforcement</td><td>Positive punishment</td></tr><tr><th scope="row">Something removed</th><td>Negative reinforcement</td><td>Negative punishment</td></tr></tbody></table></div>' +
      '<p class="bt-small">Sources: OpenStax Psychology 2e, 6.2 and 6.3; Ferster and Skinner (1957); the AP® Psychology course framework, topics 3.7 and 3.8.</p>' +
      '<p class="cl-notes">Notes for these topics: <a href="../notes/classical-conditioning.html">Classical conditioning</a> and <a href="../notes/operant-conditioning.html">Operant conditioning</a></p>';
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio && ctx.studio.close) try{ ctx.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx.go) ctx.go('explore'); setTimeout(startTour, 60); });

    function shown(mode){
      st.mode = mode;
      if(mode !== 'explore'){ stopAll(); hideCue(false); return; }
      setTimeout(function(){ layoutNow(true); showCue(); }, 30);
    }
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden) stopAll(); });
    try{ new MutationObserver(function(){ if(G) layoutNow(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });

    window.__cl2 = { S: function(){ return { tab: st.tab, trials: C.trials.slice(), k: O.k, t: O.t, tried: O.tried.slice(), moved: Q.moved, meter: Q.meter }; }, G: function(){ return G; },
      busy: function(){ return !!C.anim || ccPlay.playing() || opPlay.playing() || O.sweep < 1 || Q.f < 1 || (Q.back && Q.fb < 1) || Math.abs(Q.meter - Q.meterTo) > 1e-6; },
      CL: CL, crs: crs, segs: segs, presAt: presAt, SCH: SCH, THINGS: THINGS, posOf: posOf,
      set: function(o){
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        stopAll();
        if(o.trials){ C.trials = o.trials.slice(); C.anim = null; paintCC(); }
        if(o.trial) trial(o.trial);
        if(o.k){ dial.value(SK4.indexOf(o.k)); setSched(o.k); }
        if(o.tried){ O.tried = o.tried.slice(); }
        if(o.t != null){ O.t = o.t; O.sweep = 1; paintOP(); }
        if(o.moved !== undefined){ if(o.moved){ if(Q.moved !== o.moved) moveThing(o.moved); } else if(Q.moved) moveThing(Q.moved); }
        if(st.tab === 'op') paintOP();
      } };

    return { stage: stage, ref: ref, shown: shown };
  }

  /* ------------------------------------------------------------ mount */
  T.mount('conditioning-lab', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'conditioning-lab',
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
    T.drill(host, data, { slug: 'conditioning-lab', noun: 'drill',
      generate: function(r, ctx, type){ return CL.generate(r, ctx, type); },
      types: [{ value: 'labels', label: 'UCS, UCR, CS and CR' }, { value: 'phases', label: 'Acquisition to recovery' }, { value: 'schedule', label: 'Reinforcement schedules' }, { value: 'operant', label: 'Reinforcement or punishment' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { labels: 'Label the conditioning', phases: 'Reading a conditioning record', schedule: 'Which schedule?', operant: 'Name the consequence' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); }
    });
  }
  function figure(el, p, st){
    var g = p.figure, wide = (window.innerWidth || 1280) > 900, PW = wide ? 680 : 380, PH = wide ? 380 : 250, html = '';
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'phases'){
      var acq = g.pts.slice(0, g.nA), ext = g.pts.slice(g.nA, g.nA + g.nE), rec = g.pts.slice(g.restAt), stimName = (g.stim || 'tone').charAt(0).toUpperCase() + (g.stim || 'tone').slice(1);
      html = P.svg({ label: 'Drops of saliva to the ' + (g.stim || 'tone') + ' on each trial: ' + g.pts.map(function(q){ return 'trial ' + q[0] + ' ' + q[1]; }).join(', ') + '. A rest between trials ' + g.restAt + ' and ' + (g.restAt + 1) + '.', kind: 'line', width: PW, height: wide ? PH : 190,
        x: [0, g.pts.length + 1], y: [0, 14], xStep: 2, yStep: 2,
        series: [{ name: stimName + ' + food', points: acq }, { name: stimName + ' alone', points: ext, dashed: true, cls: 's2' }, { name: wide ? stimName + ' alone after a rest' : 'After a rest', points: rec, dashed: true, cls: 's2' }],   // short names on a phone
        lines: [{ seg: true, through: [[g.restAt + 0.5, 0], [g.restAt + 0.5, 13.5]], cls: 's3', dashed: true, label: 'rest' }],
        xLabel: 'Trial', yLabel: 'Drops of saliva' });
    } else if(g.kind === 'labels'){
      var sc = CL.SCENARIOS.filter(function(s){ return s.k === g.scene; })[0];
      var cells = [['ucs', 'UCS', 'is-ucs'], ['ucr', 'UCR', 'is-ucs'], ['cs', 'CS', 'is-cs'], ['cr', 'CR', 'is-cs']];
      // A label shows once its step is answered; the UCR (not always asked) with the UCS.
      var shownOf = function(k){ return !!(st[k] || (k === 'ucr' && st.ucs && (p.given.order || []).indexOf('ucr') < 0)); };
      html = '<div class="cl-lab4">' + cells.map(function(c){ var shown = shownOf(c[0]); return '<div class="cl-l ' + c[2] + (shown ? ' is-shown' : '') + '"><span>' + c[1] + '</span><b>' + (shown ? esc(sc[c[0]]) : '?') + '</b></div>'; }).join('') + '</div>' +
        '<p class="cl-lab-note">Before: ' + (shownOf('ucs') ? esc(sc.ucs) : '?') + ' (UCS) → ' + (shownOf('ucr') ? esc(sc.ucr) : 'a response with no learning') + ' (UCR). After pairing: ' + (shownOf('cs') ? esc(sc.cs) : 'the neutral stimulus') + ' (CS) → ' + (shownOf('cr') ? esc(sc.cr) : '?') + ' (CR).</p>';
    } else if(g.kind === 'schedule'){
      // The four record shapes from 4-minute simulated sessions (the same
      // model as Explore). Each mini has its own y scale so its shape shows;
      // the rate under it (presses per minute) compares the steepness.
      html = '<div class="cl-rec4">' + CL.SCHEDULES.map(function(s){
        var q = CL.session(s.k, 7, 4), pts = CL.cumulative(q.presses, 4, 0.02), w = 260, h = 120, l = 8, b = h - 8, top = 8, yM = Math.max(10, q.presses.length) * 1.04;
        var on = st.shape && s.k === g.k, named = st.sched || st.shape, rate = Math.round(q.presses.length / 4);
        var line = pts.map(function(p2){ return (l + p2[0] / 4 * (w - l - 6)).toFixed(1) + ',' + (b - p2[1] / yM * (b - top)).toFixed(1); }).join(' ');
        return '<div class="cl-r' + (on ? ' is-on' : '') + '"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + (named ? esc(s.name) + ' record: ' : 'A cumulative record: ') + esc(s.shape.toLowerCase()) + ', about ' + rate + ' presses a minute"><line class="cl-axis" x1="' + l + '" x2="' + (w - 6) + '" y1="' + b + '" y2="' + b + '"/><line class="cl-axis" x1="' + l + '" x2="' + l + '" y1="' + top + '" y2="' + b + '"/><polyline class="cl-mini" points="' + line + '"/></svg><span>' + (named ? '<b>' + esc(s.name) + '.</b> ' : '') + esc(s.shape.split(' (')[0]) + '</span><em>about ' + rate + ' presses a minute</em></div>';
      }).join('') + '</div><p class="cl-lab-note">Each record has its own scale; the rate shows which is steeper.</p>';
    } else if(g.kind === 'operant'){
      var named = st.name, Q = [[true, true, 'Positive reinforcement'], [true, false, 'Positive punishment'], [false, true, 'Negative reinforcement'], [false, false, 'Negative punishment']];
      html = '<div class="cl-q4"><span></span><span class="cl-q4h">Behavior up</span><span class="cl-q4h">Behavior down</span>' +
        [true, false].map(function(add){ return '<span class="cl-q4h">' + (add ? 'Added' : 'Removed') + '</span>' + [true, false].map(function(up){
          var on = (st.addrem ? add === g.add : true) && (st.updown ? up === g.up : true) && (st.addrem || st.updown), q = Q.filter(function(x){ return x[0] === add && x[1] === up; })[0];
          return '<span class="cl-q4c' + (on ? ' is-on' : '') + (named && add === g.add && up === g.up ? ' is-key' : '') + '">' + q[2] + '</span>';
        }).join(''); }).join('') + '</div>';
    }
    el.innerHTML = '<figure class="cd-fig cl-qfig">' + html + '</figure>';
  }
})();
