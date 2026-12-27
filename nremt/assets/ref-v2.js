/* Reference cards, tools v2 Explore (docs/tools-v2-nremt-reference-cards-brief.md). One idea: the numbers an EMT
   scores a patient by come from what you can see on the patient. Eight tabs, each a quick reference used on a drawn
   patient: Vitals (an age knob grows the patient, the heart, breaths and the cuff follow the course's table), GCS
   (tap the eyes, the words and the arms; the arms take the posture), APGAR (a newborn's five signs), Triangle (a
   toddler in a doorway, three sides), Burns (the Rule of Nines shaded on the body), START (a casualty and the tag),
   Stroke (the Cincinnati scale) and Oxygen (a device on the face and the flowmeter). Every number comes from
   NremtRefGen (ref-gen.js), the same tables as "?" and Test yourself.

     NremtRefV2.build({ studio, onTab }) -> { stage, ref, tab(id?), shown(), hidden(), TABS }
   window.__rc (sweeps): S(), G(), set({ tab, ... }), busy()                                                            */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', PD = window.NremtPatientDraw, FG = window.NremtFigure, R = window.NremtRefGen;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function lerp(a, b, t){ return a + (b - a) * t; }

  var TABS = [
    { id: 'vitals', name: 'Vitals by age', short: 'Vitals', card: 'pedsVitals', purpose: 'Drag the age. Normal rates change as a child grows.' },
    { id: 'gcs', name: 'Glasgow Coma Scale', short: 'GCS', card: 'gcs', purpose: 'Tap the eyes, words and arms. The parts add up.' },
    { id: 'apgar', name: 'APGAR', short: 'APGAR', card: 'apgar', purpose: 'Tap each sign on the newborn: 0, 1 or 2.' },
    { id: 'pat', name: 'Pediatric triangle', short: 'Triangle', card: 'pat', purpose: 'Tap a side. Which sides are wrong says what kind of sick.' },
    { id: 'burns', name: 'Rule of nines', short: 'Burns', card: 'burns', purpose: 'Tap the burned regions. The shares add up.' },
    { id: 'start', name: 'START triage', short: 'START', card: 'start', purpose: 'Change what you find. The first failed step sets the tag.' },
    { id: 'stroke', name: 'Stroke scale', short: 'Stroke', card: 'stroke', purpose: 'Tap face, arms and speech. One abnormal is enough.' },
    { id: 'o2', name: 'Oxygen devices', short: 'Oxygen', card: 'oxygen', purpose: 'Pick a device and drag the flow. Each works in its range.' }
  ];
  var BY = {}; TABS.forEach(function(t){ BY[t.id] = t; });

  /* ---- vitals: the ages on the knob ---- */
  var AGES = [{ m: 0.5, t: 'Newborn, 2 weeks', fig: 'infant-front', cm: 50 }, { m: 3, t: 'Infant, 3 months', fig: 'infant-front', cm: 60 }, { m: 9, t: 'Infant, 9 months', fig: 'infant-front', cm: 71 }];
  for(var y = 1; y <= 17; y++) AGES.push({ m: y * 12, t: (y < 3 ? 'Toddler' : y < 6 ? 'Preschool' : y < 12 ? 'School age' : 'Adolescent') + ', ' + y + (y === 1 ? ' year' : ' years'),
    fig: y < 3 ? 'toddler-front' : y < 12 ? 'child-front' : 'adult-front', cm: y < 2 ? 75 : y < 3 ? 87 : Math.min(172, 87 + (y - 2) * 6.6) });
  AGES.push({ m: 360, t: 'Adult', fig: 'adult-front', cm: 175 });

  /* ---- GCS: what the drawn patient does at each level ---- */
  var V_SAY = { 5: 'It’s Tuesday. I fell.', 4: 'Is it 2019? Where am I?', 3: 'Car! Blue! Mother!', 2: 'Mmmnnh…', 1: '' };
  // arm poses (adult image px): [shoulder, elbow, wrist, hand] for the patient's right (image left) and left
  var SH = { r: [134, 205], l: [346, 205] };
  var POSE = {
    rest: { r: [[112, 380], [96, 560], [90, 625]], l: [[368, 380], [384, 560], [390, 625]] },
    obey: { r: [[112, 380], [150, 320], [158, 290]], l: [[368, 380], [384, 560], [390, 625]] },
    local: { r: [[148, 360], [236, 262], [282, 214]], l: [[368, 380], [384, 560], [390, 625]] },
    withd: { r: [[112, 380], [96, 560], [90, 625]], l: [[372, 360], [332, 470], [318, 505]] },
    flex: { r: [[122, 368], [196, 300], [214, 282]], l: [[358, 368], [284, 300], [266, 282]] },
    ext: { r: [[128, 380], [124, 560], [132, 618]], l: [[352, 380], [356, 560], [348, 618]] }
  };
  var M_POSE = { 6: 'obey', 5: 'local', 4: 'withd', 3: 'flex', 2: 'ext', 1: 'rest' };
  var E_EYES = { 4: 'open', 3: 'open', 2: 'half', 1: 'closed' };

  function build(o){
    var K = window.LevlKit2, studio = o && o.studio;
    var St = { tab: 'vitals', age: 4, gcs: { E: 4, V: 5, M: 6 }, apgar: [2, 2, 2, 2, 2], pat: { A: 0, B: 0, C: 0 }, burns: {}, child: false,
      start: { walk: 0, breath: 0, rr: 0, pulse: 1, cmd: 1 }, stroke: { face: 0, arm: 0, speech: 0 }, o2: { dev: 'nc', flow: 2 }, cued: {}, took: {} };
    var stage = el('div', 'rc2');
    var tabs = K.tabs({ label: 'Which reference', items: TABS.map(function(t){ return { value: t.id, label: t.name, short: t.short }; }), value: St.tab, onChange: function(v){ setTab(v, true); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: BY[St.tab].purpose, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var box = el('div', 'rc2-scene'); box.id = 'rc2-scene';
    box.innerHTML = '<svg class="rc2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><defs>' + FG.defs() + '</defs><g class="rc2-bg"></g><g class="rc2-fig"></g><g class="rc2-ov"></g></svg>' +
      '<div class="rc2-ctl"></div>';
    stage.appendChild(box);
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.rc2-bg'), gFig = svg.querySelector('.rc2-fig'), gOv = svg.querySelector('.rc2-ov'), ctl = box.querySelector('.rc2-ctl');
    var layer = K.layer(box);
    var cause = K.cause({ label: 'What the score means' });
    var lines = el('div', 'rc2-lines'); lines.appendChild(cause.el); stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    var G = null, timers = [], token = 0, anim = 0, busy = 0;
    function reduced(){ return K.reduced(); }
    function later(ms, fn){ var my = token; busy++; timers.push(setTimeout(function(){ busy--; if(my === token) fn(); }, reduced() ? Math.min(ms, 60) : ms)); }
    function stopAll(){ token++; timers.forEach(clearTimeout); timers = []; busy = 0; if(anim){ cancelAnimationFrame(anim); anim = 0; } }

    /* ---- the knobs (one per tab that has one) ---- */
    var ageKnob = K.drag(layer, { key: 'nremt-rc-age', label: 'Age', min: 0, max: AGES.length - 1, step: 1, value: St.age,
      valuetext: function(v){ return AGES[v].t; }, track: [0, 0, 1, 0], tag: function(v){ return AGES[v].t.replace(/^[A-Za-z ]+, /, ''); }, onInput: function(v){ setAge(v, true); } });
    var flowKnob = K.drag(layer, { key: 'nremt-rc-flow', label: 'Oxygen flow, litres a minute', min: 0, max: 15, step: 1, value: St.o2.flow,
      valuetext: function(v){ return v + ' litres a minute'; }, track: [0, 0, 1, 0], tag: function(v){ return v + ' L/min'; }, onInput: function(v){ setFlow(v, true); } });

    /* ---- layout ---- */
    function layout(){
      var W = box.clientWidth, H = box.clientHeight; if(!W || !H) return null;
      return { W: W, H: H, wide: W >= 700, fs: W >= 1200 ? 16 : W >= 700 ? 15 : 13 };
    }
    // a figure placed in stage px: centre (cx, cy) of image point (ix, iy), scale k
    function figAt(name, cx, cy, ix, iy, k, o2){
      var r = FG.svg('rc2-' + St.tab, name, o2 || {}); if(!r) return null;
      return { svg: '<g class="rc2-pt" transform="translate(' + f1(cx) + ' ' + f1(cy) + ') scale(' + k.toFixed(4) + ') translate(' + f1(-ix) + ' ' + f1(-iy) + ')">' + r.svg + '</g>', M: r.M, f: r.f,
        P: function(x, y){ return [cx + (x - ix) * k, cy + (y - iy) * k]; } };
    }
    function pillSvg(cls, x, y, text, anchor, fs){
      fs = fs || G.fs;
      var w = measure(text, fs), pad = 9, X = anchor === 'end' ? x - w - pad * 2 : anchor === 'middle' ? x - w / 2 - pad : x;
      X = Math.max(4, Math.min(G.W - w - pad * 2 - 4, X));
      return '<g class="rc2-pill ' + cls + '"><rect x="' + f1(X) + '" y="' + f1(y - fs * 0.85) + '" width="' + f1(w + pad * 2) + '" height="' + f1(fs * 1.7) + '" rx="' + f1(fs * 0.85) + '"/><text x="' + f1(X + pad) + '" y="' + f1(y + fs * 0.35) + '" font-size="' + f1(fs) + '">' + esc(text) + '</text></g>';
    }
    var mctx = null;
    function measure(t, fs){ if(!mctx){ mctx = document.createElement('canvas').getContext('2d'); } mctx.font = '800 ' + fs + 'px Nunito, system-ui, sans-serif'; return mctx.measureText(t).width * 1.04; }

    /* ---- the controls on the picture (HTML buttons) ---- */
    function taps(list){
      ctl.innerHTML = list.map(function(b){ return '<button type="button" class="rc2-tap' + (b.cls ? ' ' + b.cls : '') + '" data-k="' + b.k + '" style="left:' + f1(b.x) + 'px;top:' + f1(b.y) + 'px"' + (b.pressed != null ? ' aria-pressed="' + b.pressed + '"' : '') + ' aria-label="' + esc(b.aria || b.label) + '">' + b.label + '</button>'; }).join('');
    }
    ctl.addEventListener('click', function(e){ var b = e.target.closest('.rc2-tap'); if(b){ if(cue) cue.hide(true); act(b.dataset.k); } });

    /* ======================= the tabs ======================= */
    function draw(){
      var g = layout(); if(!g) return; G = g;
      box.classList.toggle('is-wide', G.wide);
      box.setAttribute('data-tab', St.tab);
      svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
      ageKnob.hide(St.tab !== 'vitals'); flowKnob.hide(St.tab !== 'o2');
      var f = DRAW[St.tab]; f();
      if(cue) cue.place();
    }
    function needFig(name){ if(!FG.fig(name)){ if(!St.loading){ St.loading = 1; FG.load(function(){ St.loading = 0; draw(); }); } return false; } return true; }
    function bg(kind){
      var h = '<rect class="rc2-floor rc2-f-' + kind + '" x="0" y="0" width="' + G.W + '" height="' + G.H + '"/>';
      if(kind === 'road') for(var i = 0; i < 40; i++) h += '<circle class="rc2-grit" cx="' + f1((i * 97) % G.W) + '" cy="' + f1((i * 61) % G.H) + '" r="1.6"/>';
      gBg.innerHTML = h;
    }

    var DRAW = {
      /* 1. vitals by age */
      vitals: function(){
        bg('room');
        var a = AGES[St.age], row = R.VITALS[R.rowOf(a.m)];
        if(!needFig(a.fig)) return;
        var knobY = G.H - 64, top = 16, wide = G.wide, colW = wide ? G.W * 0.42 : G.W * 0.46;
        var f = FG.fig(a.fig), full = (G.H - 70 - top) / (f.h * 0.97), k = full * a.cm / 175;
        k = Math.min(k, (colW - 20) / f.w);
        var cx = colW / 2 + 6, cy = knobY - 30 - f.h * 0.97 * k / 2;
        var F = figAt(a.fig, cx, cy, f.w / 2, f.h * 0.485, k, { top: '#7FA7C9', bot: '#4A5B72', hair: a.m < 12 ? null : ['#5A4030', false] });
        gFig.innerHTML = '<rect class="rc2-ruler" x="' + f1(colW + 4) + '" y="' + f1(top) + '" width="10" height="' + f1(knobY - 30 - top) + '" rx="3"/>' + F.svg;
        // the three instruments on the right: heart, breaths, the cuff
        var rx = colW + (wide ? 60 : 30), rw = G.W - rx - 16, iy = top + 10, ih = (knobY - 40 - iy) / 3, fs = G.fs;
        var hr = (row[2] + row[3]) / 2, rr = (row[4] + row[5]) / 2, fl = R.sbpFloor(a.m), formula = a.m >= 12 && a.m <= 120;
        var h = [];
        var r0 = Math.min(ih * (wide ? 0.36 : 0.24), wide ? 78 : 46);
        h.push('<g class="rc2-heart" style="--beat:' + (60 / hr).toFixed(3) + 's" transform="translate(' + f1(rx + r0 + 4) + ' ' + f1(iy + ih * 0.5) + ')"><path class="rc2-heart-p" transform="scale(' + (r0 / 30).toFixed(3) + ')" d="M0 26C-30 6 -34 -14 -20 -24C-10 -30 -2 -24 0 -16C2 -24 10 -30 20 -24C34 -14 30 6 0 26Z"/></g>');
        var PX = wide ? rx + r0 * 2 + 28 : rx - 8, PD2 = wide ? 0 : r0 + 16, pf = wide ? fs * 1.35 : fs * 1.05;
        h.push(pillSvg('is-hr', PX, iy + ih * 0.5 + PD2, 'Heart ' + row[2] + ' to ' + row[3], 'start', pf));
        h.push('<g class="rc2-lung" style="--breath:' + (60 / rr).toFixed(3) + 's" transform="translate(' + f1(rx + r0 + 4) + ' ' + f1(iy + ih * 1.5) + ')"><g class="rc2-lung-i" transform="scale(' + (r0 / 30).toFixed(3) + ')"><path class="rc2-lung-p" d="M-4 -26V-6C-8 -2 -14 0 -18 -4C-28 0 -32 16 -28 26C-22 30 -10 28 -4 20ZM4 -26V-6C8 -2 14 0 18 -4C28 0 32 16 28 26C22 30 10 28 4 20Z"/></g></g>');
        h.push(pillSvg('is-rr', PX, iy + ih * 1.5 + PD2, 'Breaths ' + row[4] + ' to ' + row[5], 'start', pf));
        // the cuff's gauge: 0 to 180 mmHg on a half dial, the needle at the floor
        var gx = rx + r0 + 4, gy = iy + ih * (wide ? 2.62 : 2.45), gr = r0 * 1.05, ang = function(v){ return Math.PI * (1 - v / 180); };
        var nv = a.m >= 216 && St.age === AGES.length - 1 ? 90 : fl;
        h.push('<g class="rc2-gauge"><path class="rc2-g-face" d="M' + f1(gx - gr) + ' ' + f1(gy) + 'A' + f1(gr) + ' ' + f1(gr) + ' 0 0 1 ' + f1(gx + gr) + ' ' + f1(gy) + 'Z"/>' +
          '<path class="rc2-g-low" d="M' + f1(gx - gr * 0.92) + ' ' + f1(gy) + 'A' + f1(gr * 0.92) + ' ' + f1(gr * 0.92) + ' 0 0 1 ' + f1(gx + Math.cos(ang(nv)) * gr * 0.92) + ' ' + f1(gy - Math.sin(ang(nv)) * gr * 0.92) + '"/>' +
          '<line class="rc2-g-n" x1="' + f1(gx) + '" y1="' + f1(gy) + '" x2="' + f1(gx + Math.cos(ang(nv)) * gr * 0.86) + '" y2="' + f1(gy - Math.sin(ang(nv)) * gr * 0.86) + '"/><circle class="rc2-g-c" cx="' + f1(gx) + '" cy="' + f1(gy) + '" r="4"/></g>');
        var sbpTxt = St.age === AGES.length - 1 ? 'Systolic 90 to 140' : formula ? 'Lowest systolic 70 + 2 × ' + Math.floor(a.m / 12) + ' = ' + fl : 'Lowest systolic ' + row[6].replace('> ', '');
        h.push(pillSvg('is-bp', PX, wide ? gy - gr * 0.4 : gy + 22, wide ? sbpTxt : sbpTxt.replace('Lowest systolic ', 'Lowest BP '), 'start', wide ? pf : fs * 0.95));
        h.push(pillSvg('is-age', 10, top + 12, a.t, 'start', fs));
        gOv.innerHTML = h.join('');
        // fit the instrument pills: the longest must stay inside the stage
        gOv.querySelectorAll('.rc2-pill text').forEach(function(t){ var fsz = parseFloat(t.getAttribute('font-size')); while(t.getBBox().x + t.getBBox().width > G.W - 12 && fsz > 11.6){ fsz -= 0.5; t.setAttribute('font-size', f1(fsz)); var rr2 = t.previousElementSibling; rr2.setAttribute('width', f1(t.getBBox().width + 18)); } });
        ageKnob.place([24, knobY, G.W - 24, knobY]);
        ctl.innerHTML = '';
        svg.setAttribute('aria-label', a.t + ', lying on a stretcher. Heart rate ' + row[2] + ' to ' + row[3] + ', breaths ' + row[4] + ' to ' + row[5] + ', ' + sbpTxt + '.');
      },

      /* 2. GCS */
      gcs: function(){
        bg('room');
        if(!needFig('adult-front')) return;
        var g = St.gcs, f = FG.fig('adult-front'), wide = G.wide;
        var areaW = wide ? G.W * 0.56 : G.W * 0.66, areaH = wide ? G.H - 24 : G.H * 0.8;
        var k = Math.min(areaH / 700, areaW / 520), cx = areaW / 2 + (wide ? 20 : 0), cy = 12 + 340 * k;
        var pose = POSE[g.M === 6 ? 'obey' : M_POSE[g.M]] || POSE.rest;
        var F = figAt('adult-front', cx, cy, 240, 330, k, { top: '#6E8FB0', bot: '#3E4F66', hair: ['#4A3A2E', false], noArms: true, arms: arms(St.armNow || pose, '#6E8FB0') });
        Fg = F;
        var M = F.M, s = M.r / 44.3, extra = [];
        // the stimulus: your voice (E3) or a trapezius squeeze (E2 or less, or motor below 6)
        if(g.E === 3) extra.push(bubble(F.P(M.hx - 120, M.top - 30), 'Open your eyes!', 'is-emt', 'end'));
        if(g.E <= 2 || g.M <= 5){
          var pinch = g.M === 4 ? [356, 538] : [304, 184];
          extra.push('<g class="rc2-pinch" transform="translate(' + f1(F.P(pinch[0], pinch[1])[0]) + ' ' + f1(F.P(pinch[0], pinch[1])[1]) + ') scale(' + (k * 1.3).toFixed(3) + ')">' + PD.glove('ef-', 18, -10, 200, '', 1.3) + '</g>');
        }
        gFig.innerHTML = '<rect class="rc2-cot" x="' + f1(cx - 300 * k) + '" y="0" width="' + f1(600 * k) + '" height="' + G.H + '" rx="' + f1(30 * k) + '"/>' + F.svg + extra.join('');
        var fig = gFig.querySelector('.rc2-pt'); fig.setAttribute('data-eyes', E_EYES[g.E]);
        // words
        var h = [];
        if(V_SAY[g.V]) h.push(bubble(F.P(M.hx + 70, M.mouthY - 10), V_SAY[g.V], 'is-pt', 'start'));
        // the total and its parts
        var t = g.E + g.V + g.M, band = R.gcsBand(t), tx = wide ? G.W - 20 : G.W - 10, ty = wide ? 40 : G.H * 0.58;
        h.push(totalBlock(tx, ty, 'end', wide ? 44 : 34, [[String(t)], ['GCS: E' + g.E + ' V' + g.V + ' M' + g.M, 'rc2-tot-k'], [t === 15 ? 'Normal response' : wide ? band : band.replace(/ \(.*\)$/, ''), 'rc2-tot-b rc2-b-' + (t <= 8 ? 'bad' : t < 15 ? 'warn' : 'good'), G.fs * 0.95]]));
        if(wide){
          // the scale beside him: each part's levels as chips, the one he shows lit, its name under (display only)
          var lx = areaW + 70, lw = G.W - lx - 30, ly = ty + 130, rowH = Math.min(118, (G.H - ly - 20) / 3), cs = Math.min(46, (lw - 10) / 6.4);
          [['E', 'Eyes', 4], ['V', 'Words', 5], ['M', 'Movement', 6]].forEach(function(P, i){
            var y0 = ly + i * rowH, cur = g[P[0]], name = R.GCS[P[0]][P[2] - cur][1];
            h.push('<g class="rc2-lad"><text class="rc2-lad-k" x="' + f1(lx) + '" y="' + f1(y0) + '" font-size="' + f1(G.fs) + '">' + P[1] + ' (' + P[0] + ', 1 to ' + P[2] + ')</text>');
            for(var n = P[2]; n >= 1; n--){ var cx2 = lx + (P[2] - n) * (cs + 8); h.push('<rect class="rc2-lad-c' + (n === cur ? ' is-on' : '') + '" x="' + f1(cx2) + '" y="' + f1(y0 + 12) + '" width="' + f1(cs) + '" height="' + f1(cs) + '" rx="10"/><text class="rc2-lad-n' + (n === cur ? ' is-on' : '') + '" x="' + f1(cx2 + cs / 2) + '" y="' + f1(y0 + 12 + cs * 0.66) + '" text-anchor="middle" font-size="' + f1(cs * 0.5) + '">' + n + '</text>'); }
            h.push('<text class="rc2-lad-t" x="' + f1(lx) + '" y="' + f1(y0 + 12 + cs + G.fs * 1.4) + '" font-size="' + f1(G.fs) + '">' + esc(name) + '</text></g>');
          });
        }
        gOv.innerHTML = h.join('');
        // the three taps: on the eyes, beside the mouth, on the arm
        var pe = F.P(M.hx - M.r * 1.9, M.eyeY), pm = F.P(M.hx - M.r * 1.9, M.mouthY + M.r * 0.9), arm = pose.r[1];
        // the Arms chip sits below the patient's right hand (the hand reaches about 45 image px past the wrist), never on it
        var low = Math.max(arm[1], pose.r[0][1]) + 60, pa = F.P(Math.min(arm[0], pose.r[0][0]) - 40, low);
        taps([{ k: 'E', label: 'Eyes <b>E' + g.E + '</b>', x: Math.max(6, pe[0] - 98), y: pe[1] - 22, aria: 'Eyes: E' + g.E + ', ' + R.GCS.E[4 - g.E][1] + '. Tap for the next level.' },
          { k: 'V', label: 'Words <b>V' + g.V + '</b>', x: Math.max(6, pm[0] - 108), y: pm[1] - 4, aria: 'Words: V' + g.V + ', ' + R.GCS.V[5 - g.V][1] + '. Tap for the next level.' },
          { k: 'M', label: 'Arms <b>M' + g.M + '</b>', x: Math.max(6, Math.min(pa[0] - 40, G.W - 120)), y: Math.min(pa[1] + 6, G.H - 56), aria: 'Movement: M' + g.M + ', ' + R.GCS.M[6 - g.M][1] + '. Tap for the next level.' }]);
        svg.setAttribute('aria-label', 'A patient on a stretcher. Eyes ' + R.GCS.E[4 - g.E][1] + ', words ' + R.GCS.V[5 - g.V][1] + ', movement ' + R.GCS.M[6 - g.M][1] + '. GCS ' + t + '.');
      },

      /* 3. APGAR: a newborn drawn here (the course's figures are older babies) */
      apgar: function(){
        bg('warmer');
        var a = St.apgar, wide = G.wide, cx = wide ? G.W * 0.42 : G.W * 0.5, cy = wide ? G.H * 0.5 : G.H * 0.47, k = Math.min(G.H / 470, (wide ? G.W * 0.6 : G.W) / 420) * (wide ? 1 : 0.82);
        gFig.innerHTML = '<rect class="rc2-blanket" x="' + f1(cx - 190 * k) + '" y="' + f1(cy - 210 * k) + '" width="' + f1(380 * k) + '" height="' + f1(430 * k) + '" rx="' + f1(30 * k) + '"/>' +
          '<g class="rc2-nb" data-a="' + a[0] + '" data-g="' + a[2] + '" data-t="' + a[3] + '" transform="translate(' + f1(cx) + ' ' + f1(cy) + ') scale(' + k.toFixed(3) + ')">' + newborn(a) + '</g>';
        var P = function(x, y){ return [cx + x * k, cy + y * k]; }, h = [];
        // the pulse: a stethoscope on the chest and its count
        var hr = a[1] === 0 ? 0 : a[1] === 1 ? 80 : 140, ps = P(30, 10);
        if(a[1]) h.push('<circle class="rc2-steth" cx="' + f1(ps[0]) + '" cy="' + f1(ps[1]) + '" r="' + f1(14 * k) + '"/><path class="rc2-steth-t" d="M' + f1(ps[0] + 14 * k) + ' ' + f1(ps[1]) + 'C' + f1(ps[0] + 90 * k) + ' ' + f1(ps[1] - 20 * k) + ' ' + f1(ps[0] + 120 * k) + ' ' + f1(ps[1] - 120 * k) + ' ' + f1(ps[0] + 160 * k) + ' ' + f1(ps[1] - 150 * k) + '"/>');
        if(a[4] === 2) h.push(bubble(P(70, -170), 'Waaah!', 'is-pt', 'start'));
        else if(a[4] === 1) h.push(bubble(P(70, -170), 'eh… eh…', 'is-pt', 'start'));
        var t = a.reduce(function(x, y2){ return x + y2; }, 0), tx = G.W - 16, ty = wide ? 40 : 30;
        h.push(totalBlock(tx, ty, 'end', wide ? 44 : 34, [[String(t)], ['APGAR out of 10', 'rc2-tot-k'], [t >= 7 ? '7 to 10: reassuring' : t >= 4 ? '4 to 6: moderately abnormal' : '0 to 3: low', 'rc2-tot-b rc2-b-' + (t >= 7 ? 'good' : t >= 4 ? 'warn' : 'bad'), G.fs * 0.95]]));
        gOv.innerHTML = h.join('');
        var names = ['Appearance', 'Pulse', 'Grimace', 'Activity', 'Respirations'], short = ['Color', 'Pulse', 'Grimace', 'Tone', 'Breathing'];
        var spots = wide ? [[-260, -120], [-260, 0], [-260, 120], [190, 60], [190, 170]] : [[-200, 250], [-60, 250], [80, 250], [-200, 310], [-60, 310]];
        taps(spots.map(function(p, i){ var q = P(p[0], p[1]); if(!wide){ q = [G.W * (0.04 + (i % 3) * 0.33), G.H * (i < 3 ? 0.80 : 0.89)]; }
          return { k: 'A' + i, label: short[i] + ' <b>' + a[i] + '</b>' + (i === 1 && hr ? ' <i>HR ' + hr + '</i>' : ''), x: q[0], y: q[1], aria: names[i] + ' ' + a[i] + ': ' + R.APGAR[i][1][a[i]] + '. Tap to change.' }; }));
        svg.setAttribute('aria-label', 'A newborn on a warmer. ' + names.map(function(n, i){ return n + ' ' + a[i] + ', ' + R.APGAR[i][1][a[i]]; }).join('; ') + '. APGAR ' + t + '.');
      },

      /* 4. the pediatric assessment triangle: a toddler seen through a doorway */
      pat: function(){
        bg('room');
        if(!needFig('toddler-front')) return;
        var p = St.pat, wide = G.wide, f = FG.fig('toddler-front');
        var dw = wide ? G.W * 0.46 : G.W * 0.62, dh = wide ? G.H - 30 : G.H * 0.62, dx = wide ? 30 : 12, dy = 14;
        var k = Math.min((dh - 30) / f.h, (dw - 40) / f.w) * 0.96, cx = dx + dw / 2, cy = dy + dh / 2 + 6;
        var F = figAt('toddler-front', cx, cy, f.w / 2, f.h / 2, k, { top: '#E7B84C', bot: '#5A7FA8', hair: ['#6B4A2E', false] });
        var M = F.M, mk = [];
        if(p.B){ // retractions and flaring: lines pulling in between the ribs and at the neck, flared nostrils
          for(var i = 0; i < 4; i++){ var yy = M.notch + M.r * (0.9 + i * 0.5); mk.push('<path class="rc2-retr" d="M' + f1(M.hx - M.r * 1.3) + ' ' + f1(yy) + 'q' + f1(M.r * 0.4) + ' ' + f1(M.r * 0.18) + ' ' + f1(M.r * 0.8) + ' 0M' + f1(M.hx + M.r * 0.5) + ' ' + f1(yy) + 'q' + f1(M.r * 0.4) + ' ' + f1(M.r * 0.18) + ' ' + f1(M.r * 0.8) + ' 0"/>'); }
          mk.push('<path class="rc2-retr" d="M' + f1(M.hx - M.r * 0.3) + ' ' + f1(M.notch - M.r * 0.1) + 'q' + f1(M.r * 0.3) + ' ' + f1(M.r * 0.25) + ' ' + f1(M.r * 0.6) + ' 0"/>');
        }
        var g2 = figAt('toddler-front', cx, cy, f.w / 2, f.h / 2, k, { top: '#E7B84C', bot: '#5A7FA8', hair: ['#6B4A2E', false], over: mk.join('') });
        gFig.innerHTML = '<rect class="rc2-door" x="' + f1(dx) + '" y="' + f1(dy) + '" width="' + f1(dw) + '" height="' + f1(dh) + '" rx="6"/><rect class="rc2-door-in" x="' + f1(dx + 12) + '" y="' + f1(dy + 12) + '" width="' + f1(dw - 24) + '" height="' + f1(dh - 12) + '"/>' + g2.svg;
        var fig = gFig.querySelector('.rc2-pt');
        fig.setAttribute('data-eyes', p.A ? 'half' : 'open'); fig.classList.toggle('is-mottle', !!p.C); fig.classList.toggle('is-pale', !!p.C || !!p.A);
        // the triangle: three sides to tap, the reading in the middle
        var tcx = wide ? G.W * 0.76 : G.W * 0.5, tcy = wide ? G.H * 0.46 : G.H * 0.80, ts = wide ? Math.min(G.W * 0.2, G.H * 0.36) : Math.min(G.W * 0.3, G.H * 0.14);
        var A = [tcx, tcy - ts], B = [tcx - ts * 1.1, tcy + ts * 0.7], C = [tcx + ts * 1.1, tcy + ts * 0.7];
        var key = (p.A ? 'A' : '') + (p.B ? 'B' : '') + (p.C ? 'C' : ''), read = R.PAT[key];
        var h = ['<path class="rc2-tri-f" d="M' + A + 'L' + B + 'L' + C + 'Z"/>',
          '<line class="rc2-side' + (p.A ? ' is-bad' : '') + '" x1="' + B[0] + '" y1="' + B[1] + '" x2="' + A[0] + '" y2="' + A[1] + '"/>',
          '<line class="rc2-side' + (p.B ? ' is-bad' : '') + '" x1="' + A[0] + '" y1="' + A[1] + '" x2="' + C[0] + '" y2="' + C[1] + '"/>',
          '<line class="rc2-side' + (p.C ? ' is-bad' : '') + '" x1="' + B[0] + '" y1="' + B[1] + '" x2="' + C[0] + '" y2="' + C[1] + '"/>'];
        h.push(pillSvg('rc2-read rc2-b-' + (key.length >= 2 && key !== 'BC' ? 'bad' : key ? 'warn' : 'good'), tcx, tcy + ts * 0.22, read, 'middle', G.fs * (wide ? 1 : 0.95)));
        gOv.innerHTML = h.join('');
        var mid = function(a2, b2){ return [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2]; };
        var mA = mid(B, A), mB = mid(A, C), mC = mid(B, C);
        taps([{ k: 'A', label: 'Appearance', x: mA[0] - (wide ? 118 : 104), y: mA[1] - 22, pressed: !!p.A, cls: 'is-side', aria: 'Appearance: ' + (p.A ? 'abnormal' : 'normal') + '. Tap to change.' },
          { k: 'B', label: 'Breathing', x: mB[0] + 8, y: mB[1] - 22, pressed: !!p.B, cls: 'is-side', aria: 'Work of breathing: ' + (p.B ? 'abnormal' : 'normal') + '. Tap to change.' },
          { k: 'C', label: 'Skin', x: mC[0] - 34, y: mC[1] + 6, pressed: !!p.C, cls: 'is-side', aria: 'Circulation to skin: ' + (p.C ? 'abnormal' : 'normal') + '. Tap to change.' }]);
        svg.setAttribute('aria-label', 'A toddler seen through a doorway. ' + (p.A ? 'Limp, not looking at you. ' : 'Alert, watching you. ') + (p.B ? 'Retractions and flaring. ' : 'Breathing easily. ') + (p.C ? 'Pale, mottled skin. ' : 'Pink skin. ') + 'The triangle suggests: ' + read + '.');
      },

      /* 5. burns: the Rule of Nines on the front and back */
      burns: function(){
        bg('room');
        var fname = St.child ? 'child' : 'adult';
        if(!window.NremtBurns){ if(o.need && !St.burnsAsked){ St.burnsAsked = 1; o.need('burns.js', function(){ if(St.tab === 'burns') draw(); setCause(); }); } return; }
        if(!window.LevlBodyFigs || !window.LevlBodyFigs.figs[fname + '-front']){ needFig('adult-front'); return; }
        var B = window.NremtBurns && window.NremtBurns.pure, wide = G.wide, ff = window.LevlBodyFigs.figs[fname + '-front'], fb = window.LevlBodyFigs.figs[fname + '-back'];
        var gap = wide ? 160 : 18, availW = G.W - gap - 24, topY = wide ? 20 : 56, availH = G.H - topY - (wide ? 20 : 96);
        var k = Math.min(availH / ff.h, availW / (ff.w * 2)), w = ff.w * k, x0 = (G.W - (w * 2 + gap)) / 2;
        var PATH = { 'head-f': 'head', chest: 'upper', abdomen: 'lower', genitals: 'genitals', 'rarm-f': 'armL', 'larm-f': 'armR', 'rleg-f': 'legL', 'lleg-f': 'legR', 'head-b': 'head', upback: 'upper', lowback: 'lower', 'larm-b': 'armL', 'rarm-b': 'armR', 'lleg-b': 'legL', 'rleg-b': 'legR' };
        var h = [], tp = [];
        [['front', ff, x0], ['back', fb, x0 + w + gap]].forEach(function(v){
          var f = v[1], id = 'rc2b-' + v[0];
          h.push('<g transform="translate(' + f1(v[2]) + ' ' + f1(topY) + ') scale(' + k.toFixed(4) + ')"><defs><clipPath id="' + id + '"><path d="' + f.outline + '"/></clipPath></defs>' +
            '<image href="' + window.LevlBodyFigs.url(f) + '" width="' + f.w + '" height="' + f.h + '" preserveAspectRatio="none"/><g clip-path="url(#' + id + ')">');
          B.REGIONS.filter(function(r){ return r.view === v[0]; }).forEach(function(r){
            var on = St.burns[r.id] ? 1 : 0;
            h.push('<path class="rc2-burn' + (on ? ' is-on' : '') + '" data-r="' + r.id + '" d="' + f.regions[PATH[r.id]] + '"/>');
          });
          h.push('</g><path class="rc2-outline" d="' + f.outline + '"/></g>');
          B.REGIONS.filter(function(r){ return r.view === v[0]; }).forEach(function(r){
            var an = f.anchors[PATH[r.id]], px = v[2] + an[0] * k, py = topY + an[1] * k + (St.child && /^leg/.test(PATH[r.id]) ? 40 * k : 0);
            if(r.id === 'genitals') px += 34 * k;
            tp.push({ r: r, x: px, y: py });
          });
          h.push('<text class="rc2-view" x="' + f1(v[2] + w / 2) + '" y="' + f1(topY + f.h * k + (wide ? -4 : 16)) + '" text-anchor="middle" font-size="' + f1(G.fs) + '">' + (v[0] === 'front' ? 'Front' : 'Back') + '</text>');
        });
        gFig.innerHTML = h.join('');
        // the total, between the figures on a wide picture, at the top on a narrow one, with its sum
        var ids = B.REGIONS.filter(function(r){ return St.burns[r.id]; }), tot = ids.reduce(function(s2, r){ return s2 + (St.child ? r.child : r.adult); }, 0);
        tot = Math.round(tot * 100) / 100;
        var sum = ids.slice(0, 5).map(function(r){ return St.child ? r.child : r.adult; }).join(' + ') + (ids.length > 5 ? ' + (' + (ids.length - 5) + ' more)' : '');
        var tx = wide ? G.W / 2 : G.W / 2, ty = wide ? G.H * 0.42 : 26;
        if(wide) gOv.innerHTML = totalBlock(tx, ty, 'middle', 40, [[tot + '%'], ['burned', 'rc2-tot-k', G.fs * 0.9], [ids.length ? sum + (ids.length > 1 ? ' = ' + tot : '') : '', 'rc2-tot-k', G.fs * 0.9], [tot > 10 ? 'Over 10%' : '', 'rc2-tot-b rc2-b-bad', G.fs * 0.9]]);
        else gOv.innerHTML = totalBlock(tx, ty - 8, 'middle', 26, [[tot + '%']]) + (ids.length ? totalBlock(tx, G.H - 92, 'middle', 1, [[''], [sum + (ids.length > 1 ? ' = ' + tot : ''), 'rc2-tot-k', G.fs * 0.9], [tot > 10 ? 'Over 10%' : '', 'rc2-tot-b rc2-b-bad', G.fs * 0.9]]) : '');
        St.regionTaps = tp;
        taps(tp.map(function(t){ var v = St.child ? t.r.child : t.r.adult; return { k: 'R' + t.r.id, label: String(v), x: t.x - 20, y: t.y - 16, pressed: !!St.burns[t.r.id], cls: 'is-reg' + (t.r.id === 'genitals' ? ' is-sm' : ''), aria: t.r.name + ', ' + v + ' percent' + (St.burns[t.r.id] ? ', burned' : '') + '. Tap to ' + (St.burns[t.r.id] ? 'clear.' : 'burn.') }; })
          .concat([{ k: 'age', label: St.child ? 'Child chart' : 'Adult chart', x: 10, y: wide ? 14 : 10, cls: 'is-switch', aria: (St.child ? 'Child chart. Tap for the adult chart.' : 'Adult chart. Tap for the child chart.') }]));
        svg.setAttribute('aria-label', (St.child ? 'Child' : 'Adult') + ' figures, front and back, with the Rule of Nines regions. Burned: ' + tot + ' percent.');
      },

      /* 6. START triage: a casualty on the road and the tag */
      start: function(){
        bg('road');
        if(!needFig('adult-front')) return;
        var s = St.start, wide = G.wide, f = FG.fig('adult-front');
        var areaW = wide ? G.W * 0.5 : G.W * 0.56, areaH = wide ? G.H - 20 : G.H - 20;
        var k = Math.min(areaH / 1180, areaW / 500), cx = areaW / 2 + 6, cy = G.H / 2;
        var tag = startTag(s), col = { green: '#2E9E5B', yellow: '#E8B92A', red: '#D23A2E', black: '#222' }[tag.key];
        var F = figAt('adult-front', cx, cy, 240, 600, k, { top: '#8C5A4A', bot: '#3E4F66', hair: ['#3B2A20', false],
          over: '<g class="rc2-tag" transform="translate(150 640) rotate(-12)"><rect class="rc2-tag-b" x="-34" y="-22" width="68" height="46" rx="6" style="fill:' + col + '"/><circle cx="-22" cy="-10" r="5" class="rc2-tag-h"/><path class="rc2-tag-s" d="M-22 -10C-40 -30 -60 -10 -70 -24"/></g>' +
            (s.breath === 0 && !s.walk ? '<ellipse class="rc2-rise" cx="240" cy="310" rx="70" ry="44" style="--breath:' + (s.rr ? 1.6 : 3) + 's"/>' : '') });
        gFig.innerHTML = F.svg;
        var fig = gFig.querySelector('.rc2-pt'); fig.setAttribute('data-eyes', s.walk ? 'open' : s.breath === 2 ? 'closed' : s.cmd ? 'open' : 'half');
        fig.classList.toggle('is-pale', !s.pulse && !s.walk);
        // the steps of START beside him, the one that decided lit
        var rx = areaW + (wide ? 30 : 8), steps = startSteps(s, tag), h = [], y0 = 22, dy = wide ? Math.min(62, (G.H - 140) / 5) : Math.min(54, (G.H - 120) / 5), bw = G.W - rx - 12;
        h.push(pillSvg('rc2-tagword rc2-t-' + tag.key, rx, y0, tag.word, 'start', G.fs * 1.1));
        St.stepY = [];
        steps.forEach(function(st, i){ St.stepY.push(y0 + 46 + i * dy); });
        gOv.innerHTML = h.join('');
        taps(steps.map(function(st, i){ return { k: 'S' + st.k, label: st.label, x: rx, y: St.stepY[i] - 4, cls: 'is-step' + (st.off ? ' is-off' : '') + (st.decides ? ' is-decides' : ''), aria: st.aria }; }));
        ctl.querySelectorAll('.is-step').forEach(function(b){ b.style.maxWidth = f1(bw) + 'px'; });
        svg.setAttribute('aria-label', 'A casualty lying on the road with a triage tag. ' + tag.word + '.');
      },

      /* 7. the Cincinnati stroke scale */
      stroke: function(){
        bg('room');
        if(!needFig('female-front')) return;
        var s = St.stroke, wide = G.wide, k = Math.min((G.H - 20) / 640, (wide ? G.W * 0.55 : G.W) / 520), cx = wide ? G.W * 0.3 : G.W / 2, cy = 10 + 300 * k;
        var held = { r: [[150, 300], [178, 312], [186, 318]], l: [[330, 300], [302, s.arm ? 390 : 312], [294, s.arm ? 404 : 318]] };
        var F = figAt('female-front', cx, cy, 240, 300, k, { top: '#4F7FB5', bot: '#3E4F66', hair: ['#9A948E', true], noArms: true, arms: arms(held, '#4F7FB5', true) });
        Fg = F;
        var M = F.M, LIP = s.face ? ['M227 118Q234 115 240 118Q247 121 253 130Q246 128 240 125Q233 121 227 118Z', 'M227 118Q234 121 240 125Q246 128 253 130Q246 135 239 131Q231 127 227 118Z'] : ['M225 116Q233 116 238 117Q240 118 242 117Q247 116 255 116Q248 121 240 121Q232 121 225 116Z', 'M225 116Q232 121 240 121Q248 121 255 116Q250 128 240 128.5Q230 128 225 116Z'];
        // the mouth over a patch of skin, so the picture's own resting lips never show behind a droop
        var droop = '<ellipse cx="240" cy="122" rx="19" ry="11" fill="#F1C4A4"/><path class="' + (s.face ? 'rc2-droop' : 'rc2-smile') + '" d="' + LIP[0] + '" style="fill:#C06B5E;stroke:#8E4238;stroke-width:.8"/><path d="' + LIP[1] + '" fill="#D58576" stroke="#8E4238" stroke-width=".8"/>' + (s.face ? '<path d="M255 104Q258 114 256 126" fill="none" stroke="#B9785C" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>' : '<path d="M221 110Q218 116 221 121M259 110Q262 116 259 121" fill="none" stroke="#B9785C" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>');
        var F2 = figAt('female-front', cx, cy, 240, 300, k, { top: '#4F7FB5', bot: '#3E4F66', hair: ['#9A948E', true], noArms: true, arms: arms(held, '#4F7FB5', true), over: '<g class="rc2-mouth">' + droop + '</g>' });
        gFig.innerHTML = F2.svg;
        var fig = gFig.querySelector('.rc2-pt'); fig.setAttribute('data-eyes', 'closed'); fig.classList.add('is-nomouth');
        var h = [];
        h.push(bubble(F.P(M.hx + 60, M.mouthY - 30), s.speech ? 'Yuh cahn tee… ol… dah…' : 'You can’t teach an old dog new tricks.', 'is-pt', 'start'));
        var n = s.face + s.arm + s.speech, tx = G.W - 16, ty = wide ? 40 : G.H * 0.72;
        h.push(totalBlock(tx, ty, 'end', wide ? 40 : 30, [[n + ' of 3'], ['abnormal', 'rc2-tot-k'], [n === 1 ? 'One abnormal: about 70%' : n ? 'More than one: higher still' : 'All three normal', 'rc2-tot-b rc2-b-' + (n ? 'bad' : 'good'), G.fs * 0.95]]));
        gOv.innerHTML = h.join('');
        var pf = F.P(M.hx - M.r * 1.8, M.mouthY), pa = F.P(118, 330);
        taps([{ k: 'face', label: 'Smile', x: Math.max(6, pf[0] - 80), y: pf[1] - 22, pressed: !!s.face, aria: 'Smile: ' + (s.face ? 'one side droops' : 'both sides move') + '. Tap to change.' },
          { k: 'arm', label: 'Arms', x: Math.max(6, pa[0] - 80), y: pa[1] - 6, pressed: !!s.arm, aria: 'Arm drift: ' + (s.arm ? 'her left arm drifts down' : 'both arms stay level') + '. Tap to change.' },
          { k: 'speech', label: 'Speech', x: Math.min(G.W - 110, F.P(M.hx + 60, M.mouthY + 60)[0]), y: F.P(M.hx + 60, M.mouthY + 40)[1], pressed: !!s.speech, aria: 'Speech: ' + (s.speech ? 'slurred' : 'clear') + '. Tap to change.' }]);
        svg.setAttribute('aria-label', 'A woman, eyes closed, arms held out. ' + (s.face ? 'Her smile droops on one side. ' : 'Her smile is even. ') + (s.arm ? 'Her left arm drifts down. ' : 'Both arms stay level. ') + (s.speech ? 'Her speech is slurred.' : 'Her speech is clear.'));
      },

      /* 8. oxygen devices: the device on the face and the flowmeter */
      o2: function(){
        bg('room');
        if(!needFig('adult-front')) return;
        var o2 = St.o2, wide = G.wide, k = Math.min((G.H - (wide ? 70 : 150)) / 520, (wide ? G.W * 0.46 : G.W * 0.62) / 480), cx = wide ? G.W * 0.26 : G.W * 0.36, cy = (wide ? 56 : 132) + 250 * k;
        var F0 = figAt('adult-front', cx, cy, 240, 250, k, {}), M = F0.M, s = M.r / 44.3, d = [];
        var bagFull = o2.dev === 'nrb' ? Math.max(0.15, Math.min(1, o2.flow / 10)) : 1;
        if(o2.dev === 'nc') d.push('<path class="rc2-tube" d="M' + f1(M.hx - M.r * 1.2) + ' ' + f1(M.chin + M.r * 0.7) + 'Q' + f1(M.hx - M.r * 0.9) + ' ' + f1(M.noseY + 8 * s) + ' ' + f1(M.hx - 5 * s) + ' ' + f1(M.noseY + 6 * s) + 'M' + f1(M.hx + M.r * 1.2) + ' ' + f1(M.chin + M.r * 0.7) + 'Q' + f1(M.hx + M.r * 0.9) + ' ' + f1(M.noseY + 8 * s) + ' ' + f1(M.hx + 5 * s) + ' ' + f1(M.noseY + 6 * s) + '"/><path class="rc2-prong" d="M' + f1(M.hx - 6 * s) + ' ' + f1(M.noseY + 7 * s) + 'h' + f1(12 * s) + '"/>');
        if(o2.dev === 'sm' || o2.dev === 'nrb') d.push('<ellipse class="rc2-mask" cx="' + f1(M.hx) + '" cy="' + f1(M.mouthY - 4 * s) + '" rx="' + f1(30 * s) + '" ry="' + f1(38 * s) + '"/>' + (o2.dev === 'sm' ? '<circle class="rc2-port" cx="' + f1(M.hx - 14 * s) + '" cy="' + f1(M.mouthY) + '" r="' + f1(4 * s) + '"/><circle class="rc2-port" cx="' + f1(M.hx + 14 * s) + '" cy="' + f1(M.mouthY) + '" r="' + f1(4 * s) + '"/>' : ''));
        if(o2.dev === 'nrb') d.push('<ellipse class="rc2-bag' + (o2.flow < 10 ? ' is-flat' : '') + '" cx="' + f1(M.hx) + '" cy="' + f1(M.chin + M.r * 1.5) + '" rx="' + f1(M.r * 0.8 * (0.55 + 0.45 * bagFull)) + '" ry="' + f1(M.r * 1.0 * bagFull) + '"/>');
        if(o2.dev === 'bvm') d.push(PD.bvm('ef-', M.hx, M.mouthY + 2 * s, s) + PD.glove('ef-', M.hx, M.mouthY - 30 * s, 180, '', 1.3 * s));
        var F = figAt('adult-front', cx, cy, 240, 250, k, { top: '#5F7F6E', bot: '#3E4F66', hair: ['#6A6A6A', false], over: d.join('') });
        gFig.innerHTML = F.svg;
        var fig = gFig.querySelector('.rc2-pt'); fig.setAttribute('data-eyes', o2.dev === 'bvm' ? 'closed' : 'open');
        // the cylinder and its flowmeter on the right; the flow knob along the bottom
        var rx = wide ? G.W * 0.7 : G.W * 0.8, cyl = '<g class="rc2-cyl" transform="translate(' + f1(rx) + ' ' + f1(wide ? G.H * 0.5 : G.H * 0.46) + ') scale(' + (wide ? 1.3 : 0.85) + ')"><rect class="rc2-cyl-b" x="-26" y="-40" width="52" height="150" rx="24"/><rect class="rc2-cyl-r" x="-16" y="-70" width="32" height="34" rx="6"/><rect class="rc2-fm" x="-12" y="-120" width="24" height="56" rx="10"/><circle class="rc2-fm-ball" cx="0" cy="' + f1(-70 - o2.flow / 15 * 44) + '" r="7"/></g>';
        var dev = R.O2[o2.dev], pct = R.o2pct(o2.dev, o2.flow), inR = o2.flow >= dev.lo && o2.flow <= dev.hi, warn = warnOf(o2);
        var h = [cyl, pillSvg('is-dev', wide ? G.W * 0.56 : 10, wide ? 86 : 78, dev.name + ', ' + dev.lo + (dev.hi !== dev.lo ? ' to ' + dev.hi : '') + ' L/min', 'start'),
          pillSvg('rc2-o2 rc2-b-' + (inR ? 'good' : 'warn'), wide ? G.W * 0.56 : 10, wide ? 122 : 110, (o2.flow === 0 ? 'Flow off' : (pct.charAt(0).toUpperCase() + pct.slice(1))) + (warn ? ': ' + warn : ''), 'start')];
        gOv.innerHTML = h.join('');
        flowKnob.place(wide ? [G.W * 0.52, G.H - 52, G.W - 30, G.H - 52] : [24, G.H - 44, G.W - 24, G.H - 44]);
        taps(['nc', 'sm', 'nrb', 'bvm'].map(function(dv, i){ return { k: 'D' + dv, label: { nc: 'Cannula', sm: 'Mask', nrb: 'Non-rebreather', bvm: 'BVM' }[dv], x: wide ? 12 + i * 0 : 0, y: 0, pressed: o2.dev === dv, cls: 'is-dev', aria: R.O2[dv].name }; }));
        // the device chips sit in a row at the top left
        var xx = 10; ctl.querySelectorAll('.is-dev').forEach(function(b){ b.style.left = xx + 'px'; b.style.top = '10px'; xx += b.offsetWidth + 6; });
        svg.setAttribute('aria-label', 'A patient with a ' + dev.name.toLowerCase() + ' at ' + o2.flow + ' litres a minute: ' + pct + (warn ? ', ' + warn : '') + '.');
      }
    };
    var Fg = null;

    /* the total on the picture: the big number, then up to three lines under it, spaced so no two touch */
    function totalBlock(tx, ty, anchor, nfs, lines){
      var h = '<g class="rc2-total">', y = ty + nfs * 0.78, prev = nfs;
      lines.forEach(function(L, i){
        if(i === 0){ h += '<text class="rc2-tot-n" x="' + f1(tx) + '" y="' + f1(y) + '" text-anchor="' + anchor + '" font-size="' + f1(nfs) + '">' + esc(L[0]) + '</text>'; return; }
        if(!L[0]) return;
        var fs = L[2] || G.fs; y += prev * 0.36 + 6 + fs * 0.95; prev = fs;
        h += '<text class="' + L[1] + '" x="' + f1(tx) + '" y="' + f1(y) + '" text-anchor="' + anchor + '" font-size="' + f1(fs) + '">' + esc(L[0]) + '</text>';
      });
      return h + '</g>';
    }
    /* ---- drawn pieces ---- */
    function bubble(pt, text, cls, anchor){
      var fs = G.fs * 0.95, w = measure(text, fs) + 20, x = anchor === 'end' ? pt[0] - w : pt[0], y = pt[1];
      x = Math.max(6, Math.min(G.W - w - 6, x)); y = Math.max(fs * 1.2 + 6, Math.min(G.H - fs * 1.2 - 6, y));
      return '<g class="rc2-bub ' + cls + '"><rect x="' + f1(x) + '" y="' + f1(y - fs * 1.1) + '" width="' + f1(w) + '" height="' + f1(fs * 2.2) + '" rx="' + f1(fs) + '"/><text x="' + f1(x + 10) + '" y="' + f1(y + fs * 0.35) + '" font-size="' + f1(fs) + '">' + esc(text) + '</text></g>';
    }
    /* an arm drawn as a limb, not a stick: a tapered upper arm and forearm (outline, skin, a lit edge), a rounded elbow,
       the sleeve over the shoulder, and a hand with a thumb turned along the forearm (image px of the adult figure) */
    function seg(a, b, w0, w1){
      // a quad and a disc at each end, all wound the same way, so pieces in one path never cut holes in each other
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      var P = [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]];
      var ar = 0; P.forEach(function(p, i){ var q = P[(i + 1) % 4]; ar += p[0] * q[1] - q[0] * p[1]; });
      var sf = ar > 0 ? 1 : 0;
      function disc(c, r){ return 'M' + f1(c[0] - r) + ' ' + f1(c[1]) + 'A' + f1(r) + ' ' + f1(r) + ' 0 1 ' + sf + ' ' + f1(c[0] + r) + ' ' + f1(c[1]) + 'A' + f1(r) + ' ' + f1(r) + ' 0 1 ' + sf + ' ' + f1(c[0] - r) + ' ' + f1(c[1]) + 'Z'; }
      return 'M' + P.map(function(p){ return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z' + disc(a, w0) + disc(b, w1);
    }
    function hand(e, w, palms){
      var dx = w[0] - e[0], dy = w[1] - e[1], ang = Math.atan2(dy, dx) * 180 / Math.PI - 90, sc = palms ? 1.1 : 1;
      return '<g class="rc2-hand-g" data-x="' + f1(w[0]) + '" data-y="' + f1(w[1]) + '" transform="translate(' + f1(w[0]) + ' ' + f1(w[1]) + ') rotate(' + f1(ang) + ') scale(' + sc + ')">' +
        '<path class="rc2-hand" d="M-15 -6C-17 8 -15 26 -9 34C-4 40 6 40 11 34C16 26 17 8 15 -6Z"/>' +
        '<path class="rc2-hand" d="M13 0C22 4 26 12 24 18C22 22 17 20 14 14Z"/>' +
        '<path class="rc2-knuck" d="M-8 30v6M-2 32v7M4 32v7M9 30v6"/></g>';
    }
    function arms(p, shirt, palms){
      var h = [];
      ['r', 'l'].forEach(function(side){
        var s0 = SH[side], q = p[side];
        h.push('<path class="rc2-arm-o" d="' + seg(s0, q[0], 25, 21) + seg(q[0], q[1], 21, 16) + '"/>');
        h.push('<path class="rc2-arm" d="' + seg(s0, q[0], 23, 19) + '"/><path class="rc2-arm rc2-fore" data-ex="' + f1(q[1][0]) + '" data-ey="' + f1(q[1][1]) + '" d="' + seg(q[0], q[1], 19, 14) + '"/>');
        h.push('<path class="rc2-arm-hi" d="M' + f1(lerp(s0[0], q[0][0], 0.45)) + ' ' + f1(lerp(s0[1], q[0][1], 0.45)) + 'L' + f1(lerp(q[0][0], q[1][0], 0.85)) + ' ' + f1(lerp(q[0][1], q[1][1], 0.85)) + '"/>');
        h.push('<path class="rc2-sleeve-p" d="' + seg(s0, [lerp(s0[0], q[0][0], 0.45), lerp(s0[1], q[0][1], 0.45)], 27, 25) + '" style="fill:' + shirt + '"/>');
        h.push(hand(q[0], q[1], palms));
      });
      return '<g class="rc2-arms">' + h.join('') + '</g>';
    }
    /* the newborn, drawn for this card (head to toe about 470 local units; a newborn's head is a quarter of its length):
       a big round head with a soft crown, ears, a button nose and closed puffy eyes; a round belly with the clamped cord;
       arms and legs as tapered limbs that bend in with tone (flexed: arms up by the face, legs drawn up like a frog),
       fists and feet; the skin, and the hands and feet apart from it, take the appearance score's colour */
    function nbLimb(pts, w0, w1){ var d = ''; for(var i = 0; i < pts.length - 1; i++) d += seg(pts[i], pts[i + 1], i ? w1 + (w0 - w1) * 0.4 : w0, w1); return '<path class="rc2-nb-lo" d="' + d + '"/><path class="rc2-nb-l" d="' + d + '"/>'; }
    function newborn(a){
      var skin = a[0] === 2 ? 'is-pink' : a[0] === 1 ? 'is-acro' : 'is-blue';
      var f = a[3] === 2 ? 1 : a[3] === 1 ? 0.5 : 0, L = function(p, q){ return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; };
      // limp -> flexed: [shoulder or hip, elbow or knee, hand or foot]
      var armR = [[-50, -8], L([-104, 52], [-92, -40]), L([-120, 128], [-58, -96])], armL = [[50, -8], L([104, 52], [92, -40]), L([120, 128], [58, -96])];
      var legR = [[-30, 112], L([-44, 198], [-104, 138]), L([-48, 272], [-72, 218])], legL = [[30, 112], L([44, 198], [104, 138]), L([48, 272], [72, 218])];
      function ext(p, cls, r){ return '<ellipse class="rc2-nb-e ' + cls + '" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" rx="' + r + '" ry="' + (r * 1.15) + '"/>'; }
      return '<g transform="translate(0 -18) scale(.84)">' + '<defs><radialGradient id="rc2-nbg" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></radialGradient></defs>' +
        '<g class="rc2-nb-s ' + skin + '">' +
        nbLimb(legR, 26, 20) + nbLimb(legL, 26, 20) + ext(legR[2], 'is-x', 18) + ext(legL[2], 'is-x', 18) +
        '<path class="rc2-nb-b" d="M-58 -12C-74 30 -66 96 -40 124C-16 146 16 146 40 124C66 96 74 30 58 -12C44 -32 -44 -32 -58 -12Z"/>' +
        '<path d="M-58 -12C-74 30 -66 96 -40 124C-16 146 16 146 40 124C66 96 74 30 58 -12C44 -32 -44 -32 -58 -12Z" fill="url(#rc2-nbg)"/>' +
        nbLimb(armR, 19, 15) + nbLimb(armL, 19, 15) + ext(armR[2], 'is-x', 14) + ext(armL[2], 'is-x', 14) +
        '<path class="rc2-nb-cord" d="M2 62q12 14 2 26q-8 10 4 20"/><rect class="rc2-nb-clamp" x="-6" y="104" width="24" height="9" rx="3"/>' +
        '<ellipse class="rc2-nb-ear" cx="-66" cy="-96" rx="11" ry="17"/><ellipse class="rc2-nb-ear" cx="66" cy="-96" rx="11" ry="17"/>' +
        '<circle class="rc2-nb-h" cx="0" cy="-100" r="68"/><circle cx="0" cy="-100" r="68" fill="url(#rc2-nbg)"/>' +
        '<path class="rc2-nb-hair" d="M-40 -150C-20 -168 20 -168 40 -150C24 -156 -24 -156 -40 -150Z"/>' +
        '<g class="rc2-nb-f"><path class="rc2-nb-lid" d="M-34 -106q12 9 24 0M10 -106q12 9 24 0"/><path class="rc2-nb-eye" d="M-34 -106q12 5 24 0M10 -106q12 5 24 0"/>' +
        '<path class="rc2-nb-nose" d="M-6 -86q6 6 12 0"/><ellipse class="rc2-nb-cheek" cx="-34" cy="-80" rx="12" ry="7"/><ellipse class="rc2-nb-cheek" cx="34" cy="-80" rx="12" ry="7"/>' +
        '<path class="rc2-nb-m rc2-m0" d="M-9 -66q9 3 18 0"/><path class="rc2-nb-m rc2-m1" d="M-13 -64q13 -9 26 0M-34 -122l14 6M34 -122l-14 6"/><path class="rc2-nb-m rc2-m2" d="M-15 -72q15 28 30 0z"/></g></g></g>';
    }
    function startTag(s){
      if(s.walk) return { key: 'green', word: 'Green: minor', why: 'walks' };
      if(s.breath === 2) return { key: 'black', word: 'Black: expectant', why: 'no breathing, airway open' };
      if(s.breath === 1) return { key: 'red', word: 'Red: immediate', why: 'breathes only once the airway is opened' };
      if(s.rr) return { key: 'red', word: 'Red: immediate', why: 'breathing over 30' };
      if(!s.pulse) return { key: 'red', word: 'Red: immediate', why: 'no radial pulse' };
      if(!s.cmd) return { key: 'red', word: 'Red: immediate', why: 'cannot follow commands' };
      return { key: 'yellow', word: 'Yellow: delayed', why: 'cannot walk, everything else passes' };
    }
    function startSteps(s, tag){
      var done = false, out = [];
      function add(k, label, aria, decides){ out.push({ k: k, label: label, aria: aria, off: done, decides: decides && !done }); if(decides) done = true; }
      add('walk', 'Walks: <b>' + (s.walk ? 'Yes' : 'No') + '</b>', 'Walks: ' + (s.walk ? 'yes' : 'no') + '. Tap to change.', !!s.walk);
      add('breath', 'Breathing: <b>' + ['Yes', 'Only once airway opened', 'None, airway open'][s.breath] + '</b>', 'Breathing: ' + ['yes', 'only once the airway is opened', 'none with the airway open'][s.breath] + '. Tap to change.', s.breath > 0);
      add('rr', 'Rate: <b>' + (s.rr ? 'Over 30' : '30 or less') + '</b>', 'Breathing rate: ' + (s.rr ? 'over 30' : '30 or less') + '. Tap to change.', !!s.rr);
      add('pulse', 'Radial pulse: <b>' + (s.pulse ? 'Yes' : 'No') + '</b>', 'Radial pulse: ' + (s.pulse ? 'present' : 'absent') + '. Tap to change.', !s.pulse);
      add('cmd', 'Commands: <b>' + (s.cmd ? 'Follows' : 'Does not') + '</b>', 'Follows commands: ' + (s.cmd ? 'yes' : 'no') + '. Tap to change.', !s.cmd);
      return out;
    }
    function warnOf(o2){
      if(o2.flow === 0) return '';
      if(o2.dev === 'nc' && o2.flow > 6) return 'dries the nose';
      if(o2.dev === 'nrb' && o2.flow < 10) return 'bag goes flat';
      if(o2.dev === 'sm' && o2.flow < 6) return 'below its range';
      if(o2.dev === 'bvm' && o2.flow < 15) return 'set it to 15';
      return '';
    }

    /* ---- the cause line per tab ---- */
    function setCause(){
      var t = St.tab, P = [], pre = '';
      if(t === 'vitals'){ var a = AGES[St.age], row = R.VITALS[R.rowOf(a.m)]; var narrow = G && !G.wide; P = [{ t: a.t, role: 'age' }].concat(narrow ? [] : [{ t: St.age < 6 ? 'smaller body, faster rates' : St.age < AGES.length - 1 ? 'rates slow as the child grows' : 'adult rates', role: 'why' }]).concat([{ t: 'HR ' + row[2] + ' to ' + row[3] + ', RR ' + row[4] + ' to ' + row[5], role: 'val' }]); }
      if(t === 'gcs'){ var g = St.gcs, tt = g.E + g.V + g.M; P = [{ t: 'E' + g.E + ' + V' + g.V + ' + M' + g.M, role: 'val' }, { t: String(tt), role: 'tot' }, { t: R.gcsBand(tt), role: tt <= 8 ? 'bad' : tt < 15 ? 'warn' : 'good' }]; }
      if(t === 'apgar'){ var a2 = St.apgar, s2 = a2.reduce(function(x, y2){ return x + y2; }, 0); P = [{ t: a2.join(' + '), role: 'val' }, { t: s2 + ' of 10', role: 'tot' }, { t: a2[1] < 2 || a2[4] < 2 ? 'breathing or HR low: help it now' : s2 >= 7 ? 'reassuring' : 'needs help', role: s2 >= 7 && a2[1] === 2 && a2[4] === 2 ? 'good' : 'bad' }]; }
      if(t === 'pat'){ var p = St.pat, key = (p.A ? 'A' : '') + (p.B ? 'B' : '') + (p.C ? 'C' : ''); P = [{ t: key ? key.split('').map(function(x){ return { A: 'Appearance', B: 'Breathing', C: 'Skin' }[x]; }).join(' + ') : 'All three normal', role: 'val' }, { t: R.PAT[key], role: key.length >= 2 && key !== 'BC' ? 'bad' : key ? 'warn' : 'good' }]; }
      if(t === 'burns'){ var B = window.NremtBurns && window.NremtBurns.pure, last = St.lastRegion && B ? B.REGIONS.filter(function(r){ return r.id === St.lastRegion; })[0] : null;
        var tot = B ? B.REGIONS.filter(function(r){ return St.burns[r.id]; }).reduce(function(s3, r){ return s3 + (St.child ? r.child : r.adult); }, 0) : 0; tot = Math.round(tot * 100) / 100;
        P = last ? [{ t: last.name + ' ' + (St.child ? last.child : last.adult) + '%', role: 'val' }, { t: 'Total ' + tot + '%', role: 'tot' }].concat(tot > 10 ? [{ t: 'over 10%: burn center if partial thickness', role: 'bad' }] : [])
          : [{ t: St.child ? 'Child chart' : 'Adult chart', role: 'val' }, { t: St.child ? 'head 18%, each leg 13.5%' : 'head 9%, each leg 18%', role: 'why' }, { t: 'Total ' + tot + '%', role: 'tot' }]; }
      if(t === 'start'){ var tg = startTag(St.start); P = [{ t: tg.why.charAt(0).toUpperCase() + tg.why.slice(1), role: 'val' }, { t: tg.word, role: 'tag-' + tg.key }]; }
      if(t === 'stroke'){ var s4 = St.stroke, n = s4.face + s4.arm + s4.speech; var nw = G && !G.wide, names = nw ? ['Droop', 'Drift', 'Speech'] : ['Facial droop', 'Arm drift', 'Slurred speech']; P = [{ t: n ? names.filter(function(x, i){ return [s4.face, s4.arm, s4.speech][i]; }).join(' + ') : 'Smile, arms, speech normal', role: 'val' }, { t: n === 1 ? 'about 70% chance of stroke' : n ? 'over 70% chance of stroke' : 'scale normal', role: n ? 'bad' : 'good' }].concat(nw ? [] : [{ t: n ? 'Note last known well' : 'Keep assessing', role: 'why' }]); }
      if(t === 'o2'){ var o2 = St.o2, d = R.O2[o2.dev], w = warnOf(o2); P = [{ t: d.name + ' ' + o2.flow + ' L/min', role: 'val' }, { t: o2.flow === 0 ? 'no flow' : R.o2pct(o2.dev, o2.flow), role: 'why' }, { t: w || (o2.flow === 0 ? 'turn it on' : 'in its range'), role: w || o2.flow === 0 ? 'warn' : 'good' }]; }
      cause.set(P, pre);
    }

    /* ---- actions ---- */
    function act(k){
      var t = St.tab;
      if(t === 'gcs'){ var g = St.gcs, top = { E: 4, V: 5, M: 6 }[k]; var prevPose = POSE[M_POSE[g.M]]; g[k] = g[k] <= 1 ? top : g[k] - 1; if(k === 'M') animArms(prevPose, POSE[M_POSE[g.M]]); else redraw(); }
      if(t === 'apgar'){ var i = +k.slice(1); St.apgar[i] = (St.apgar[i] + 2) % 3; redraw(); }
      if(t === 'pat'){ St.pat[k] = St.pat[k] ? 0 : 1; redraw(); }
      if(t === 'burns'){ if(k === 'age'){ St.child = !St.child; box.classList.add('is-swap'); later(320, function(){ box.classList.remove('is-swap'); }); St.lastRegion = null; redraw(); return; }
        var id = k.slice(1); if(St.burns[id]) delete St.burns[id]; else St.burns[id] = 1; St.lastRegion = id; redraw(); }
      if(t === 'start'){ var s = St.start, key = k.slice(1); if(key === 'breath') s.breath = (s.breath + 1) % 3; else s[key] = s[key] ? 0 : 1; redraw(); }
      if(t === 'stroke'){ St.stroke[k] = St.stroke[k] ? 0 : 1; redraw(); }
      if(t === 'o2'){ St.o2.dev = k.slice(1); redraw(); }
      if(tour) tour.did('tap');
    }
    function redraw(){
      var before = St.tab === 'burns' ? burnTotal() : null;
      draw();
      // burns: the total counts with the regions' 0.28 s fade, so the number on the picture is what is shaded
      if(before != null && !reduced()){ var after = burnTotal(), t0 = performance.now(), n = gOv.querySelector('.rc2-tot-n'); if(n && after !== before){ busy++; (function step(now){ var p = Math.min(1, (now - t0) / 280); n.textContent = (Math.round((before + (after - before) * p) * 100) / 100) + '%'; if(p < 1) requestAnimationFrame(step); else busy--; })(t0); } }
      // the words wait for the picture (the fades end by 0.45 s)
      later(reduced() ? 0 : 480, function(){ setCause(); say(cause.text()); });
    }
    function burnTotal(){ var B = window.NremtBurns && window.NremtBurns.pure; if(!B) return 0; var t = 0; B.REGIONS.forEach(function(r){ if(St.burns[r.id]) t += St.child ? r.child : r.adult; }); return Math.round(t * 100) / 100; }
    function animArms(from, to){
      if(reduced() || !from || !to){ St.armNow = null; redraw(); return; }
      stopAll();
      var t0 = performance.now(), dur = 520; busy++;
      function step(now){
        var p = Math.min(1, (now - t0) / dur), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        St.armNow = { r: from.r.map(function(q, i){ return [lerp(q[0], to.r[i][0], e), lerp(q[1], to.r[i][1], e)]; }), l: from.l.map(function(q, i){ return [lerp(q[0], to.l[i][0], e), lerp(q[1], to.l[i][1], e)]; }) };
        // only the arms move: redraw the arm group alone
        var a = gFig.querySelector('.rc2-arms'); if(a) a.outerHTML = arms(St.armNow, '#6E8FB0');
        if(p < 1) anim = requestAnimationFrame(step); else { anim = 0; busy--; St.armNow = null; redraw(); }
      }
      anim = requestAnimationFrame(step);
    }
    function setAge(v, user){ St.age = v; draw(); setCause(); if(user){ say(cause.text()); if(cue) cue.hide(true); if(tour) tour.did('tap'); } }
    function setFlow(v, user){ St.o2.flow = v; draw(); setCause(); if(user){ say(cause.text()); if(cue) cue.hide(true); if(tour) tour.did('tap'); } }
    function setTab(id, user){
      if(!BY[id]) return;
      stopAll(); St.armNow = null;
      St.tab = id; tabs.value(id); head.purpose(BY[id].purpose);
      var b = tabs.el.querySelector('[data-v="' + id + '"]'); if(b && b.scrollIntoView && user) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      draw(); setCause();
      if(cue){ cue.hide(false); later(200, function(){ placeCue(); }); }
      if(o.onTab) o.onTab(id, user);
    }

    /* ---- the one cue (per tab, once) and "Show me how" ---- */
    var cue = null;
    function placeCue(){
      if(St.cued[St.tab] || !G) return;
      St.cued[St.tab] = 1;
      var text = { vitals: 'Drag the age', o2: 'Drag the flow', burns: 'Tap a region' }[St.tab] || 'Tap here';
      // where the cue goes on each tab: beside the first control, never over a word or a number
      var C = { vitals: ['knob', 'above'], o2: ['knob', 'above'], gcs: G && G.wide ? ['E', 'above'] : ['M', 'below'], apgar: ['A0', 'above'], pat: ['C', 'below'], burns: ['Rrleg-f', 'below'], start: G && G.wide ? ['Swalk', 'right'] : ['Scmd', 'below'], stroke: ['face', 'above'] }[St.tab];
      cue = K.cue(layer, { key: 'nremt-rc-' + St.tab, text: text, side: C[1], at: function(){
        var t = C[0] === 'knob' ? (St.tab === 'vitals' ? ageKnob.el : flowKnob.el) : ctl.querySelector('.rc2-tap[data-k="' + C[0] + '"]'); if(!t) return [0, 0];
        var r = (t.querySelector('.tk2-knob') || t).getBoundingClientRect(), hb = box.getBoundingClientRect(), k = layer.scale() || 1;
        var x = C[1] === 'right' ? r.right : r.left + r.width / 2, y = C[1] === 'above' ? r.top : C[1] === 'below' ? r.bottom : r.top + r.height / 2;
        return [(x - hb.left) / k, (y - hb.top) / k];
      } });
      if(cue.show()) cue.place();
    }
    var tour = K.tour({ key: 'nremt-reference-cards', label: 'Show me how', steps: [
      { id: 'tab', text: 'Pick a reference: each tab is one card, used on one patient.', target: function(){ return tabs.el; } },
      { id: 'tap', text: 'Tap or drag on the picture: the patient changes and the score follows.', target: function(){ return box; } },
      { id: 'cause', text: 'This line says what the score means.', target: function(){ return cause.el; } }
    ] });
    function startTour(){ if(cue) cue.hide(true); tour.start(true); }
    box.addEventListener('pointerdown', function(){ if(cue && cue.active && cue.active()) cue.hide(true); });

    /* ---- "?" ---- */
    var ref = el('div', 'rc2-ref');
    ref.innerHTML = '<h3>What you are looking at</h3><p>Eight quick references, each used on a drawn patient. Tap the parts of the patient (or drag the knob) and the score, the tag or the range follows the card’s own table, which is below.</p>' +
      '<ul><li><b>Vitals by age</b>: drag the age along the foot of the picture. Published ranges differ by source (the PALS chart and some EMT texts give infants faster breathing, up to 53 or 60 a minute); the card is the course’s table, and Test yourself asks “low” or “high” only for a reading outside every common range. The patient grows; the heart beats and the chest rises at the middle of the normal range; the cuff’s needle marks the lowest acceptable systolic (70 + 2 × age for ages 1 to 10). An age on the edge of two rows (3, 6 or 12 years) is read as the older row.</li>' +
      '<li><b>GCS</b>: tap Eyes, Words and Arms to step each part down a level. The voice bubble is your command (eyes to voice); the gloved hand is a painful stimulus (a trapezius squeeze, or a nail-bed pinch for withdrawal).</li>' +
      '<li><b>APGAR</b>: tap each sign to step it 2, 1, 0. The newborn is drawn for this card. Care never waits for the score: ventilate for apnea, gasping or a heart rate under 100.</li>' +
      '<li><b>Pediatric triangle</b>: tap a side of the triangle to mark it abnormal; the toddler in the doorway changes and the middle names the combination.</li>' +
      '<li><b>Rule of nines</b>: tap a region on the front or back to burn it; the total is the sum of the burned shares. The child chart is the infant and small-child one (head 18%, each leg 13.5%); many protocols use a Lund-Browder chart as a child grows.</li>' +
      '<li><b>START</b>: tap what you find, in the order START asks it. The first step that fails sets the tag; the steps after it are grayed. Children of about 1 to 8 are triaged with JumpSTART.</li>' +
      '<li><b>Stroke scale</b> (Cincinnati): smile, arm drift with the eyes closed for 10 seconds, a phrase. One abnormal test means about a 70% chance of an acute stroke; with more abnormal the chance is higher. Note the time last known well.</li>' +
      '<li><b>Oxygen devices</b>: pick the device and drag the flow. Each works only in its range: a cannula 1 to 6 L/min, a simple mask 6 to 10, a non-rebreather 10 to 15 (below about 10 its bag goes flat), a BVM with a reservoir at 15. Percentages are approximate.</li></ul>' +
      '<p class="rc2-ref-p"><button type="button" class="tk2-how rc2-ref-how">Show me how</button></p>' +
      '<p class="rc2-ref-s">The patients are made up for practice. ' + FG.CREDIT + ' For exam study only. Follow your local protocols and medical direction.</p>';
    ref.querySelector('.rc2-ref-how').addEventListener('click', function(){ if(studio){ if(studio.kit2 && studio.kit2.mode() !== 'explore') studio.kit2.go('explore'); if(studio.close) studio.close(); } setTimeout(startTour, 60); });

    var rt = null;
    if(window.ResizeObserver) new ResizeObserver(function(){ clearTimeout(rt); rt = setTimeout(function(){ if(!G || Math.abs(box.clientWidth - G.W) > 1 || Math.abs(box.clientHeight - G.H) > 1) draw(); }, 60); }).observe(box);

    var api = { stage: stage, ref: ref, TABS: TABS,
      tab: function(id){ if(id === undefined) return St.tab; setTab(id, false); },
      hidden: function(){ stopAll(); St.armNow = null; },
      shown: function(){ FG.load(function(){ draw(); setCause(); later(300, placeCue); }); } };
    window.__rc = { S: function(){ return JSON.parse(JSON.stringify({ tab: St.tab, age: St.age, gcs: St.gcs, apgar: St.apgar, pat: St.pat, burns: St.burns, child: St.child, start: St.start, stroke: St.stroke, o2: St.o2 })); },
      G: function(){ return !!G && !!gFig.innerHTML; }, busy: function(){ return busy > 0 || !!anim; }, AGES: AGES,
      set: function(s){ if(s.tab && s.tab !== St.tab) setTab(s.tab, false); ['gcs', 'pat', 'start', 'stroke', 'o2'].forEach(function(k){ if(s[k]) Object.assign(St[k], s[k]); });
        if(s.apgar) St.apgar = s.apgar.slice(); if(s.burns) St.burns = Object.assign({}, s.burns); if('child' in s) St.child = s.child; if('age' in s){ St.age = s.age; ageKnob.value(s.age); } if(s.o2) flowKnob.value(St.o2.flow);
        if(s.last) St.lastRegion = s.last; draw(); setCause(); } };
    return api;
  }
  window.NremtRefV2 = { build: build, TABS: TABS };
})();
