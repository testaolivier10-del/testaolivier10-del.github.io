/* Lac and trp operons, tools v2 (docs/tools-v2-bio-operons-brief.md; the standard: docs/tools-v2-standard.md), on the
   shared kit (assets/course/tool-kit2.js) through the course adapter ApBioTools.studioKit2. The model is
   ApBioMath.operon (bio-tool-math.js): which copies are blocked, the rates, and the mRNA and enzyme time course; the
   parameters, the strains, the questions and the mini FRQ are data (bio/data/tools/operons.json; Explore's own words
   are its "explore" block).

   THE ONE IDEA: what is in the medium decides whether the repressor sits on the operator. Two tabs, one idea each:
   "Lac operon" (lactose, as allolactose, pulls the repressor off; glucose keeps CAP away: inducible) and "Trp operon"
   (tryptophan puts the repressor on: repressible).

   EXPLORE: inside an E. coli cell, drawn: the envelope, the DNA as a double helix across the cell with lacI (or trpR)
   and the operon's promoter, operator and genes on it, the repressor, CAP with its cAMP, RNA polymerase that runs
   along the genes trailing new mRNA, mRNA ribbons, and the enzymes they make. Above the cell, the medium, with jars at
   its edge. THE MAIN CONTROL is on the picture: tap a jar to pour its molecules into the medium, tap again to rinse
   them out. Every change starts a clock at 0 minutes: the repressor (and CAP) move within the first minute and a half,
   then the drawn mRNA and enzyme counts follow the model's time course (mRNA in minutes, the stable enzyme over an
   hour or two); the time bar under the cell scrubs it, "Watch it" plays it again. Quiet second control: tap a gene or
   the operator on the DNA to break it (lacI⁻, lacIˢ, Oᶜ, lacZ⁻; trpR⁻, Oᶜ), tap again to cycle back; "Normal genes"
   mends all. The gauge and the cause line are read from what is drawn; result words wait for the picture.
   TEST YOURSELF, one dropdown: "Predict the cell" (a strain in a medium, a new one every time: the course's practice
   frame, kind "op" in bio-skill-problems.js), "Which mutant?" (the old quiz, same record ids, now generated: a hidden
   strain's levels in two to four media drawn as flasks, options where exactly one fits), and the questions and FRQ.
   "?": the model's levels for every strain in every medium, the time course for this change, the rules, going
   further (cis and trans).
   One colour per idea: the repressor purple, CAP teal, RNA polymerase slate, mRNA green, the enzyme gold, the lac
   sugars and tryptophan their own colours in the medium and on the proteins they bind. Reduced motion: no ambient
   motion, a short cross fade to each new state. */
(function(){
  'use strict';
  var SLUG = 'operons';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(f){ f = clamp(f, 0, 1); return f * f * (3 - 2 * f); }
  function lerp(a, b, f){ return a + (b - a) * f; }
  function n1(v){ return (+v).toFixed(1); }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
  function now(){ return (window.performance && performance.now()) || Date.now(); }
  var WT = { lac: { I: '+', O: '+', Z: '+' }, trp: { R: '+', O: '+' } };
  var TMAX = 120;
  function geno(g, lac){
    if(lac){ var a = []; if(g.I !== '+') a.push('lacI' + (g.I === '-' ? '⁻' : 'ˢ')); if(g.O !== '+') a.push('Oᶜ'); if(g.Z !== '+') a.push('lacZ⁻'); return a.length ? a.join(' ') : 'wild type'; }
    var b = []; if(g.R !== '+') b.push('trpR⁻'); if(g.O !== '+') b.push('Oᶜ'); return b.length ? b.join(' ') : 'wild type';
  }
  /* small molecule shapes (centered at 0,0) */
  function hexD(r, cx, cy){ var d = ''; for(var i = 0; i < 6; i++){ var a = Math.PI / 6 + i * Math.PI / 3; d += (i ? 'L' : 'M') + n1(cx + r * Math.cos(a)) + ' ' + n1(cy + r * Math.sin(a)); } return d + 'Z'; }
  function molD(kind, r){
    if(kind === 'glu') return hexD(r, 0, 0);
    if(kind === 'lac' || kind === 'allo') return hexD(r, -r * 0.95, 0) + hexD(r, r * 0.95, 0);
    // tryptophan: a five ring fused to a six ring, with a short tail
    var d = hexD(r * 0.9, -r * 0.8, 0), p = ''; for(var i = 0; i < 5; i++){ var a = -Math.PI / 2 + i * 2 * Math.PI / 5 + Math.PI; p += (i ? 'L' : 'M') + n1(r * 0.55 + r * 0.8 * Math.cos(a)) + ' ' + n1(r * 0.8 * Math.sin(a)); }
    return d + p + 'Z' + 'M' + n1(r * 1.3) + ' ' + n1(-r * 0.2) + 'l' + n1(r * 0.9) + ' ' + n1(-r * 0.6);
  }

  /* ================================================================ the cell: a drawn scene, used for Explore and,
     standing still, for each practice problem's picture. o: { id, still } */
  function Scene(o){
    var K = window.LevlKit2;
    var box = document.createElement('div'); box.className = 'op2-scene' + (o.still ? ' is-still' : '');
    var svg = mk('svg', 'op2-svg', { role: 'img', 'data-ls-text': 'keep' });
    svg.innerHTML = '<defs><linearGradient id="op2-med-' + o.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="op2-m0"/><stop offset="1" class="op2-m1"/></linearGradient>' +
      '<radialGradient id="op2-cy-' + o.id + '" cx=".5" cy=".45" r=".8"><stop offset="0" class="op2-c0"/><stop offset="1" class="op2-c1"/></radialGradient></defs>' +
      '<g class="op2-back"></g><g class="op2-medmol"></g><g class="op2-jars"></g><g class="op2-dna"></g><g class="op2-floaters"></g><g class="op2-prot"></g><g class="op2-labs"></g><g class="op2-gauge"></g>';
    box.appendChild(svg);
    var fade = document.createElement('div'); fade.className = 'op2-fade'; fade.setAttribute('aria-hidden', 'true'); box.appendChild(fade);
    var layer = o.still ? null : K.layer(box);
    var gBack = svg.querySelector('.op2-back'), gMed = svg.querySelector('.op2-medmol'), gJars = svg.querySelector('.op2-jars'), gDna = svg.querySelector('.op2-dna'), gFl = svg.querySelector('.op2-floaters'), gProt = svg.querySelector('.op2-prot'), gLabs = svg.querySelector('.op2-labs'), gGauge = svg.querySelector('.op2-gauge');
    var G = null, E = {}, ribbons = [], enzymes = [], medMols = [], pols = [], lastTs = 0, raf = 0;
    return { el: box, svg: svg, layer: layer, fade: fade,
      parts: { gBack: gBack, gMed: gMed, gJars: gJars, gDna: gDna, gFl: gFl, gProt: gProt, gLabs: gLabs, gGauge: gGauge },
      E: E, ribbons: ribbons, enzymes: enzymes, medMols: medMols, pols: pols,
      G: function(g){ if(g !== undefined) G = g; return G; } };
  }

  /* ---------------------------------------------------------------- geometry and the static drawing */
  function geometry(W, H, lac, still){
    var phone = W < 640, band = still ? 0 : phone ? 92 : clamp(H * 0.21, 96, 124);
    var x0 = 8, x1 = W - 8, y0 = band + (still ? 6 : 10), y1 = H - 8;
    var segs = lac ? [['I', 'lacI', 0.13], ['gap', '', 0.05], ['cap', '', 0.05], ['P', 'promoter', 0.12], ['O', 'operator', 0.11], ['Z', 'lacZ', 0.22], ['Y', 'lacY', 0.17], ['A', 'lacA', 0.15]]
      : [['R', 'trpR', 0.13], ['gap', '', 0.06], ['P', 'promoter', 0.13], ['O', 'operator', 0.12], ['E', 'trpE', 0.12], ['D', 'trpD', 0.11], ['C', 'trpC', 0.11], ['B', 'trpB', 0.11], ['A2', 'trpA', 0.11]];
    var rows, dnaY, L0, Lw;
    var g = { W: W, H: H, phone: phone, band: band, x0: x0, x1: x1, y0: y0, y1: y1, lac: lac, seg: {}, still: still };
    if(!phone){
      dnaY = y0 + (y1 - y0) * 0.56; L0 = x0 + 26; Lw = x1 - 26 - L0;
      var tot = 0; segs.forEach(function(s){ tot += s[2]; });
      var x = L0; segs.forEach(function(s){ var w = Lw * s[2] / tot; g.seg[s[0]] = { x: x, w: w, y: dnaY, name: s[1] }; x += w; });
      rows = [[L0, L0 + Lw, dnaY]];
    } else {
      // a phone: the repressor gene on a short stretch near the top, the operon on its own row across the cell
      var ya = y0 + 56, yb = y0 + (y1 - y0) * 0.6, la = x0 + 18, lb = x1 - 14, w0 = (lb - la) * 0.34;
      var gene = segs[0]; g.seg[gene[0]] = { x: la, w: w0, y: ya, name: gene[1] };
      // promoter and operator wide enough that RNA polymerase (after CAP) and the repressor sit side by side (review 2026-12-22)
      var rest = segs.slice(2).map(function(s){ return s[0] === 'P' ? [s[0], s[1], s[2] * (W < 380 ? 2.6 : W < 430 ? 2.3 : 1.9)] : s[0] === 'O' ? [s[0], s[1], s[2] * (W < 380 ? 2.0 : W < 430 ? 1.8 : 1.6)] : s[0] === 'cap' ? [s[0], s[1], s[2] * 1.8] : s; }), tot2 = 0; rest.forEach(function(s){ tot2 += s[2]; });
      var x2 = la; rest.forEach(function(s){ var w = (lb - la) * s[2] / tot2; g.seg[s[0]] = { x: x2, w: w, y: yb, name: s[1] }; x2 += w; });
      rows = [[la - 6, la + w0 + 40, ya], [la - 8, lb + 4, yb]];
      dnaY = yb;
    }
    g.rows = rows; g.dnaY = dnaY;
    g.r = phone ? 4.6 : 5.6;      // helix half height
    g.end = lac ? g.seg.A.x + g.seg.A.w : g.seg.A2.x + g.seg.A2.w;
    g.polW = phone ? 82 : 96; g.polH = phone ? 40 : 50;
    g.repW = phone ? 66 : 78; g.repH = phone ? 34 : 40;
    g.start = Math.max(g.seg.P.x + g.seg.P.w * (phone ? 0.2 : 0.35), g.seg.O.x + g.seg.O.w / 2 - g.repW / 2 - g.polW / 2 - 2, g.seg.cap ? g.seg.cap.x + g.seg.cap.w + g.polW * 0.5 - (phone ? 2 : 6) : 0);
    // the floating zone: above the DNA (mRNA) and below (the enzyme), away from the proteins
    g.zoneTop = [x0 + 18, y0 + (phone ? 96 : 22), x1 - 18, dnaY - (phone ? 70 : 84)];
    g.zoneBot = [x0 + 18, dnaY + 46, x1 - 18, y1 - (phone ? 66 : 54)];
    return g;
  }

  /* ================================================================ the page */
  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, O = M.operon, P = data.model, EX = data.explore;
      var PB = Object.assign({}, P, { tEnd: TMAX });
      var S = { tab: 'lac', mode: 'explore', took: false,
        lac: { med: { glucose: false, lactose: false }, g: Object.assign({}, WT.lac), before: null, t: TMAX, init: null, last: '' },
        trp: { med: { trp: false }, g: Object.assign({}, WT.trp), before: null, t: TMAX, init: null, last: '' } };
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('How this model works', data.howItWorks) +
        '<section class="bt-card" aria-labelledby="op-q"><h2 id="op-q">Questions about this model</h2><div class="bt-qs bio-qs"></div></section>');
      function TS(){ return S[S.tab]; }
      function isLac(){ return S.tab === 'lac'; }
      function condOf(tab, med, g){ return tab === 'lac' ? { mode: 'lac', glucose: med.glucose, lactose: med.lactose, copies: [g] } : { mode: 'trp', trp: med.trp, copies: [g] }; }
      function stateOf(tab, med, g){ return O.state(P, condOf(tab, med, g)); }
      /* the time course from the levels at the moment of the change (the model's equations, ApBioMath.operon.course,
         started from where the cell is rather than from a steady state, so a second change mid course is smooth) */
      function course(from, toState){
        var a = Math.LN2 / P.mHalf, b = Math.LN2 / P.eDouble, m1 = toState.m, mz1 = toState.e, m0 = from.m, mz0 = from.mz, e0 = from.e, Kk = b * (mz0 - mz1) / (b - a);
        return function(t){ if(t <= 0) return { m: m0, mz: mz0, e: e0 }; var ea = Math.exp(-a * t), eb = Math.exp(-b * t); return { m: m1 + (m0 - m1) * ea, mz: mz1 + (mz0 - mz1) * ea, e: mz1 + Kk * ea + (e0 - mz1 - Kk) * eb }; };
      }
      function steady(tab, med, g){ var s = stateOf(tab, med, g); return { m: s.m, mz: s.e, e: s.e }; }
      function levels(){ var ts = TS(); return ts.fn ? ts.fn(ts.t) : steady(S.tab, ts.med, ts.g); }
      function change(fn){
        var ts = TS(), lv = levels(), beforeState = { med: Object.assign({}, ts.med), g: Object.assign({}, ts.g), t: ts.t };
        fn(ts);
        ts.before = beforeState; ts.fn = course(lv, stateOf(S.tab, ts.med, ts.g)); ts.t = 0; S.took = false;
        sc.crossfade(); drawStatic(); refHtml();
        play(0);
      }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'op2';
      var tabs = K.tabs({ label: 'Which operon', items: [{ value: 'lac', label: 'Lac operon', short: 'Lac' }, { value: 'trp', label: 'Trp operon', short: 'Trp' }], value: 'lac',
        onChange: function(v){ hideCue(true); setTab(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose.lac, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sc = Scene({ id: 'x' }); stage.appendChild(sc.el);
      sc.crossfade = function(){ if(!K.reduced()) return; sc.fade.classList.remove('is-on'); void sc.fade.offsetWidth; sc.fade.classList.add('is-on'); };
      var timeRow = document.createElement('div'); timeRow.className = 'op2-time';
      var prog = K.progress({ label: 'Minutes since the last change', min: 0, max: TMAX, step: 1, value: TMAX, big: true, valuetext: function(v){ return clockName(v); },
        onStart: function(){ hideCue(true); player.stop(); S.took = false; tourDid('time'); },
        onInput: function(v){ TS().t = v; prog.name(clockName(v)); } });
      var player = K.player({ min: 0, max: TMAX, speed: 16, labels: { play: 'Watch it', pause: 'Pause', again: 'Watch again' },
        get: function(){ return TS().t; }, set: function(v){ TS().t = v; var tn = now(), mi = Math.round(v); if(mi !== S.progMin){ S.progMin = mi; prog.name(clockName(v)); } if(v >= TMAX || tn - (S.progAt || 0) > 140){ S.progAt = tn; prog.value(mi); prog.name(clockName(v)); } },   // the clock's words follow every minute; the bar is throttled (review 2026-12-22)
        before: function(){ hideCue(true); S.took = false; tourDid('watch'); toScene(); if(!TS().fn) return false; },
        onEnd: function(){ S.took = true; prog.value(TMAX); prog.name(clockName(TMAX)); say(EX.takeaway); } });
      player.el.classList.add('is-sm');
      var mend = document.createElement('button'); mend.type = 'button'; mend.className = 'tk2-btn is-sm op2-mend'; mend.textContent = 'Normal genes'; mend.hidden = true; mend.setAttribute('aria-label', 'Normal genes: mend every broken part');
      mend.addEventListener('click', function(){ change(function(ts){ ts.g = Object.assign({}, WT[S.tab]); }); say('All genes are normal again.'); });
      timeRow.appendChild(prog.el); timeRow.appendChild(player.el); sc.layer.el.appendChild(mend);
      stage.appendChild(timeRow);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'op2-lines'; lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(tx){ live.textContent = ''; setTimeout(function(){ live.textContent = tx; }, 40); }
      function toScene(){ var b = sc.el.getBoundingClientRect(), vh = window.innerHeight || 800; if(b.top >= 0 && b.bottom <= vh) return; try{ sc.el.scrollIntoView({ block: 'center', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }
      function play(from){ player.stop(); TS().t = from; prog.value(from); prog.name(clockName(from)); if(K.reduced()){ TS().t = TMAX; prog.value(TMAX); prog.name(clockName(TMAX)); return; } player.start(); }
      function clockName(v){ var ts = TS(); if(!ts.fn) return EX.clock.steady; return Math.round(v) + ' min after ' + (ts.lastWhat || 'the change'); }

      /* ---- the jars (main control) and the genes (quiet), as real buttons over the picture */
      var jarBtns = {}, geneBtns = {};
      function jarBtn(id){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'op2-jarbtn';
        b.addEventListener('click', function(){ hideCue(true); tourDid('jar'); pour(id); });
        sc.layer.el.appendChild(b); jarBtns[id] = b; return b;
      }
      ['lactose', 'glucose', 'trp'].forEach(jarBtn);
      function geneBtn(id){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'op2-genebtn';
        b.addEventListener('click', function(){ hideCue(true); tourDid('gene'); breakGene(id); });
        sc.layer.el.appendChild(b); geneBtns[id] = b; return b;
      }
      ['I', 'O', 'Z', 'R', 'tO'].forEach(geneBtn);
      var NAME = { lactose: 'lactose', glucose: 'glucose', trp: 'tryptophan' };
      function pour(id){
        var ts = TS(), key = id === 'trp' ? 'trp' : id, was = !!ts.med[key];
        ts.lastWhat = NAME[id] + (was ? ' was rinsed out' : ' went in');
        change(function(t){ t.med[key] = !was; });
        say(cap(NAME[id]) + (was ? ' rinsed out of the medium.' : ' poured into the medium.'));
      }
      var CYC = { I: ['+', '-', 's'], O: ['+', 'c'], Z: ['+', '-'], R: ['+', '-'], tO: ['+', 'c'] };
      function breakGene(id){
        var ts = TS(), f = id === 'tO' ? 'O' : id, c = CYC[id], nx = c[(c.indexOf(ts.g[f]) + 1) % c.length];
        ts.lastWhat = (nx === '+' ? 'mending ' : 'breaking ') + geneName(id, '+');
        change(function(t){ t.g[f] = nx; });
        say(geneName(id, nx) + ': ' + EX.geneSay[id + nx] + '.');
      }
      function geneName(id, v){
        if(id === 'I') return 'lacI' + (v === '-' ? '⁻' : v === 's' ? 'ˢ' : '');
        if(id === 'Z') return 'lacZ' + (v === '-' ? '⁻' : '');
        if(id === 'R') return 'trpR' + (v === '-' ? '⁻' : '');
        return 'operator' + (v === 'c' ? ' Oᶜ' : '');
      }
      function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

      /* ---- the static drawing: medium, jars, cell, DNA, labels (on a resize, a tab or a gene change) */
      var PT = sc.parts, G = null, ID = 'x';
      function drawStatic(){
        var W = Math.max(300, sc.el.clientWidth || 600), H = Math.max(300, sc.el.clientHeight || 480), lac = isLac(), ts = TS();
        G = geometry(W, H, lac, false); sc.G(G);
        sc.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var b = [];
        b.push('<rect class="op2-medium" x="0" y="0" width="' + W + '" height="' + (G.band + 18) + '" fill="url(#op2-med-' + ID + ')"/>');
        b.push('<text class="op2-tag" x="14" y="' + (G.band - 2) + '">medium</text>');
        // the cell envelope: outer membrane, wall, inner membrane, cytoplasm
        var rx = G.phone ? 30 : 44, cw = G.x1 - G.x0, ch = G.y1 - G.y0;
        b.push('<rect class="op2-outer" x="' + G.x0 + '" y="' + G.y0 + '" width="' + cw + '" height="' + ch + '" rx="' + rx + '"/>');
        b.push('<rect class="op2-wall" x="' + (G.x0 + 4) + '" y="' + (G.y0 + 4) + '" width="' + (cw - 8) + '" height="' + (ch - 8) + '" rx="' + (rx - 4) + '"/>');
        b.push('<rect class="op2-inner" x="' + (G.x0 + 9) + '" y="' + (G.y0 + 9) + '" width="' + (cw - 18) + '" height="' + (ch - 18) + '" rx="' + (rx - 9) + '" fill="url(#op2-cy-' + ID + ')"/>');
        b.push('<text class="op2-tag" x="' + (G.x0 + 24) + '" y="' + (G.y0 + 30) + '"><tspan font-style="italic">E. coli</tspan> cell</text>');
        PT.gBack.innerHTML = b.join('');
        // the DNA: two strands and rungs along each row; the parts coloured on it
        var d = [], r = G.r;
        G.rows.forEach(function(rw){
          var xa = rw[0], xb = rw[1], y = rw[2], s1 = '', s2 = '', rungs = '', per = G.phone ? 22 : 26;
          for(var x = xa; x <= xb + 0.1; x += 2){ var ph = (x - xa) / per * Math.PI * 2; s1 += (x === xa ? 'M' : 'L') + n1(x) + ' ' + n1(y + r * Math.sin(ph)); s2 += (x === xa ? 'M' : 'L') + n1(x) + ' ' + n1(y - r * Math.sin(ph)); }
          for(var x2 = xa + per / 4; x2 <= xb; x2 += per / 2.6) rungs += 'M' + n1(x2) + ' ' + n1(y - r * 0.8) + 'V' + n1(y + r * 0.8);
          d.push('<path class="op2-rung" d="' + rungs + '"/><path class="op2-strand" d="' + s1 + '"/><path class="op2-strand is-2" d="' + s2 + '"/>');
        });
        Object.keys(G.seg).forEach(function(k){
          var s = G.seg[k]; if(!s.w || k === 'gap') return;
          var cls = 'op2-seg is-' + (k === 'cap' ? 'cap' : k === 'P' ? 'prom' : k === 'O' ? 'op' : (k === 'I' || k === 'R') ? 'reg' : 'gene');
          d.push('<rect class="' + cls + '" x="' + n1(s.x + 1) + '" y="' + n1(s.y - r - 3) + '" width="' + n1(s.w - 2) + '" height="' + n1(2 * r + 6) + '" rx="4"/>');
        });
        // broken parts: a jagged mark across the stretch
        var brk = lac ? [['I', ts.g.I !== '+'], ['O', ts.g.O !== '+'], ['Z', ts.g.Z !== '+']] : [['R', ts.g.R !== '+'], ['O', ts.g.O !== '+']];
        brk.forEach(function(q){ if(!q[1]) return; var s = G.seg[q[0]], cx = s.x + s.w / 2, y = s.y, z = 'M' + n1(cx - 9) + ' ' + n1(y - r - 9); for(var i = 1; i <= 6; i++) z += 'L' + n1(cx - 9 + i * 3) + ' ' + n1(y + (i % 2 ? r + 9 : -r - 9)); d.push('<path class="op2-break" d="' + z + '"/>'); });
        PT.gDna.innerHTML = d.join('');
        // labels under the DNA (each part's name, with its mutation)
        var L = [], fs = G.phone ? 11.5 : 13;
        Object.keys(G.seg).forEach(function(k){
          var s = G.seg[k]; if(!s.name) return;
          var nm = s.name; if(k === 'I') nm = geneName('I', ts.g.I); if(k === 'Z') nm = geneName('Z', ts.g.Z); if(k === 'R') nm = geneName('R', ts.g.R); if(k === 'O' && ts.g.O === 'c') nm = 'operator Oᶜ';
          var broken = (k === 'I' && ts.g.I !== '+') || (k === 'Z' && ts.g.Z !== '+') || (k === 'R' && ts.g.R !== '+') || (k === 'O' && ts.g.O !== '+');
          var w = tw(nm, fs, 800), x = s.x + s.w / 2;
          if(w > s.w + 6 && k === 'O' && ts.g.O === 'c'){ nm = 'Oᶜ'; }
          L.push('<text class="op2-lab' + (broken ? ' is-broken' : '') + '" x="' + n1(x) + '" y="' + n1(s.y + r + 20) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(nm) + '</text>');
        });
        // the CAP site, named on a second line under its stretch (review 2026-12-22; too narrow to name on a phone)
        if(lac && !G.phone && G.seg.cap && G.seg.cap.w) L.push('<text class="op2-lab is-soft" x="' + n1(G.seg.cap.x + G.seg.cap.w / 2) + '" y="' + n1(G.seg.cap.y + r + 37) + '" text-anchor="middle" style="font-size:' + (fs - 1) + 'px">CAP site</text>');
        if(G.phone) L.push('<text class="op2-lab is-soft" x="' + n1(G.seg[lac ? 'I' : 'R'].x + G.seg[lac ? 'I' : 'R'].w + 48) + '" y="' + n1(G.seg[lac ? 'I' : 'R'].y + 4) + '" style="font-size:11.5px">\u2026 the same DNA</text>');
        PT.gLabs.innerHTML = L.join('');
        // jars at the medium's right edge
        var jars = lac ? [['lactose', 'Lactose', 'lac'], ['glucose', 'Glucose', 'glu']] : [['trp', 'Tryptophan', 'trp']];
        var jw = G.phone ? 46 : 54, jh = G.phone ? 52 : 62, gapJ = G.phone ? 20 : 34, jx = W - 16 - jars.length * jw - (jars.length - 1) * gapJ, jy = G.phone ? 14 : 18;
        G.jars = {};
        var J = [];
        jars.forEach(function(j, i){
          var x = jx + i * (jw + gapJ), on = !!ts.med[j[0] === 'trp' ? 'trp' : j[0]];
          G.jars[j[0]] = { x: x, y: jy, w: jw, h: jh, on: on, mol: j[2] };
          J.push('<g class="op2-jar' + (on ? ' is-on' : '') + '" data-jar="' + j[0] + '"><rect class="op2-jlid" x="' + n1(x + 6) + '" y="' + jy + '" width="' + (jw - 12) + '" height="8" rx="3"/>' +
            '<rect class="op2-jglass" x="' + x + '" y="' + (jy + 7) + '" width="' + jw + '" height="' + (jh - 7) + '" rx="10"/>' +
            '<path class="op2-jmol is-' + j[2] + '" transform="translate(' + n1(x + jw / 2) + ' ' + n1(jy + jh * 0.62) + ')" d="' + molD(j[2], G.phone ? 6 : 7) + '"/>' +
            '<text class="op2-jlab" x="' + n1(x + jw / 2) + '" y="' + n1(jy + jh + 17) + '" text-anchor="middle">' + j[1] + '</text>' +
            (on ? '<text class="op2-jin" x="' + n1(x + jw / 2) + '" y="' + n1(jy + 31) + '" text-anchor="middle">in</text>' : '') + '</g>');
        });
        PT.gJars.innerHTML = J.join('');
        G.span = Math.min.apply(null, Object.keys(G.jars).map(function(q){ return G.jars[q].x; })) - (G.phone ? 16 : 30) - (G.phone ? 70 : 110);
        Object.keys(jarBtns).forEach(function(id){
          var b = jarBtns[id], j = G.jars[id];
          b.hidden = !j; if(!j) return;
          var k = sc.layer.scale();
          b.style.left = (j.x - 8) * k + 'px'; b.style.top = (j.y - 4) * k + 'px'; b.style.width = (j.w + 16) * k + 'px'; b.style.height = (j.h + 26) * k + 'px';
          b.setAttribute('aria-pressed', String(j.on));
          b.setAttribute('aria-label', (j.on ? 'Rinse the ' + NAME[id] + ' out of the medium' : 'Pour ' + NAME[id] + ' into the medium'));
        });
        var gk = lac ? { I: 'I', O: 'O', Z: 'Z' } : { R: 'R', tO: 'O' };
        Object.keys(geneBtns).forEach(function(id){
          var b = geneBtns[id], segK = gk[id];
          b.hidden = !segK; if(!segK) return;
          var s = G.seg[segK], k = sc.layer.scale(), f = id === 'tO' ? 'O' : id;
          b.style.left = s.x * k + 'px'; b.style.top = (s.y - 22) * k + 'px'; b.style.width = s.w * k + 'px'; b.style.height = 52 * k + 'px';
          b.setAttribute('aria-label', geneName(id, ts.g[f]) + ': tap to ' + (CYC[id][(CYC[id].indexOf(ts.g[f]) + 1) % CYC[id].length] === '+' ? 'mend it' : 'break it'));
        });
        mend.hidden = geno(ts.g, lac) === 'wild type';
        (function(){ var k = sc.layer.scale(); mend.style.right = 'auto'; mend.style.left = Math.max(0, (G.x1 - 18) * k - (mend.offsetWidth || 130)) + 'px'; mend.style.top = (G.y1 - (G.phone ? 118 : 56)) * k + 'px'; })();
        player.el.hidden = !ts.fn; prog.name(clockName(ts.t));
        buildFloaters(); gaugeStatic();
        if(cue.active()) setTimeout(function(){ cue.place(); }, 0);
      }

      /* ---- the moving parts: proteins, polymerases, mRNA, enzymes, medium molecules (one element each) */
      var E = {}, RIB = [], ENZ = [], MOL = [], POL = [];
      var NR = 10, NE = 10, NMOL = 12;
      function buildFloaters(){
        var lac = isLac();
        E.ind = null; E.camp = null; PT.gFl.innerHTML = ''; PT.gProt.innerHTML = ''; PT.gMed.innerHTML = ''; RIB = []; ENZ = []; MOL = []; POL = [];
        for(var i = 0; i < NR; i++){ var rb = PT.gFl.appendChild(mk('path', 'op2-rib')); RIB.push({ el: rb, on: 0, x: 0, y: 0, ph: i * 1.7 }); }
        for(i = 0; i < NE; i++){ var en = PT.gFl.appendChild(mk('g', 'op2-enz' + (lac ? '' : ' is-trp'))); en.innerHTML = '<circle r="5.2" cx="-4" cy="-4"/><circle r="5.2" cx="4" cy="-4"/><circle r="5.2" cx="-4" cy="4"/><circle r="5.2" cx="4" cy="4"/>'; ENZ.push({ el: en, on: 0, ph: i * 2.3 }); }
        var kinds = lac ? ['lac', 'glu'] : ['trp'];
        kinds.forEach(function(kd){ for(var j = 0; j < NMOL; j++){ var m = PT.gMed.appendChild(mk('path', 'op2-mol is-' + kd, { d: molD(kd, G.phone ? 5 : 6) })); MOL.push({ el: m, kind: kd, on: 0, i: j }); } });
        for(i = 0; i < 3; i++){ var pg = PT.gProt.appendChild(mk('g', 'op2-pol')); pg.innerHTML = '<path class="op2-nasc"/><ellipse class="op2-polb"/><text class="op2-ptx" text-anchor="middle"></text>'; POL.push({ el: pg, x: 0, run: -1 }); }
        E.cap = PT.gProt.appendChild(mk('g', 'op2-cap')); E.cap.innerHTML = '<ellipse class="op2-capb" rx="17" ry="13"/><circle class="op2-camp" r="4" cx="-8" cy="-14"/><circle class="op2-camp" r="4" cx="8" cy="-14"/><text class="op2-ptx" text-anchor="middle" y="4">CAP</text>';
        E.rep = PT.gProt.appendChild(mk('g', 'op2-rep' + (lac ? '' : ' is-trp'))); E.rep.innerHTML = '<path class="op2-repb"/><path class="op2-ind"/><text class="op2-ptx is-rep" text-anchor="middle">repressor</text>';
        E.cap.style.display = lac ? '' : 'none';
        var rw = G.repW, rh = G.repH, d = lac ? 'M' + n1(-rw / 2) + ' ' + n1(rh * 0.1) + 'C' + n1(-rw / 2) + ' ' + n1(-rh * 0.7) + ' ' + n1(-rw * 0.1) + ' ' + n1(-rh * 0.62) + ' 0 ' + n1(-rh * 0.3) + 'C' + n1(rw * 0.1) + ' ' + n1(-rh * 0.62) + ' ' + n1(rw / 2) + ' ' + n1(-rh * 0.7) + ' ' + n1(rw / 2) + ' ' + n1(rh * 0.1) + 'C' + n1(rw / 2) + ' ' + n1(rh * 0.5) + ' ' + n1(rw * 0.15) + ' ' + n1(rh * 0.5) + ' 0 ' + n1(rh * 0.36) + 'C' + n1(-rw * 0.15) + ' ' + n1(rh * 0.5) + ' ' + n1(-rw / 2) + ' ' + n1(rh * 0.5) + ' ' + n1(-rw / 2) + ' ' + n1(rh * 0.1) + 'Z'
          : 'M' + n1(-rw / 2) + ' 0C' + n1(-rw / 2) + ' ' + n1(-rh * 0.62) + ' ' + n1(rw / 2) + ' ' + n1(-rh * 0.62) + ' ' + n1(rw / 2) + ' 0C' + n1(rw / 2) + ' ' + n1(rh * 0.55) + ' ' + n1(-rw / 2) + ' ' + n1(rh * 0.55) + ' ' + n1(-rw / 2) + ' 0Z';
        E.rep.querySelector('.op2-repb').setAttribute('d', d);
        E.rep.querySelector('.op2-ind').setAttribute('d', molD(lac ? 'allo' : 'trp', G.phone ? 5 : 6));
        E.rep.querySelector('.op2-ind').setAttribute('transform', 'translate(0 ' + n1(-rh * 0.62 - 6) + ')');
        E.rep.querySelector('text').setAttribute('y', n1(rh * 0.15 + 4));
        POL.forEach(function(p){ p.el.querySelector('.op2-polb').setAttribute('rx', G.polW / 2); p.el.querySelector('.op2-polb').setAttribute('ry', G.polH / 2); var tx = p.el.querySelector('text'); tx.innerHTML = '<tspan x="0" dy="-2">RNA</tspan><tspan x="0" dy="13">polymerase</tspan>'; });
        // the slots each ribbon and enzyme drifts to (fixed per layout, so counts read as a set)
        var zt = G.zoneTop, zb = G.zoneBot;
        RIB.forEach(function(rb, i){ var cols = 5, c = i % cols, rr = Math.floor(i / cols); rb.sx = zt[0] + (zt[2] - zt[0]) * (0.08 + 0.84 * (c + (rr ? 0.5 : 0)) / (cols - 0.5 + (rr ? 0.5 : 0))) ; rb.sy = zt[1] + (zt[3] - zt[1]) * (rr ? 0.78 : 0.28); rb.x = rb.sx; rb.y = rb.sy; });
        ENZ.forEach(function(en, i){ var cols = 5, c = i % cols, rr = Math.floor(i / cols); en.sx = zb[0] + (zb[2] - zb[0]) * (0.1 + 0.8 * (c + (rr ? 0.5 : 0)) / (cols - 0.5)); en.sy = zb[1] + (zb[3] - zb[1]) * (rr ? 0.75 : 0.25); en.x = en.sx; en.y = en.sy; });
      }
      /* the gauge: a key of what is drawn and a bar of each count (ten steps, one per drawn ribbon or enzyme) */
      function gaugeStatic(){
        var lac = isLac(), x = G.x0 + 22, y = G.y1 - (G.phone ? 56 : 48), fs = G.phone ? 11.5 : 12.5;
        var en = lac ? 'β-galactosidase' : 'trp enzymes', w1 = tw('mRNA', fs, 800), w2 = tw(en, fs, 800), lw = Math.max(w1, w2) + 30, bw = G.phone ? 110 : 150;
        G.gauge = { x: x, y: y, lw: lw, bw: bw };
        PT.gGauge.innerHTML = '<rect class="op2-gbg" x="' + n1(x - 10) + '" y="' + n1(y - 16) + '" width="' + n1(lw + bw + 26) + '" height="' + (G.phone ? 52 : 50) + '" rx="10"/>' +
          '<path class="op2-rib is-key" d="M' + n1(x) + ' ' + n1(y - 4) + 'q4 -5 8 0t8 0"/><text class="op2-glab" x="' + n1(x + 22) + '" y="' + n1(y) + '" style="font-size:' + fs + 'px">mRNA</text>' +
          '<g class="op2-enz is-key' + (lac ? '' : ' is-trp') + '" transform="translate(' + n1(x + 8) + ' ' + n1(y + 18) + ') scale(.62)"><circle r="5.2" cx="-4" cy="-4"/><circle r="5.2" cx="4" cy="-4"/><circle r="5.2" cx="-4" cy="4"/><circle r="5.2" cx="4" cy="4"/></g><text class="op2-glab" x="' + n1(x + 22) + '" y="' + n1(y + 23) + '" style="font-size:' + fs + 'px">' + en + '</text>' +
          '<rect class="op2-gtrack" x="' + n1(x + lw) + '" y="' + n1(y - 9) + '" width="' + bw + '" height="9" rx="4.5"/><rect class="op2-gbar is-m" x="' + n1(x + lw) + '" y="' + n1(y - 9) + '" width="0" height="9" rx="4.5"/>' +
          '<rect class="op2-gtrack" x="' + n1(x + lw) + '" y="' + n1(y + 14) + '" width="' + bw + '" height="9" rx="4.5"/><rect class="op2-gbar is-e" x="' + n1(x + lw) + '" y="' + n1(y + 14) + '" width="0" height="9" rx="4.5"/>';
      }

      /* ---- one frame: every moving part from the state at the clock's minute (and real time for the motion) */
      var V = { ribOn: [], enzOn: [], molOn: [], repX: null, repY: null, capX: null, capY: null, polT: 0, nextPol: 0, lastTs: 0 }, raf = 0;
      function target(){
        var ts = TS(), lac = isLac(), t = ts.t, f = ts.fn ? ease(t / 1.5) : 1;
        var med = f >= 0.5 || !ts.before ? ts.med : ts.before.med, g = f >= 0.5 || !ts.before ? ts.g : ts.before.g;
        var s = stateOf(S.tab, med, g), k = s.copies[0], lv = levels();
        return { s: s, k: k, f: f, lv: lv, med: ts.med, g: ts.g, nr: clamp(Math.round(lv.m / 10), 0, NR), ne: clamp(Math.round(lv.e / 10), 0, NE) };
      }
      function spot(name, tg){
        var o = G.seg.O, p = G.seg.P, y = G.dnaY, lac = isLac();
        if(name === 'repOn') return [o.x + o.w / 2, y - G.r - G.repH * 0.36];
        if(name === 'repOff') return [o.x + o.w / 2 + (G.phone ? -o.w * 0.2 : -10), y - (G.phone ? 96 : 118)];
        if(name === 'repNear') return [o.x + o.w / 2 + (G.phone ? 16 : 24), y - G.r - G.repH * 0.36 - (G.phone ? 44 : 60)];
        if(name === 'capOn') return [(lac && G.seg.cap.w ? G.seg.cap.x + G.seg.cap.w / 2 : p.x + 10), y - G.r - 12];
        if(name === 'capOff') return [(lac && G.seg.cap.w ? G.seg.cap.x : p.x) - (G.phone ? 4 : 30), y - (G.phone ? 70 : 92)];
        return [0, 0];
      }
      function frame(ts0){
        raf = 0;
        if(!G || S.mode !== 'explore' || stage.hidden) return;
        var dt = V.lastTs ? Math.min(0.1, (ts0 - V.lastTs) / 1000) : 0; V.lastTs = ts0;
        var rm = K.reduced(), tg = target(), lac = isLac(), ts = TS(), k = tg.k, s = tg.s;
        var sp = rm ? 1 : Math.min(1, dt * 5);
        // the repressor: on the operator, off (pulled off, or inactive), or near it but unable to bind (Oᶜ)
        var hasRep = lac ? tg.g.I !== '-' : tg.g.R !== '-';
        var repSpot = k.rep === 'bound' || k.rep === 'super' ? spot('repOn') : k.rep === 'cantbind' ? spot('repNear') : spot('repOff');
        if(V.repX == null || rm){ V.repX = repSpot[0]; V.repY = repSpot[1]; }
        V.repX = lerp(V.repX, repSpot[0], sp); V.repY = lerp(V.repY, repSpot[1], sp);
        var bob = 0;
        E.rep.setAttribute('transform', 'translate(' + n1(V.repX) + ' ' + n1(V.repY + bob) + ')');
        E.rep.style.display = hasRep ? '' : 'none';
        var indOn = lac ? (k.rep === 'released') : !!tg.med.trp && k.rep !== 'none';
        if(!E.ind) E.ind = E.rep.querySelector('.op2-ind'); E.ind.style.opacity = indOn ? '1' : '0';
        E.rep.classList.toggle('is-super', lac && tg.g.I === 's');
        // CAP with cAMP: on its site with no glucose, drifting off with glucose
        if(lac){
          var cs = s.cap ? spot('capOn') : spot('capOff');
          if(V.capX == null || rm){ V.capX = cs[0]; V.capY = cs[1]; }
          V.capX = lerp(V.capX, cs[0], sp); V.capY = lerp(V.capY, cs[1], sp);
          E.cap.setAttribute('transform', 'translate(' + n1(V.capX) + ' ' + n1(V.capY + 0) + ')');
          if(!E.camp) E.camp = [].slice.call(E.cap.querySelectorAll('.op2-camp')); E.camp.forEach(function(c){ c.style.opacity = s.cap ? '1' : '0'; });
        }
        // RNA polymerase: one sits on the promoter; while the operator is free, they run along the genes at the rate
        var free = !(k.rep === 'bound' || k.rep === 'super'), rate = k.rate, interval = rate >= 50 ? 1.1 : rate >= 5 ? 4.2 : 0;
        var yP = G.dnaY - G.r - G.polH / 2 + 4, x0p = G.start, x1p = G.end - G.polW * 0.3, runT = G.phone ? 2.4 : 3.2;
        if(rm) { interval = 0; }
        V.polT += dt;
        POL.forEach(function(p, i){
          if(p.run >= 0){ p.run += dt / runT; if(p.run >= 1){ p.run = -1; arrive(); } }
        });
        if(free && interval && V.polT >= V.nextPol){ var idle = POL.filter(function(p){ return p.run < 0; })[0]; if(idle){ idle.run = 0; } V.nextPol = V.polT + interval; }
        var docked = !free || (rate >= 5 && !rm) || (rm && free && rate >= 5);
        var runs = POL.filter(function(q){ return q.run >= 0 && q.run < 0.92; }).sort(function(a, b){ return a.run - b.run; });
        var nearS = POL.some(function(q){ return q.run >= 0 && (q.run * (x1p - x0p)) < G.polW * 1.05; });
        var labelled = docked && !nearS ? POL[0] : runs[0] || null;
        POL.forEach(function(p, i){
          var near = POL.some(function(q){ return q.run >= 0 && (q.run * (x1p - x0p)) < G.polW * 1.05; });
          var on = p.run >= 0, x = on ? lerp(x0p, x1p, p.run) : x0p, op = on ? (p.run > 0.92 ? (1 - p.run) / 0.08 : 1) : (i === 0 && docked && !near ? 1 : 0);
          if(!on && i === 0 && (free && rate < 5)) op = 0;
          p.el.setAttribute('transform', 'translate(' + n1(x) + ' ' + n1(yP) + ')');
          p.el.style.opacity = n1(op);
          var na = p.na || (p.na = p.el.querySelector('.op2-nasc'));
          if(on){ var len = Math.min(x - x0p, G.phone ? 70 : 110), dd = 'M' + n1(-G.polW * 0.2) + ' ' + n1(-G.polH * 0.2); for(var j = 1; j <= Math.max(1, Math.floor(len / 10)); j++) dd += 'L' + n1(-G.polW * 0.2 - j * 10) + ' ' + n1(-G.polH * 0.2 - 12 - Math.sin(j * 0.9 + ts0 / 300) * 5 - Math.min(j * 1.2, 14)); na.setAttribute('d', dd); na.style.display = ''; }
          else na.style.display = 'none';
          (p.tx || (p.tx = p.el.querySelector('text'))).style.display = (p === labelled) ? '' : 'none';
        });
        // mRNA ribbons and enzymes: exactly the counts the time course gives at this minute, each fading in or out
        RIB.forEach(function(rb, i){
          var want = i < tg.nr ? 1 : 0; rb.on = rm ? want : clamp(rb.on + (want ? 1 : -1) * dt * 3.5, 0, 1);
          if(rb.on <= 0.01){ if(rb.vis !== false){ rb.el.style.display = 'none'; rb.vis = false; rb.k = null; } return; } rb.vis = true;
          var wob = 0;
          var x = rb.sx, y = rb.sy + wob, d = 'M' + n1(x - 22) + ' ' + n1(y);
          for(var j = 1; j <= 4; j++) d += 'q5.5 ' + (j % 2 ? -8 : 8) + ' 11 0';
          var key0 = d + n1(rb.on); if(rb.k !== key0){ rb.el.setAttribute('d', d); rb.el.style.opacity = n1(rb.on); rb.el.style.display = ''; rb.k = key0; }
        });
        ENZ.forEach(function(en, i){
          var want = i < tg.ne ? 1 : 0; en.on = rm ? want : clamp(en.on + (want ? 1 : -1) * dt * 3, 0, 1);
          if(en.on <= 0.01){ if(en.vis !== false){ en.el.style.display = 'none'; en.vis = false; en.k = null; } return; } en.vis = true;
          var wob = 0;
          var tr = 'translate(' + n1(en.sx) + ' ' + n1(en.sy + wob) + ') scale(' + n1(0.5 + 0.5 * en.on) + ')'; if(en.k !== tr + en.on){ en.el.setAttribute('transform', tr); en.el.style.opacity = n1(en.on); en.el.style.display = ''; en.k = tr + en.on; }
        });
        // the medium's molecules
        var mols = { lac: !!tg.med.lactose, glu: !!tg.med.glucose, trp: !!tg.med.trp };
        MOL.forEach(function(m){
          var want = mols[m.kind] ? 1 : 0; m.on = rm ? want : clamp(m.on + (want ? 1 : -1) * dt * 2.2, 0, 1);
          if(m.on <= 0.01){ if(m.vis !== false){ m.el.style.display = 'none'; m.vis = false; m.k = null; } return; } m.vis = true;
          var jx = G.jars[m.kind === 'lac' ? 'lactose' : m.kind === 'glu' ? 'glucose' : 'trp'], kinds = lac ? 2 : 1, idx = m.i + (m.kind === 'glu' ? 0.5 : 0);
          var span = G.span;
          var x = (G.phone ? 70 : 100) + span * ((idx * 0.37 + (m.kind === 'glu' ? 0.18 : 0)) % 1), y = G.band * (0.32 + 0.5 * ((idx * 0.61 + 0.2) % 1));
          var fromX = jx ? jx.x + jx.w / 2 : x, fromY = jx ? jx.y + jx.h / 2 : y, e = ease(m.on);
          var px = lerp(fromX, x, e), py = lerp(fromY, y, e);
          var trm = 'translate(' + n1(px) + ' ' + n1(py) + ')'; if(m.k !== trm + m.on){ m.el.setAttribute('transform', trm); m.el.style.opacity = n1(m.on); m.el.style.display = ''; m.k = trm + m.on; }
        });
        // the gauge: the drawn counts
        var gm = RIB.filter(function(rb){ return rb.on > 0.5; }).length, ge = ENZ.filter(function(en){ return en.on > 0.5; }).length;
        if(!G.gm){ G.gm = PT.gGauge.querySelector('.is-m'); G.ge = PT.gGauge.querySelector('.is-e'); }
        var wm0 = n1(G.gauge.bw * gm / NR), we0 = n1(G.gauge.bw * ge / NE); if(G.gmw !== wm0){ G.gm.setAttribute('width', wm0); G.gmw = wm0; } if(G.gew !== we0){ G.ge.setAttribute('width', we0); G.gew = we0; }
        V.drawn = { rib: gm, enz: ge, rep: k.rep, cap: lac ? s.cap : null, free: free, rate: rate, settledRep: Math.hypot(V.repX - repSpot[0], V.repY - repSpot[1]) < 2 };
        words();
        raf = requestAnimationFrame(frame);
      }
      function arrive(){}
      function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
      function stopLoop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } V.lastTs = 0; }

      /* ---- the cause line, from what is drawn; result words wait for the picture */
      var lastKey = '';
      function words(){
        var d = V.drawn; if(!d) return;
        var ts = TS(), lac = isLac(), g = ts.g, med = ts.med, tg = target(), parts = [];
        if(S.took && ts.t >= TMAX - 0.5){ if(lastKey !== 'take'){ cause.take(EX.takeaway); lastKey = 'take'; } return; }
        if(!d.settledRep && ts.fn && ts.t < 2){ var k0 = 'moving'; if(lastKey !== k0){ cause.set([{ t: EX.words.moving, role: 'ink' }]); lastKey = k0; } return; }
        var why;
        if(lac){
          if(g.I === '-') why = { t: 'No working repressor', role: 'rep' };
          else if(g.O === 'c') why = { t: 'Operator can\u2019t bind repressor', role: 'rep' };
          else if(g.I === 's') why = { t: 'Super-repressor ignores allolactose', role: 'rep' };
          else why = med.lactose ? { t: 'Allolactose lifts repressor', role: 'sugar' } : { t: 'No lactose: repressor on operator', role: 'rep' };
          parts.push(why);
          if(!d.free) parts.push({ t: 'Polymerase blocked', role: 'ink' });
          else if(g.Z !== '-') parts.push(med.glucose ? { t: 'Glucose: no CAP, weak start', role: 'cap' } : { t: 'CAP helps polymerase', role: 'cap' });
        } else {
          if(g.R === '-') why = { t: 'No repressor', role: 'rep' };
          else if(g.O === 'c') why = { t: 'Operator can\u2019t bind repressor', role: 'rep' };
          else why = med.trp ? { t: 'Tryptophan activates repressor', role: 'sugar' } : { t: 'No tryptophan: repressor inactive', role: 'rep' };
          parts.push(why);
          parts.push(d.free ? { t: 'Polymerase reads the genes', role: 'ink' } : { t: 'Polymerase blocked', role: 'ink' });
        }
        // the result, from the drawn counts and where they are heading
        var nr = d.rib, toward = tg.nr, enzN = lac ? 'enzyme' : 'enzymes', res;
        if(nr === 0 && toward === 0) res = lac && g.Z === '-' && d.free ? null : { t: 'Almost no mRNA', role: 'mrna' };
        else if(nr < toward) res = { t: 'mRNA rising', role: 'mrna' };
        else if(nr > toward) res = { t: 'mRNA falling', role: 'mrna' };
        else res = { t: (toward >= 8 ? 'Lots of mRNA' : toward >= 1 ? 'A little mRNA' : 'Almost no mRNA'), role: 'mrna' };
        if(lac && g.Z === '-' && d.free){ res = res ? { t: /rising|falling/.test(res.t) ? res.t + ', no new enzyme' : 'mRNA but no new enzyme', role: 'enz' } : { t: 'lacZ⁻: no new working enzyme', role: 'enz' }; }
        if(res) parts.push(res);
        var key = JSON.stringify(parts);
        if(key !== lastKey){ cause.set(parts); lastKey = key; }
      }

      /* ---- the tabs */
      function setTab(v){
        player.stop(); S.tab = v; S.took = false; tabs.value(v); head.purpose(EX.purpose[v]);
        V.repX = null; V.capX = null; lastKey = '';
        drawStatic(); prog.value(TS().t); prog.name(clockName(TS().t)); refHtml(); kick();
      }

      /* ---- the first visit cue and Show me how */
      var cue = K.cue(sc.layer, { key: 'apbio-operons', text: EX.cue, side: 'left', at: function(){ var j = G && G.jars && G.jars.lactose; return j ? [j.x - 6, j.y + j.h / 2] : [0, 0]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End|Enter| )/.test(e.key)) hideCue(true); }, true);
      var tour = K.tour({ key: 'apbio-operons', label: 'Show me how', steps: [
        { id: 'jar', text: 'Tap a jar to pour its molecules into the medium. Tap again to rinse them out.', target: function(){ return jarBtns[isLac() ? 'lactose' : 'trp']; } },
        { id: 'gene', text: 'Tap a gene or the operator on the DNA to break it. Tap again to change it back.', target: function(){ return geneBtns[isLac() ? 'I' : 'R']; } },
        { id: 'time', text: 'Drag the time bar to see the cell minute by minute after a change, or press Watch it.', target: function(){ return prog.input; } }] });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ hideCue(false); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(function(){ tour.start(true); }, 60); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec op2-ref';
      var LAC_STR = [['Wild type', WT.lac], ['lacI⁻', { I: '-', O: '+', Z: '+' }], ['lacIˢ', { I: 's', O: '+', Z: '+' }], ['Oᶜ', { I: '+', O: 'c', Z: '+' }], ['lacZ⁻', { I: '+', O: '+', Z: '-' }]];
      var TRP_STR = [['Wild type', WT.trp], ['trpR⁻', { R: '-', O: '+' }], ['Oᶜ', { R: '+', O: 'c' }]];
      function refHtml(){
        var ts = TS(), lac = isLac(), st = stateOf(S.tab, ts.med, ts.g);
        var media = lac ? data.lacStarts : data.trpStarts;
        var steadyT = lac ? T.dataTable(['Strain'].concat(media.map(function(m){ return esc(m.label); })), LAC_STR.map(function(x){ return [esc(x[0])].concat(media.map(function(m){ var s = O.state(P, { mode: 'lac', glucose: m.glucose, lactose: m.lactose, copies: [x[1]] }); return T.F(s.m, 0) + ' / ' + T.F(s.e, 0); })); }), 'lac mRNA / β-galactosidase at steady state (wild type fully on = 100)')
          : T.dataTable(['Strain'].concat(media.map(function(m){ return esc(m.label); })), TRP_STR.map(function(x){ return [esc(x[0])].concat(media.map(function(m){ return T.F(O.state(P, { mode: 'trp', trp: m.trp, copies: [x[1]] }).m, 0); })); }), 'trp mRNA at steady state (wild type fully on = 100)');
        var html = '<p class="op2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">This cell now: ' + esc(geno(ts.g, lac)) + ', ' + esc(lac ? (ts.med.lactose ? 'lactose' : 'no lactose') + ', ' + (ts.med.glucose ? 'glucose' : 'no glucose') : (ts.med.trp ? 'tryptophan' : 'no tryptophan')) + '</h3>' +
          '<p class="bt-small">Steady state in this medium: mRNA ' + T.F(st.m, 0) + (lac ? ', β-galactosidase ' + T.F(st.e, 0) : ', trp enzymes ' + T.F(st.e, 0)) + ' (relative; each drawn ribbon or enzyme stands for 10).</p>';
        if(ts.fn){
          var pts = [], ptsE = []; for(var t = 0; t <= TMAX; t += 5){ var lv = ts.fn(t); pts.push([t, lv.m]); ptsE.push([t, lv.e]); }
          html += '<h3 class="ls-title-l">After the last change (' + esc(ts.lastWhat || '') + ')</h3>' + T.plot({ title: 'mRNA (green) and enzyme (gold) after the change, relative units', x: { label: 'Time', unit: 'min', min: 0, max: TMAX, step: 20 }, y: { label: 'Level', unit: 'relative', min: 0, max: 100, step: 20 }, curves: [{ points: pts, cls: 's1' }, { points: ptsE, cls: 's2' }] }) +
            T.dataTable(['Time (min)', 'mRNA', lac ? 'β-galactosidase' : 'trp enzymes'], [0, 2, 5, 10, 20, 40, 60, 90, 120].map(function(t){ var lv = ts.fn(t); return [String(t), T.F(lv.m, 1), T.F(lv.e, 1)]; }), 'The time course of this change');
        }
        html += '<h3 class="ls-title-l">Every strain in every medium</h3>' + steadyT + '<p class="bt-small">' + esc(EX.refNote[S.tab]) + '</p>' + data.goingFurther;
        ref.innerHTML = html;
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* ================================================ Test yourself: Which mutant? (the old quiz, generated) */
      var LACG = [], TRPG = [];
      ['+', '-', 's'].forEach(function(I){ ['+', 'c'].forEach(function(Oo){ ['+', '-'].forEach(function(Z){ LACG.push({ I: I, O: Oo, Z: Z }); }); }); });
      ['+', '-'].forEach(function(R){ ['+', 'c'].forEach(function(Oo){ TRPG.push({ R: R, O: Oo }); }); });
      var SUPER = { R: 'S', O: '+' };   // a distractor only: a trp repressor that binds the operator even without tryptophan
      function lvl(lac, g, m){ if(!lac && g.R === 'S') return { m: P.basal, e: P.basal }; var s = O.state(P, lac ? { mode: 'lac', glucose: m.glucose, lactose: m.lactose, copies: [g] } : { mode: 'trp', trp: m.trp, copies: [g] }); return { m: s.m, e: s.e }; }
      function same(lac, a, b, media){ return media.every(function(m){ var x = lvl(lac, a, m), y = lvl(lac, b, m); return Math.abs(x.m - y.m) < 5 && Math.abs(x.e - y.e) < 5; }); }
      function idOf(lac, g){ if(!lac){ return g.R === '-' ? (g.O === 'c' ? 'trpR-Oc' : 'trpR-') : g.O === 'c' ? 'trp-Oc' : 'trp-wt'; } var a = []; if(g.I === '-') a.push('lacI-'); if(g.I === 's') a.push('lacIs'); if(g.O === 'c') a.push('Oc'); if(g.Z === '-') a.push('lacZ-'); return a.length ? a.join('-') : 'wt'; }
      function nameOf(lac, g){ if(!lac && g.R === 'S') return 'trpR super-repressor (binds the operator with or without tryptophan)'; var n = geno(g, lac); return n === 'wild type' ? 'Wild type' : n; }
      var wm = { n: 0, seed: 1 + Math.floor(Math.random() * 99999), cur: null };
      var wStage = document.createElement('div'); wStage.className = 'op2 op2-which';
      var wDock = document.createElement('div'); wDock.className = 'op2-dock';
      function wNew(){
        var r = M.rng(wm.seed + 7919 * wm.n); wm.n++;
        var lac = r.int(0, 4) > 0, pool = (lac ? LACG : TRPG).reduce(function(a, x){ var nm = lac ? (x.I !== '+') + (x.O !== '+') + (x.Z !== '+') : (x.R !== '+') + (x.O !== '+'); for(var w = 0; w < (nm === 0 ? 3 : nm === 1 ? 3 : 1); w++) a.push(x); return a; }, []), g = r.pick(pool), allMedia = lac ? data.lacStarts : data.trpStarts, media, opts = null, tries = 0;
        while(!opts && tries++ < 60){
          media = lac ? allMedia.filter(function(){ return r.int(0, 2) > 0; }) : allMedia.slice();
          if(media.length < 2) continue;
          var others = (lac ? LACG : TRPG.concat([SUPER])).filter(function(x){ return !same(lac, x, g, media); });
          var cls = []; others.forEach(function(x){ if(!cls.some(function(c){ return same(lac, c, x, media); })) cls.push(x); });
          var need = lac ? 3 : 2; if(cls.length < need) continue;
          var pick = []; var bag = cls.slice(); while(pick.length < need){ var i = r.int(0, bag.length - 1); pick.push(bag.splice(i, 1)[0]); }
          opts = pick.concat([g]);
          for(var j = opts.length - 1; j > 0; j--){ var q = r.int(0, j), tt = opts[j]; opts[j] = opts[q]; opts[q] = tt; }
        }
        wm.cur = { lac: lac, g: g, media: media, opts: opts, done: false };
        wPaint();
        if(ctx.studio){ ctx.studio.done(false, 'quiz'); ctx.studio.task({ kicker: 'Strain ' + wm.n, title: 'Which strain is X?', todo: 'Compare what X makes in each medium with what each strain would make.' }, 'quiz'); }
      }
      function wPaint(){
        var c = wm.cur, lac = c.lac, W = Math.max(320, Math.min(760, (wStage.clientWidth || 640) - 8)), n = c.media.length, fw = Math.min(150, (W - 20) / n - 12), ph = W < 520;
        var fh = ph ? 170 : 190, H = fh + 64, out = [], x0 = (W - n * (fw + 12) + 12) / 2;
        c.media.forEach(function(m, i){
          var v = lvl(lac, c.g, m), x = x0 + i * (fw + 12), y = 14, nr = Math.round(v.m / 10), ne = Math.round(v.e / 10);
          out.push('<g class="opw-flask"><path class="opw-glass" d="M' + n1(x + fw * 0.34) + ' ' + y + 'h' + n1(fw * 0.32) + 'v' + n1(fh * 0.22) + 'L' + n1(x + fw) + ' ' + n1(y + fh - 10) + 'q0 10 -10 10H' + n1(x + 10) + 'q-10 0 -10 -10L' + n1(x + fw * 0.34) + ' ' + n1(y + fh * 0.22) + 'Z"/>' +
            '<path class="opw-liq" d="M' + n1(x + fw * 0.2) + ' ' + n1(y + fh * 0.42) + 'H' + n1(x + fw * 0.8) + 'L' + n1(x + fw - 2) + ' ' + n1(y + fh - 10) + 'q0 8 -8 8H' + n1(x + 10) + 'q-8 0 -8 -8Z"/>');
          // the medium's molecules near the top of the liquid, then the cells' output: ribbons (mRNA) and enzymes
          var mx = x + fw * 0.5, my = y + fh * 0.5, kinds = lac ? [m.lactose ? 'lac' : null, m.glucose ? 'glu' : null].filter(Boolean) : [m.trp ? 'trp' : null].filter(Boolean);
          kinds.forEach(function(kd, j){ out.push('<path class="op2-mol is-' + kd + '" style="opacity:1" transform="translate(' + n1(mx + (j - (kinds.length - 1) / 2) * 26) + ' ' + n1(my) + ')" d="' + molD(kd, 5) + '"/>'); });
          for(var a = 0; a < nr; a++){ var rx = x + fw * 0.22 + (a % 5) * fw * 0.13, ry = y + fh * 0.62 + Math.floor(a / 5) * 14; out.push('<path class="op2-rib" d="M' + n1(rx - 7) + ' ' + n1(ry) + 'q3.5 -5 7 0t7 0"/>'); }
          if(lac) for(var b = 0; b < ne; b++){ var ex = x + fw * 0.24 + (b % 5) * fw * 0.13, ey = y + fh * 0.86 + Math.floor(b / 5) * -0; out.push('<g class="op2-enz" transform="translate(' + n1(ex) + ' ' + n1(ey - (b >= 5 ? 12 : 0)) + ') scale(.5)"><circle r="5.2" cx="-4" cy="-4"/><circle r="5.2" cx="4" cy="-4"/><circle r="5.2" cx="-4" cy="4"/><circle r="5.2" cx="4" cy="4"/></g>'); }
          if(nr === 0) out.push('<text class="opw-trace" x="' + n1(mx) + '" y="' + n1(y + fh * 0.66) + '" text-anchor="middle">no mRNA</text>');
          var lab = (lac ? (m.lactose ? 'lactose' : 'no lactose') : (m.trp ? 'tryptophan' : 'no tryptophan')), lab2 = lac ? (m.glucose ? 'glucose' : 'no glucose') : '';
          out.push('<text class="opw-lab" x="' + n1(mx) + '" y="' + n1(y + fh + 20) + '" text-anchor="middle">' + lab + '</text>' + (lab2 ? '<text class="opw-lab" x="' + n1(mx) + '" y="' + n1(y + fh + 37) + '" text-anchor="middle">' + lab2 + '</text>' : '') + '</g>');
        });
        wStage.innerHTML = '<figure class="opw"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc('Strain X in each medium: ' + c.media.map(function(m){ var v = lvl(lac, c.g, m); return m.label + ', mRNA ' + T.F(v.m, 0) + (lac ? ', β-galactosidase ' + T.F(v.e, 0) : ''); }).join('; ')) + '">' + out.join('') + '</svg>' +
          '<figcaption class="bt-small">Strain X after hours in each medium. Each wavy line is 10 units of mRNA' + (lac ? ', each cluster 10 units of β-galactosidase' : '') + ' (a fully on wild type: 10 lines).' + (lac && (c.g.Z === '-' || c.opts.some(function(o){ return o.Z === '-'; })) ? ' ' + esc(EX.why.Zassume) : '') + '</figcaption></figure>';
        var id = T.nid('opw');
        wDock.innerHTML = T.dataTable(['Medium', (lac ? 'lac' : 'trp') + ' mRNA'].concat(lac ? ['β-galactosidase'] : []), c.media.map(function(m){ var v = lvl(lac, c.g, m); return [esc(m.label), T.F(v.m, 0)].concat(lac ? [T.F(v.e, 0)] : []); }), 'Strain X (relative units)') +
          '<fieldset class="op2-ask"><legend>Strain X is</legend>' + c.opts.map(function(g, i){ return '<div class="bt-radio"><input type="radio" name="' + id + '" id="' + id + i + '" value="' + i + '"><label for="' + id + i + '">' + esc(nameOf(lac, g)) + '</label></div>'; }).join('') + '</fieldset>' +
          '<div class="bt-buttons"><button type="button" class="btn-press sm" data-w="check">Check</button></div><div class="op2-wfb" role="status" aria-live="polite"></div>';
        wDock.querySelector('[data-w="check"]').addEventListener('click', wCheck);
      }
      function wCheck(){
        var c = wm.cur, a = wDock.querySelector('input:checked'), fb = wDock.querySelector('.op2-wfb');
        if(c.done) return;
        if(!a){ fb.textContent = 'Pick a strain first.'; return; }
        c.done = true;
        var pickG = c.opts[+a.value], ok = pickG === c.g, lac = c.lac, id = idOf(lac, c.g);
        wDock.querySelectorAll('input,button').forEach(function(x){ x.disabled = true; });
        T.record(SLUG, [{ id: SLUG + ':mutant-' + id + ':a', correct: ok, topic: data.topic, level: 'analyze', diff: 2, group: 'mutant' }]);
        T.event('apbio-tool-question', { tool: SLUG, correct: ok });
        var why = whyOf(lac, c.g) + (ok ? '' : ' ' + whyNot(lac, pickG, c));
        if(ctx.studio){
          ctx.studio.task(null, 'quiz');
          ctx.studio.done({ kicker: ok ? 'Right' : 'Not quite', tone: ok ? 'good' : 'bad', title: esc('Strain X is ' + nameOf(lac, c.g) + '.'), text: esc(why) + (window.LevlReport ? ' ' + T.report(SLUG + ':mutant-' + id) : ''),
            next: { label: 'Next strain', onClick: function(){ wNew(); } },
            links: [{ label: 'Try this strain again', onClick: function(){ wm.n--; wNew(); } }] }, 'quiz');
        }
      }
      function whyOf(lac, g){
        // a strain with no repressor and an Oᶜ operator: the Oᶜ line must not say a repressor is made (review 2026-12-22)
        if(!lac) return g.R === '-' ? EX.why.trpR + (g.O === 'c' ? ' ' + EX.why.trpOcToo : '') : g.O === 'c' ? EX.why.trpOc : EX.why.trpWt;
        var a = [];
        if(g.I === '-') a.push(EX.why.Iminus); if(g.I === 's') a.push(g.O === 'c' ? EX.why.IsOc : EX.why.Is); if(g.O === 'c' && g.I === '+') a.push(EX.why.Oc); if(g.O === 'c' && g.I === '-') a.push(EX.why.OcToo); if(g.Z === '-') a.push(EX.why.Z);
        return a.length ? a.join(' ') : EX.why.wt;
      }
      function whyNot(lac, g, c){
        var m = c.media.filter(function(x){ var p = lvl(lac, g, x), q = lvl(lac, c.g, x); return Math.abs(p.m - q.m) >= 5 || Math.abs(p.e - q.e) >= 5; })[0];
        if(!m) return '';
        var p = lvl(lac, g, m);
        return nameOf(lac, g) + ' would make mRNA ' + T.F(p.m, 0) + (lac ? ' and β-galactosidase ' + T.F(p.e, 0) : '') + ' in ' + m.label.toLowerCase() + ', not what X makes.';
      }

      /* ---------------------------------------------------- the two modes */
      function shown(mode, part){
        S.mode = mode;
        if(mode !== 'explore'){ hideCue(false); player.stop(); stopLoop(); if(tour.active()) tour.stop(); }
        if(mode === 'quiz' && part === 'which') setTimeout(function(){ if(!wm.cur) wNew(); else wPaint(); }, 30);
        if(mode !== 'explore') return;
        setTimeout(function(){ drawStatic(); V.repX = null; V.capX = null; kick(); if(!tour.active()) cue.show(); }, 30);
      }
      var prac = !!(data.practice && window.ApBioProblems && window.ApBioProblems.generate.op);
      ctx.kit2 = { stage: stage, ref: ref, questionsLabel: 'Questions', practiceLabel: 'Predict the cell',
        parts: (prac ? [{ value: 'practice', label: 'Predict the cell', practice: true }] : []).concat([{ value: 'mutant', label: 'Which mutant?', dock: wDock, stage: wStage, task: { kicker: 'Which mutant?', title: 'Which strain is X?', todo: 'Compare what X makes in each medium with what each strain would make.' } }]),
        onShow: function(m, p){ shown(m, p === 'mutant' ? 'which' : p); } };
      refHtml();
      T.questions(app.querySelector('.bt-qs'), data.questions, data.stimuli, SLUG);
      if(data.frq) T.frq(app, data.frq, SLUG);
      if(prac) T.skillTool(app, { contexts: data.practice.contexts.map(function(c){ return Object.assign({ model: P }, c); }) }, { slug: SLUG, kind: 'op', stage: opStage, pickLabel: 'Predict the cell', pickSub: '' });

      /* The practice problem's picture: the strain's DNA (the broken parts marked), the medium's molecules, and once the
         problem is finished, where the repressor and CAP sit and how much mRNA the cell makes. */
      function opStage(host, stt){
        var x = stt.input, lac = x.mode !== 'trp', done = stt.phase === 'checked', g = x.geno, m = x.medium;
        var W = Math.max(320, Math.min(680, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 620) - 12)), H = W < 520 ? 250 : 230;
        var Gp = geometry(W, H, lac, true); Gp.phone = W < 520;
        var out = [], r = 5, segs = Gp.seg, y = Gp.dnaY;
        out.push('<rect class="op2-inner" x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="26"/>');
        Gp.rows.forEach(function(rw){ out.push('<path class="op2-strand" d="M' + n1(rw[0]) + ' ' + n1(rw[2] - 3) + 'H' + n1(rw[1]) + '"/><path class="op2-strand is-2" d="M' + n1(rw[0]) + ' ' + n1(rw[2] + 3) + 'H' + n1(rw[1]) + '"/>'); });
        Object.keys(segs).forEach(function(k){ var s = segs[k]; if(!s.w || k === 'gap') return; var cls = 'op2-seg is-' + (k === 'cap' ? 'cap' : k === 'P' ? 'prom' : k === 'O' ? 'op' : (k === 'I' || k === 'R') ? 'reg' : 'gene'); out.push('<rect class="' + cls + '" x="' + n1(s.x + 1) + '" y="' + n1(s.y - r - 3) + '" width="' + n1(s.w - 2) + '" height="' + (2 * r + 6) + '" rx="4"/>'); });
        var fsl = Gp.phone ? 11.5 : 12.5;
        Object.keys(segs).forEach(function(k){ var s = segs[k]; if(!s.name) return; var nm = s.name, bad = false;
          if(k === 'I' && g.I !== '+'){ nm = geneName('I', g.I); bad = true; } if(k === 'Z' && g.Z !== '+'){ nm = geneName('Z', g.Z); bad = true; } if(k === 'R' && g.R !== '+'){ nm = geneName('R', g.R); bad = true; } if(k === 'O' && g.O === 'c'){ nm = 'Oᶜ'; bad = true; }
          out.push('<text class="op2-lab' + (bad ? ' is-broken' : '') + '" x="' + n1(s.x + s.w / 2) + '" y="' + n1(s.y + r + 19) + '" text-anchor="middle" style="font-size:' + fsl + 'px">' + esc(nm) + '</text>');
          if(bad){ var cx = s.x + s.w / 2, z = 'M' + n1(cx - 8) + ' ' + n1(s.y - r - 8); for(var i = 1; i <= 6; i++) z += 'L' + n1(cx - 8 + i * 2.7) + ' ' + n1(s.y + (i % 2 ? r + 8 : -r - 8)); out.push('<path class="op2-break" d="' + z + '"/>'); } });
        // the medium, as molecules in a strip at the top
        var kinds = lac ? [m.lactose ? 'lac' : null, m.glucose ? 'glu' : null].filter(Boolean) : [m.trp ? 'trp' : null].filter(Boolean);
        var mx = W - 20; out.push('<text class="op2-tag" x="' + n1(W - 16) + '" y="26" text-anchor="end">medium: ' + esc(m.label) + '</text>');
        kinds.forEach(function(kd, j){ for(var q = 0; q < 3; q++) out.push('<path class="op2-mol is-' + kd + '" style="opacity:1" transform="translate(' + n1(mx - 30 - q * 26 - j * 90) + ' 48)" d="' + molD(kd, 5) + '"/>'); });
        // review fixes 2026-12-22: a time problem names the minutes after the change; a crp⁻ or cya⁻ strain names what it lacks
        var foot = x.ask === 'time' ? x.t + ' min after the change' : g.crp === '-' ? 'crp⁻: no CAP is made' : g.cya === '-' ? 'cya⁻: no cAMP is made' + (m.camp ? ' (cAMP added)' : '') : '';
        if(foot) out.push('<text class="op2-tag" x="16" y="' + (H - 14) + '">' + esc(foot) + '</text>');
        if(done){
          var sol = stt.sol, s = sol.state, k = s.copies[0], on = k.rep === 'bound' || k.rep === 'super', o = segs.O;
          if(k.rep !== 'none'){ var rx = o.x + o.w / 2, ry = on ? y - r - 14 : y - 64; out.push('<g class="op2-rep' + (lac ? '' : ' is-trp') + '" transform="translate(' + n1(rx) + ' ' + n1(ry) + ')"><ellipse class="op2-repb" rx="30" ry="15"/><text class="op2-ptx is-rep" text-anchor="middle" y="4">repressor</text></g>'); }
          if(lac && g.crp !== '-'){ var cxp = segs.cap.w ? segs.cap.x + segs.cap.w / 2 : segs.P.x + 6; out.push('<g class="op2-cap" transform="translate(' + n1(s.cap ? cxp : cxp - 20) + ' ' + n1(s.cap ? y - r - 12 : y - 70) + ')"><ellipse class="op2-capb" rx="16" ry="12"/><text class="op2-ptx" text-anchor="middle" y="4">CAP</text></g>'); }
          var nrb = Math.round((x.ask === 'time' ? sol.at.m : k.rate) / 10); for(var a = 0; a < nrb; a++) out.push('<path class="op2-rib" d="M' + n1(segs.P.x + 20 + a * 26) + ' ' + n1(y + 46) + 'q4 -6 8 0t8 0t8 0"/>');
          out.push('<text class="op2-tag" x="' + n1(segs.P.x + 10) + '" y="' + n1(y + 72) + '">' + (nrb ? (nrb >= 8 ? 'a lot of mRNA' : 'a little mRNA') : 'almost no mRNA') + (x.ask === 'time' ? (nrb ? ' now' : ' now') + ', enzyme ' + Math.round(sol.at.e) + ' (of 100)' : '') + '</text>');
        }
        host.innerHTML = '<figure class="opp"><svg class="op2-svg is-still" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label) + '">' + out.join('') + '</svg></figure>';
      }

      // test hooks (scripts/tools-v2/bio-operons-sweep.mjs reads the drawn state through them)
      window.__op = { S: S, V: V, setTab: setTab, pour: pour, breakGene: breakGene, cause: cause, target: target, prog: prog, player: player, wNew: function(){ wNew(); }, wm: wm, G: function(){ return G; }, busy: function(){ return player.playing() || (V.drawn && !V.drawn.settledRep); } };
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shown('explore'); }
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(S.mode === 'explore' && sc.el.clientWidth){ drawStatic(); V.repX = null; V.capX = null; kick(); } }, 60); }).observe(sc.el); }
      else window.addEventListener('resize', function(){ drawStatic(); });
      setTimeout(function(){ drawStatic(); kick(); }, 0);
      document.addEventListener('visibilitychange', function(){ if(document.hidden){ player.stop(); stopLoop(); } else if(S.mode === 'explore') kick(); });
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = (window.ApBioBase || '../') + 'assets/tools/operons.css'; document.head.appendChild(l2);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
