/* Signal transduction and amplification, tools v2 (docs/tools-v2-bio-signal-transduction-amplification-brief.md; the
   standard: docs/tools-v2-standard.md), on the shared kit (assets/course/tool-kit2.js) through the course adapter
   ApBioTools.studioKit2. The model is ApBioMath.signal (bio-tool-math.js): epinephrine → receptor → G protein →
   adenylyl cyclase → cAMP → PKA → phosphorylase kinase → glycogen phosphorylase → glucose; its numbers, the questions
   and the mini FRQ are data (bio/data/tools/signal-transduction-amplification.json; Explore's words are its "explore"
   block).

   THE ONE IDEA: one hormone signal is multiplied at every enzyme step into a flood of glucose, and every step has its
   own off switch. Two tabs, one idea each:
     "Amplify"   the edge of a liver cell: a capillary with epinephrine above, the plasma membrane with its receptors and
                 adenylyl cyclases, G proteins on its inner face, and below, row by row, cAMP (the second messenger),
                 PKA, phosphorylase kinase, glycogen phosphorylase, and glycogen shedding glucose that leaves the cell.
                 Each row draws its molecules (each one stands for a fixed number, written on its row); switched on ones
                 light up. THE MAIN CONTROL: the dropper on the capillary (epinephrine, 0 to 200 nM). Every change plays
                 the 300 seconds from a resting cell; the time bar scrubs them. Between the rows, "× 1,000" says how
                 many more of this row there are than of the row above (read from the counts drawn).
     "Switch off"  the same cell at 10 nM; THE MAIN CONTROL: Wash out (on the capillary) at 120 s, and the cascade empties
                 from the top. Quiet taps: the receptor (an antagonist), the G protein (normal, locked on like cholera
                 toxin, locked off), phosphodiesterase (an inhibitor) and PKA (an inhibitor).
   Every number on the picture is the model's count at the clock's second, and the drawn molecules are that count over
   the row's scale. TEST YOURSELF, one dropdown: "Follow the signal" (kind sig in bio-skill-problems.js: amplification
   sums, drugs and toxins, the off switches) and the questions with the mini FRQ (same ids).
   One colour per idea: epinephrine orange, receptor purple, G protein blue (GTP gold), adenylyl cyclase teal, cAMP
   gold, PKA indigo, the kinases green with a red phosphate, glucose white hexagons; a drug red with its name. Reduced
   motion: no gliding glucose, a short cross fade to each state. */
(function(){
  'use strict';
  var SLUG = 'signal-transduction-amplification';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function n1(v){ return (+v).toFixed(1); }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
  function now(){ return (window.performance && performance.now()) || Date.now(); }
  /* set an element's words by changing its one text node (a characterData change), not by replacing it: the studio
     watches for added nodes (Enlarge, chips, tidy) and measures the page each time one comes, which on every frame of a
     replay cost about a third of the frame (review fixes 2026-12-23) */
  function setTxt(el, t){ var f = el.firstChild; if(f && f.nodeType === 3 && !f.nextSibling){ if(f.nodeValue !== t) f.nodeValue = t; } else if(el.textContent !== t) el.textContent = t; }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
  var DOSES = [0, 1, 2, 5, 10, 20, 50, 100, 200];
  /* the rows of the cascade: what one drawn molecule stands for, and how many there are in all (null: made, not switched) */
  var ROWS = [
    { id: 'R', scale: 100, total: 'Rtot' }, { id: 'AC', scale: 500, total: 'ACtot' }, { id: 'G', scale: 2000, total: 'Gtot' },
    { id: 'cAMP', scale: 100000, total: null, max: 36 }, { id: 'PKA', scale: 1000, total: 'PKAtot' }, { id: 'PhK', scale: 10000, total: 'Ktot' },
    { id: 'GP', scale: 100000, total: 'Ptot' }, { id: 'rate', scale: 200000, total: null, max: 26 }];
  /* cAMP's scale goes up tenfold for a run where it would not fit its row (a blocked phosphodiesterase or a G protein
     locked on), so the drawn count is always the count over the scale written on the row */
  function campScale(sim){ var m = 0; for(var i = 0; i < sim.cAMP.length; i++) if(sim.cAMP[i] > m) m = sim.cAMP[i]; return m / 100000 > 36 ? 1000000 : 100000; }
  function perm(n, seed){ var r = window.ApBioMath.rng(seed), a = []; for(var i = 0; i < n; i++) a.push(i); return r.shuffle(a); }

  /* ================================================================ the page */
  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, Sg = M.signal, P = data.model, EX = data.explore, fmt = Sg.fmt, TMAX = 300, TOFF = 120;
      var S = { tab: 'amplify', mode: 'explore', took: false,
        amplify: { L: 10, t: TMAX },
        off: { L: 10, t: TOFF, washed: false, gprotein: 'normal', antagonist: false, pde: false, pka: false } };
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('How this model works', data.howItWorks) +
        '<section class="bt-card" aria-labelledby="sg-q"><h2 id="sg-q">Questions about this model</h2><div class="bt-qs bio-qs"></div></section>');
      function TS(){ return S[S.tab]; }
      function condOf(){ var x = TS(); return S.tab === 'amplify' ? { L: x.L, tOff: 1e9, gprotein: 'normal', antagonist: false, pde: false, pka: false } : { L: x.L, tOff: x.washed ? TOFF : 1e9, gprotein: x.gprotein, antagonist: x.antagonist, pde: x.pde, pka: x.pka }; }
      var cache = {};
      function simOf(c){ var k = JSON.stringify(c); if(!cache[k]) cache[k] = Sg.simulate(P, Object.assign({ tEnd: TMAX }, c)); return cache[k]; }
      /* the model's counts at a time (linear between its one second samples) */
      function at(t){
        var sim = simOf(condOf()), i = clamp(Math.floor(t), 0, sim.t.length - 1), j = Math.min(sim.t.length - 1, i + 1), f = clamp(t - i, 0, 1), o = {};
        Sg.STAGES.forEach(function(k){ o[k] = sim[k][i] + (sim[k][j] - sim[k][i]) * f; });
        return o;
      }
      function scaleOf(id){ return id === 'cAMP' ? campScale(simOf(condOf())) : ROWS.filter(function(r){ return r.id === id; })[0].scale; }
      function drawnOf(o){ var d = {}; ROWS.forEach(function(r){ var n = Math.round(o[r.id] / scaleOf(r.id)); d[r.id] = clamp(n, 0, r.total ? Math.round(P[r.total] / r.scale) : r.max); }); return d; }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'sg2';
      var tabs = K.tabs({ label: 'What to explore', items: [{ value: 'amplify', label: EX.tabs.amplify, short: EX.tabs.amplifyShort }, { value: 'off', label: EX.tabs.off, short: EX.tabs.offShort }], value: 'amplify',
        onChange: function(v){ hideCue(true); setTab(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose.amplify, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var scene = document.createElement('div'); scene.className = 'sg2-scene';
      // three layers (perf, review fixes 2026-12-23): the back (blood, bilayer pattern, glycogen) never changes during a
      // replay and sits on its own composited layer; the molecules and the words change as the counts do; what moves all
      // the time is the third layer
      var svgB = mk('svg', 'sg2-svg sg2-bk', { 'aria-hidden': 'true' });
      svgB.innerHTML = '<defs><linearGradient id="sg2-blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sg2-b0"/><stop offset="1" class="sg2-b1"/></linearGradient><linearGradient id="sg2-cyto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sg2-c0"/><stop offset="1" class="sg2-c1"/></linearGradient></defs><g class="sg2-back"></g>';
      scene.appendChild(svgB);
      var svg = mk('svg', 'sg2-svg sg2-front', { role: 'img', 'data-ls-text': 'keep' });
      svg.innerHTML = '<g class="sg2-mols"></g><g class="sg2-labs"></g><g class="sg2-marks"></g>';
      scene.appendChild(svg);
      // what moves all the time (blood, epinephrine in it, glucose leaving) is drawn on its own layer, so the cell under
      // it is not painted again on every frame
      var svgM = mk('svg', 'sg2-svg sg2-move', { 'aria-hidden': 'true' });
      // the blood's two labels ride on top of this layer, so no blood cell or epinephrine molecule paints over them
      svgM.innerHTML = '<g class="sg2-rbc"></g><g class="sg2-epi"></g><g class="sg2-glu"></g><g class="sg2-blab"></g>';
      scene.appendChild(svgM);
      var fade = document.createElement('div'); fade.className = 'sg2-fade'; fade.setAttribute('aria-hidden', 'true'); scene.appendChild(fade);
      stage.appendChild(scene);
      var layer = K.layer(scene);
      var PT = { back: svgB.querySelector('.sg2-back') }; ['mols', 'labs', 'marks'].forEach(function(k){ PT[k] = svg.querySelector('.sg2-' + k); }); ['rbc', 'epi', 'glu', 'blab'].forEach(function(k){ PT[k] = svgM.querySelector('.sg2-' + k); });
      function crossfade(){ if(!K.reduced()) return; fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }

      var timeRow = document.createElement('div'); timeRow.className = 'sg2-time';
      var prog = K.progress({ label: 'Seconds since epinephrine went in', min: 0, max: TMAX, step: 1, value: TMAX, big: true, valuetext: function(v){ return clockName(v); },
        onStart: function(){ hideCue(true); player.stop(); S.took = false; tourDid('time'); },
        onInput: function(v){ TS().t = v; prog.name(clockName(v)); kick(); } });
      var player = K.player({ min: 0, max: TMAX, speed: 40, labels: { play: 'Watch it', pause: 'Pause', again: 'Watch again' },
        get: function(){ return TS().t; }, set: function(v){ TS().t = v; var tn = now(); if(v >= TMAX || tn - (S.progAt || 0) > 120){ S.progAt = tn; prog.value(Math.round(v)); prog.name(clockName(v)); } kick(); },
        before: function(){ hideCue(true); S.took = false; tourDid('watch'); toScene(); },
        onEnd: function(){ S.took = true; prog.value(TMAX); prog.name(clockName(TMAX)); say(EX.takeaway[S.tab]); kick(); } });
      player.el.classList.add('is-sm');
      timeRow.appendChild(prog.el); timeRow.appendChild(player.el);
      stage.appendChild(timeRow);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'sg2-lines'; lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(tx){ live.textContent = ''; setTimeout(function(){ live.textContent = tx; }, 40); }
      function toScene(){ var b = scene.getBoundingClientRect(), vh = window.innerHeight || 800; if(b.top >= 0 && b.bottom <= vh) return; try{ scene.scrollIntoView({ block: 'center', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }
      function clockName(v){ var x = TS(), s = Math.round(v); if(S.tab === 'off' && x.washed && s >= TOFF) return (s - TOFF) + ' s after the washout'; return s + ' s after epinephrine went in'; }
      function playFrom(t0){ player.stop(); var ts = TS(); ts.t = t0; prog.value(t0); prog.name(clockName(t0)); if(K.reduced()){ ts.t = TMAX; prog.value(TMAX); prog.name(clockName(TMAX)); kick(); return; } player.start(); }

      /* ---- the controls on the picture */
      var G = null, drop = null, taps = {};
      // Wash out is a plain labelled button; the molecules a drug acts on get the kit's tap look (a dashed outline and a
      // hand badge that pulses until first used; no chip, which would sit on the molecules)
      function tapBtn(id, fn){
        if(id === 'wash'){ var b = document.createElement('button'); b.type = 'button'; b.className = 'sg2-tap is-wash';
          b.addEventListener('click', function(){ hideCue(true); tourDid('wash'); fn(); }); layer.el.appendChild(b); taps[id] = b; return b; }
        var t = K.tap(layer, { key: 'apbio-sig-' + id, label: id, box: [0, 0, 1, 1], pressed: false, chip: false, onClick: function(){ hideCue(true); tourDid('tap'); fn(); } });
        t.el.classList.add('sg2-tap'); taps[id] = t.el; t.el.__t = t; return t.el;
      }
      var wash = tapBtn('wash', function(){ var x = S.off; x.washed = !x.washed; S.took = false; crossfade(); drawStatic(); refHtml(); if(x.washed){ say(EX.say.washed); playFrom(TOFF); } else { say(EX.say.back); playFrom(0); } });
      var GCYC = ['normal', 'on', 'off'];
      tapBtn('R', function(){ block(function(x){ x.antagonist = !x.antagonist; }, S.off.antagonist ? 'antOff' : 'antOn'); });
      tapBtn('G', function(){ block(function(x){ x.gprotein = GCYC[(GCYC.indexOf(x.gprotein) + 1) % 3]; }, { normal: 'gOn', on: 'gOff', off: 'gNormal' }[S.off.gprotein]); });
      tapBtn('pde', function(){ block(function(x){ x.pde = !x.pde; }, S.off.pde ? 'pdeOff' : 'pdeOn'); });
      tapBtn('PKA', function(){ block(function(x){ x.pka = !x.pka; }, S.off.pka ? 'pkaOff' : 'pkaOn'); });
      var mend = document.createElement('button'); mend.type = 'button'; mend.className = 'tk2-btn is-sm sg2-mend'; mend.textContent = EX.mend; mend.hidden = true; mend.setAttribute('aria-label', EX.mendLabel);
      mend.addEventListener('click', function(){ block(function(x){ x.antagonist = false; x.gprotein = 'normal'; x.pde = false; x.pka = false; }, 'mend'); });
      layer.el.appendChild(mend);
      function block(fn, sayKey){ fn(S.off); S.took = false; crossfade(); drawStatic(); refHtml(); say(EX.say[sayKey]); playFrom(0); }
      function blocked(){ var x = S.off; return S.tab === 'off' && (x.antagonist || x.gprotein !== 'normal' || x.pde || x.pka); }

      /* ---- geometry: the capillary, the membrane and the rows below */
      function geometry(W, H){
        var phone = W < 640, g = { W: W, H: H, phone: phone, x0: phone ? 12 : 26, x1: W - (phone ? 12 : 26) };
        g.fs = phone ? 11.5 : 13; g.lh = g.fs + (phone ? 8 : 10);
        // on a phone the knob sits lower, so its dose tag clears the top of the blood (review fixes 2026-12-23)
        g.blood = [0, phone ? 124 : 116]; g.knobY = phone ? 60 : 62;
        // the blood's labels, and where the knob's track may start (to their right)
        g.bLab = Math.max(tw(EX.blood, g.fs, 800), tw(EX.epiNow.replace('{n}', 200), g.fs, 800), tw(EX.epiGone, g.fs, 800), tw(EX.epiNone, g.fs, 800));
        var y = g.blood[1] + (phone ? 8 : 12);
        // the membrane's labels sit clear of the receptors' epinephrine (drawn 16 px above the bilayer)
        g.memLab = y + g.fs; if(phone){ g.memLab2 = g.memLab + g.lh + 2; y += g.lh + 2; } y += phone ? 12 : 8; g.mem = [y + g.lh, y + g.lh + (phone ? 26 : 32)]; y = g.mem[1];
        var rowH = (H - y - (phone ? 10 : 14)) / 6.2, ic = Math.min(phone ? 30 : 40, rowH - g.lh);
        g.ic = ic;
        g.rows = {};
        ['G', 'cAMP', 'PKA', 'PhK', 'GP', 'rate'].forEach(function(id, i){
          var top = y + (id === 'G' ? 2 : 0) + i * rowH, extra = id === 'rate' ? rowH * 0.2 : 0;
          g.rows[id] = { lab: top + g.fs + 3, y0: top + g.lh, y1: top + g.lh + ic + extra };
        });
        return g;
      }
      function slotsOf(n, y0, y1, xa, xb){
        // up to two lines of evenly spaced slots between xa and xb
        var out = [], w = xb - xa, per = n, lines = 1, sz = Math.min(G.phone ? 15 : 22, (y1 - y0) * 0.9);
        if(w / n < sz * 0.95){ lines = 2; per = Math.ceil(n / 2); }
        for(var i = 0; i < n; i++){ var l = lines === 2 ? Math.floor(i / per) : 0, k = i - l * per, cnt = l ? n - per : per, x = xa + w * (k + 0.5 + (lines === 2 && l ? 0.5 : 0)) / (cnt + (lines === 2 && l ? 0 : 0)); var yy = lines === 2 ? y0 + (y1 - y0) * (l ? 0.74 : 0.26) : (y0 + y1) / 2; out.push([Math.min(x, xb - 6), yy]); }
        return { pts: out, sz: lines === 2 ? sz * 0.8 : sz };
      }

      /* ---- the static drawing */
      var ICON = {}, EPI = [], GLU = [];
      function drawStatic(){
        var W = Math.max(300, scene.clientWidth || 600), H = Math.max(420, scene.clientHeight || 560);
        G = geometry(W, H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svgB.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svgM.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var b = [], fs = G.fs;
        // the capillary: blood with an endothelial wall, then the space outside the cell, then the cell
        b.push('<rect class="sg2-blood" x="0" y="0" width="' + W + '" height="' + G.blood[1] + '" fill="url(#sg2-blood)"/><path class="sg2-endo" d="M0 ' + n1(G.blood[1]) + 'H' + W + '"/>');
        b.push('<rect class="sg2-cyto" x="0" y="' + n1(G.mem[0]) + '" width="' + W + '" height="' + n1(H - G.mem[0]) + '" fill="url(#sg2-cyto)"/>');
        // the lipid bilayer: two rows of heads with tails between
        var step = G.phone ? 7 : 8, m0 = G.mem[0], m1 = G.mem[1], mh = m1 - m0, mid = mh / 2;
        b.push('<defs><pattern id="sg2-bilayer" patternUnits="userSpaceOnUse" x="0" y="' + n1(m0) + '" width="' + step + '" height="' + n1(mh) + '"><path class="sg2-tails" d="M1.6 6V' + n1(mid - 1) + 'M3.6 6V' + n1(mid - 1) + 'M1.6 ' + n1(mh - 6) + 'V' + n1(mid + 1) + 'M3.6 ' + n1(mh - 6) + 'V' + n1(mid + 1) + '"/><circle class="sg2-heads" cx="2.6" cy="3" r="2.6"/><circle class="sg2-heads" cx="2.6" cy="' + n1(mh - 3) + '" r="2.6"/></pattern></defs>');
        b.push('<rect x="0" y="' + n1(m0) + '" width="' + W + '" height="' + n1(mh) + '" fill="url(#sg2-bilayer)"/>');
        // glycogen at the bottom left, and the way out to the blood on the right
        var gr = G.rows.rate, gy = (gr.y0 + gr.y1) / 2, gx = G.x0 + (G.phone ? 26 : 40);
        G.glyc = [gx, gy];
        var gl = ''; for(var i = 0; i < 9; i++){ var a = i * 40 * Math.PI / 180, rr = i ? (G.phone ? 12 : 16) : 0; gl += hexAt(gx + rr * Math.cos(a), gy + rr * Math.sin(a), G.phone ? 4.4 : 5.6); }
        b.push('<path class="sg2-glyc" d="' + gl + '"/>');
        b.push('<path class="sg2-out" d="M' + n1(G.x1 - 4) + ' ' + n1(gy - 14) + 'l10 14l-10 14"/>');
        PT.back.innerHTML = b.join('');
        // red blood cells and epinephrine in the capillary
        PT.rbc.innerHTML = '';
        var nR = Math.max(5, Math.round(W / 70));
        for(i = 0; i < nR; i++) PT.rbc.appendChild(mk('ellipse', 'sg2-rbcell', { cx: n1((i + 0.3) * W / nR), cy: n1(G.blood[1] * (0.3 + 0.45 * ((i * 0.37) % 1))), rx: G.phone ? 13 : 16, ry: G.phone ? 6 : 7.5 }));
        PT.epi.innerHTML = ''; EPI = []; var bx = G.x0 + G.bLab + 14, by = 2 * G.fs + 32;
        for(i = 0; i < 16; i++){ var ex = ((i * 0.618) % 1) * W, ey = G.blood[1] * (0.22 + 0.6 * ((i * 0.41) % 1)); if(ex < bx && ey < by) ex = bx + ex * (W - bx - G.x0) / W; var ep = PT.epi.appendChild(mk('path', 'sg2-epimol', { d: 'M0 -5L4.5 0L0 5L-4.5 0Z', transform: 'translate(' + n1(ex) + ' ' + n1(ey) + ')' })); ep.style.opacity = '0'; EPI.push({ el: ep, on: 0 }); }
        buildMols(); labels(); placeControls();
        if(cue.active()) setTimeout(function(){ cue.place(); }, 0);
      }
      function hexAt(cx, cy, r){ var d = ''; for(var i = 0; i < 6; i++){ var a = Math.PI / 6 + i * Math.PI / 3; d += (i ? 'L' : 'M') + n1(cx + r * Math.cos(a)) + ' ' + n1(cy + r * Math.sin(a)); } return d + 'Z'; }
      /* one element per drawn molecule; which of them light up first is a fixed shuffle (so it never reads as a bar) */
      function buildMols(){
        PT.mols.innerHTML = ''; ICON = {};
        var nR = P.Rtot / 100, nAC = P.ACtot / 500, xa = G.x0 + 6, xb = G.x1 - 6, m0 = G.mem[0], m1 = G.mem[1];
        // the membrane: receptors and adenylyl cyclases side by side
        var nM = nR + nAC, wM = (xb - xa) / nM;
        ICON.R = []; ICON.AC = [];
        for(var i = 0; i < nM; i++){
          var x = xa + wM * (i + 0.5), isR = i % 2 === 0, el;
          if(isR){ el = PT.mols.appendChild(mk('g', 'sg2-rec')); var rw = Math.min(G.phone ? 9 : 12, wM * 0.5); el.innerHTML = '<rect class="sg2-recb" x="' + n1(-rw / 2) + '" y="' + n1(m0 - 7) + '" width="' + n1(rw) + '" height="' + n1(m1 - m0 + 12) + '" rx="' + n1(rw / 2) + '"/><path class="sg2-repi" d="M0 ' + n1(m0 - 16) + 'l4.5 5l-4.5 5l-4.5 -5Z"/><path class="sg2-rant" d="M-5 ' + n1(m0 - 15) + 'h10v6h-10Z"/>'; el.setAttribute('transform', 'translate(' + n1(x) + ' 0)'); ICON.R.push(el); }
          else { el = PT.mols.appendChild(mk('g', 'sg2-ac')); var aw = Math.min(G.phone ? 14 : 20, wM * 0.75); el.innerHTML = '<rect class="sg2-acb" x="' + n1(-aw / 2) + '" y="' + n1(m0 - 3) + '" width="' + n1(aw) + '" height="' + n1(m1 - m0 + 10) + '" rx="5"/><circle class="sg2-acg" cy="' + n1(m1 + 6) + '" r="' + n1(aw * 0.32) + '"/>'; el.setAttribute('transform', 'translate(' + n1(x) + ' 0)'); ICON.AC.push(el); }
        }
        ICON.Rp = perm(nR, 11); ICON.ACp = perm(nAC, 12); ICON.Rr = rank(ICON.Rp); ICON.ACr = rank(ICON.ACp);
        // the rows under the membrane
        ROWS.forEach(function(r, ri){
          if(r.id === 'R' || r.id === 'AC') return;
          var n = r.total ? P[r.total] / r.scale : r.max, row = G.rows[r.id], ax = r.id === 'rate' ? G.glyc[0] + (G.phone ? 34 : 48) : xa, bx = r.id === 'cAMP' ? xb - (G.phone ? 84 : 110) : xb;
          var sl = slotsOf(n, row.y0, row.y1, ax, bx);
          ICON[r.id] = []; ICON[r.id + 'p'] = perm(n, 20 + ri); ICON[r.id + 'r'] = rank(ICON[r.id + 'p']); ICON[r.id + 'sz'] = sl.sz;
          if(r.id === 'rate'){ ICON.rate = []; GLU = []; for(var k = 0; k < n; k++){ var ge = PT.glu.appendChild(mk('path', 'sg2-glucose', { d: hexAt(0, 0, G.phone ? 4.6 : 6) })); GLU.push({ el: ge, ph: k / n, on: 0 }); } PT.glu.innerHTML = ''; GLU.forEach(function(q){ PT.glu.appendChild(q.el); }); return; }
          sl.pts.forEach(function(p, k){ var el = PT.mols.appendChild(mk('g', 'sg2-m is-' + r.id)); el.innerHTML = molSvg(r.id, sl.sz); el.setAttribute('transform', 'translate(' + n1(p[0]) + ' ' + n1(p[1]) + ')'); ICON[r.id].push(el); });
        });
        // phosphodiesterase: two at the end of the cAMP row (they break cAMP down)
        ICON.pde = [];
        var cr = G.rows.cAMP, pz = G.phone ? 10 : 13;
        G.pdel = PT.mols.appendChild(mk('text', 'sg2-pdel', { x: n1(xb - (G.phone ? 50 : 66)), y: n1((cr.y0 + cr.y1) / 2 + G.fs * 0.35), 'text-anchor': 'end', style: 'font-size:' + G.fs + 'px' })); G.pdel.textContent = 'PDE';
        for(var q = 0; q < 2; q++){ var pe = PT.mols.appendChild(mk('g', 'sg2-pde')); pe.innerHTML = '<path class="sg2-pdeb" d="M' + n1(pz) + ' ' + n1(-pz * 0.55) + 'A' + n1(pz) + ' ' + n1(pz) + ' 0 1 0 ' + n1(pz) + ' ' + n1(pz * 0.55) + 'L0 0Z"/>'; pe.setAttribute('transform', 'translate(' + n1(xb - (G.phone ? 26 : 38) + q * (G.phone ? 18 : 24)) + ' ' + n1((cr.y0 + cr.y1) / 2 + (q ? 6 : -6)) + ')'); ICON.pde.push(pe); }
        V.drawnKey = ''; V.lit = {};
      }
      function rank(order){ var r = []; order.forEach(function(v, k){ r[v] = k; }); return r; }
      function molSvg(id, s){
        var h = s / 2;
        if(id === 'G') return '<circle class="sg2-ga" cx="' + n1(-h * 0.3) + '" r="' + n1(h * 0.62) + '"/><circle class="sg2-gb" cx="' + n1(h * 0.52) + '" cy="' + n1(-h * 0.3) + '" r="' + n1(h * 0.36) + '"/><circle class="sg2-gg" cx="' + n1(h * 0.56) + '" cy="' + n1(h * 0.36) + '" r="' + n1(h * 0.28) + '"/><circle class="sg2-gtp" cx="' + n1(-h * 0.3) + '" r="' + n1(h * 0.24) + '"/>';
        if(id === 'cAMP'){ var d = ''; for(var i = 0; i < 5; i++){ var a = -Math.PI / 2 + i * 2 * Math.PI / 5; d += (i ? 'L' : 'M') + n1(h * 0.62 * Math.cos(a)) + ' ' + n1(h * 0.62 * Math.sin(a)); } return '<path class="sg2-camp" d="' + d + 'Z"/>'; }
        if(id === 'PKA') return '<rect class="sg2-pkr" x="' + n1(-h * 0.85) + '" y="' + n1(-h * 0.85) + '" width="' + n1(h * 0.8) + '" height="' + n1(h * 1.7) + '" rx="' + n1(h * 0.3) + '"/><g class="sg2-pkc"><circle cx="' + n1(h * 0.42) + '" cy="' + n1(-h * 0.42) + '" r="' + n1(h * 0.4) + '"/><circle cx="' + n1(h * 0.42) + '" cy="' + n1(h * 0.42) + '" r="' + n1(h * 0.4) + '"/></g>';
        return '<ellipse class="sg2-enz" rx="' + n1(h * 0.82) + '" ry="' + n1(h * 0.62) + '"/><circle class="sg2-p" cx="' + n1(h * 0.62) + '" cy="' + n1(-h * 0.5) + '" r="' + n1(h * 0.34) + '"/>';
      }
      /* the words on the picture: a line over each row (its name, what one drawn molecule stands for, the count and,
         for an enzyme step, how many times the row above) */
      function eachText(id){ var sc = scaleOf(id), n = fmt(sc) + (id === 'rate' ? (G.phone ? '/s' : ' a second') : ''); return (G.phone ? EX.eachShort : (id === 'cAMP' ? EX.eachCamp : EX.eachLong)).replace('{n}', n); }
      function labels(){
        var L = [], fs = G.fs, x0 = G.x0, x1 = G.x1, NAME = EX.rows;
        function line(y, key, extraLeft){
          L.push('<text class="sg2-name" x="' + n1(x0) + '" y="' + n1(y) + '" style="font-size:' + fs + 'px" data-row="' + key + '">' + esc(NAME[key]) + (extraLeft ? '<tspan class="sg2-each" dx="6">' + esc(extraLeft) + '</tspan>' : '') + '</text>');
          L.push('<text class="sg2-count" x="' + n1(x1) + '" y="' + n1(y) + '" text-anchor="end" style="font-size:' + fs + 'px" data-count="' + key + '"></text>');
          L.push('<text class="sg2-chip" y="' + n1(y) + '" text-anchor="end" style="font-size:' + fs + 'px" data-chip="' + key + '"></text>');
        }
        PT.blab.innerHTML = '<text class="sg2-name is-blood" x="' + n1(x0) + '" y="' + n1(G.fs + 6) + '" style="font-size:' + fs + 'px">' + esc(EX.blood) + '</text>' +
          '<text class="sg2-count is-blood" x="' + n1(x0) + '" y="' + n1(2 * G.fs + 16) + '" style="font-size:' + fs + 'px" data-count="L"></text>';
        // the membrane carries two kinds: one line with both (two lines on a phone), each with its count and scale
        var memR = '<tspan class="is-R">' + esc(NAME.R) + '</tspan><tspan class="sg2-count" dx="5" data-count="R"></tspan><tspan class="sg2-each" dx="6">' + esc(eachText('R')) + '</tspan>',
          memA = '<tspan class="is-AC">' + esc(NAME.AC) + '</tspan><tspan class="sg2-count" dx="5" data-count="AC"></tspan><tspan class="sg2-each" dx="6">' + esc(eachText('AC')) + '</tspan>';
        if(G.phone){ L.push('<text class="sg2-name" x="' + n1(x0) + '" y="' + n1(G.memLab) + '" style="font-size:' + fs + 'px">' + memR + '</text>'); L.push('<text class="sg2-name" x="' + n1(x0) + '" y="' + n1(G.memLab2) + '" style="font-size:' + fs + 'px">' + memA + '</text>'); }
        else { var wR = tw(NAME.R + ' ' + fmt(P.Rtot) + ' ' + eachText('R'), fs, 800) + 11; L.push('<text class="sg2-name" x="' + n1(x0) + '" y="' + n1(G.memLab) + '" style="font-size:' + fs + 'px">' + memR + '</text>'); L.push('<text class="sg2-name" x="' + n1(x0 + wR + 28) + '" y="' + n1(G.memLab) + '" style="font-size:' + fs + 'px">' + memA + '</text>'); }
        ['G', 'cAMP', 'PKA', 'PhK', 'GP', 'rate'].forEach(function(id){ line(G.rows[id].lab, id, eachText(id)); });
        PT.labs.innerHTML = L.join('');
        G.cnt = {}; [].slice.call(PT.labs.querySelectorAll('[data-count]')).concat([].slice.call(PT.blab.querySelectorAll('[data-count]'))).forEach(function(e){ G.cnt[e.getAttribute('data-count')] = e; });
        G.chip = {}; PT.labs.querySelectorAll('[data-chip]').forEach(function(e){ G.chip[e.getAttribute('data-chip')] = e; });

      }
      function trackX0(){ return Math.max(G.phone ? G.W * 0.38 : G.W * 0.42, G.x0 + G.bLab + (G.phone ? 34 : 44)); }
      function placeControls(){
        if(drop){ drop.el.remove(); drop = null; }
        var k = layer.scale(), y = G.knobY;
        if(S.tab === 'amplify'){
          var xa = trackX0(), xb = G.x1 - (G.phone ? 22 : 40);
          drop = K.drag(layer, { key: 'apbio-sig-epi', label: EX.dropLabel, min: 0, max: DOSES.length - 1, step: 1, value: DOSES.indexOf(S.amplify.L),
            valuetext: function(v){ return DOSES[v] + ' nM epinephrine'; }, track: [xa, y, xb, y], tag: function(v){ return DOSES[v] + ' nM'; }, tagSide: 'up',
            onInput: function(v){ hideCue(true); tourDid('drop'); S.amplify.L = DOSES[v]; S.took = false; G.cnt.L.textContent = EX.epiNow.replace('{n}', DOSES[v]); },
            onEnd: function(){ crossfade(); refHtml(); playFrom(0); } });
        }
        // Wash out on the capillary (Switch off), and the quiet taps on the molecules
        var off = S.tab === 'off', bw = G.phone ? 116 : 150;
        wash.hidden = !off;
        if(off){ wash.style.left = ((G.x1 - bw) * k) + 'px'; wash.style.top = ((G.blood[1] * 0.74 - 18) * k) + 'px'; wash.style.width = bw * k + 'px'; wash.style.height = 36 * k + 'px'; wash.textContent = S.off.washed ? EX.washBack : EX.wash; wash.setAttribute('aria-pressed', String(S.off.washed)); wash.setAttribute('aria-label', S.off.washed ? EX.washBackLabel : EX.washLabel); }
        var part = (G.x1 - G.x0) * (G.phone ? 0.42 : 0.3);
        var boxes = { R: [G.x1 - part, G.mem[0] - 5, part, G.mem[1] - G.mem[0] + 11], G: [G.x0, G.rows.G.y0 - 3, part, G.rows.G.y1 - G.rows.G.y0 + 6],
          pde: [G.x1 - (G.phone ? 90 : 116), G.rows.cAMP.y0 - 4, G.phone ? 90 : 116, G.rows.cAMP.y1 - G.rows.cAMP.y0 + 8], PKA: [G.x0, G.rows.PKA.y0 - 3, part, G.rows.PKA.y1 - G.rows.PKA.y0 + 6] };
        ['R', 'G', 'pde', 'PKA'].forEach(function(id){
          var b = taps[id]; b.hidden = !off; if(!off) return;
          b.__t.place(boxes[id]);
          var x = S.off, st = id === 'R' ? x.antagonist : id === 'G' ? x.gprotein : id === 'pde' ? x.pde : x.pka;
          b.setAttribute('aria-pressed', String(id === 'G' ? st !== 'normal' : !!st));
          b.setAttribute('aria-label', EX.tapLabel[id][id === 'G' ? GCYC.indexOf(st) : st ? 1 : 0]);
        });
        mend.hidden = !blocked();
        if(!mend.hidden){ mend.style.right = 'auto'; mend.style.left = Math.max(G.x0 * k, (G.x1 - bw) * k - (mend.offsetWidth || 96) - 10) + 'px'; mend.style.top = ((G.blood[1] * 0.74 - 18) * k + (mend.offsetHeight ? (36 * k - mend.offsetHeight) / 2 : 0)) + 'px'; }
        marks();
      }
      /* a drug's mark: a red name beside the molecule it acts on */
      function marks(){
        var x = S.off, L = [], fs = G.fs;
        if(S.tab === 'off'){
          // on the row's own line, after its name
          var bt = function(row, txt){ var r = G.rows[row], ne = PT.labs.querySelector('[data-row="' + row + '"]'), w = ne && ne.getBBox ? ne.getBBox().width : tw(EX.rows[row], fs); L.push('<text class="sg2-drug" x="' + n1(G.x0 + w + 10) + '" y="' + n1(r.lab) + '" style="font-size:' + fs + 'px">' + esc(txt) + '</text>'); };
          if(x.antagonist) L.push('<text class="sg2-drug" x="' + n1(G.x1) + '" y="' + n1(G.memLab) + '" text-anchor="end" style="font-size:' + fs + 'px">' + esc(EX.drug.antagonist) + '</text>');
          if(x.gprotein !== 'normal') bt('G', EX.drug['g' + x.gprotein]);
          // the PDE label itself says it is blocked
          if(x.pka) bt('PKA', EX.drug.pka);
        }
        PT.marks.innerHTML = L.join('');
        if(G.pdel){ var pb = S.tab === 'off' && x.pde; G.pdel.textContent = pb ? EX.drug.pde : 'PDE'; G.pdel.classList.toggle('is-bad', pb); }
        scene.classList.toggle('is-ant', S.tab === 'off' && x.antagonist); scene.classList.toggle('is-pdeoff', S.tab === 'off' && x.pde); scene.classList.toggle('is-pkaoff', S.tab === 'off' && x.pka);
        scene.classList.toggle('is-gon', S.tab === 'off' && x.gprotein === 'on'); scene.classList.toggle('is-goff', S.tab === 'off' && x.gprotein === 'off');
      }

      /* ---- one frame: the counts at the clock's second, the molecules lit to match, glucose and blood moving */
      var V = { lastTs: 0 }, raf = 0;
      function frame(ts0){
        raf = 0;
        if(!G || S.mode !== 'explore' || stage.hidden) return;
        var dt = V.lastTs ? Math.min(0.1, (ts0 - V.lastTs) / 1000) : 0; V.lastTs = ts0;
        var rm = K.reduced(), ts = TS(), o = at(ts.t), d = drawnOf(o), x = TS();
        var Lnow = S.tab === 'off' && x.washed && ts.t >= TOFF ? 0 : x.L;
        // light the molecules: the first d[id] of the row's fixed shuffle; a row whose drawn count did not change is not
        // touched at all (during a replay most rows hold still from one frame to the next)
        var playing = player.playing(); if(V.playCls !== playing){ V.playCls = playing; scene.classList.toggle('is-playing', playing); }
        function light(id){ var n = d[id]; if(V.lit[id] === n) return; V.lit[id] = n; var rk = ICON[id + 'r']; ICON[id].forEach(function(el, i){ var on = rk[i] < n; if(el.classList.contains('is-on') !== on) el.classList.toggle('is-on', on); }); }
        ['R', 'AC', 'G', 'cAMP', 'PKA', 'PhK', 'GP'].forEach(light);
        // glucose leaving: exactly d.rate hexagons travel from glycogen to the blood at any moment
        var gy = G.glyc[1], gx0 = G.glyc[0] + (G.phone ? 20 : 26), gx1 = G.x1 - 10, nOn = 0;
        GLU.forEach(function(q, i){
          var want = i < d.rate ? 1 : 0; q.on = rm ? want : clamp(q.on + (want ? 1 : -1) * dt * 4, 0, 1);
          if(!rm) q.ph = (q.ph + dt * 0.22) % 1;
          var px = gx0 + (gx1 - gx0) * q.ph, py = gy + Math.sin(q.ph * 9 + i) * (G.phone ? 6 : 9);
          var tr = 'translate(' + n1(px) + ' ' + n1(py) + ')'; if(q.tr !== tr){ q.el.setAttribute('transform', tr); q.tr = tr; }
          var op = n1(q.on); if(q.op !== op){ q.el.style.opacity = op; q.op = op; }
          if(q.on > 0.5) nOn++;
        });
        // epinephrine in the blood: as many molecules as the dose gives (a saturating picture: 16 at 200 nM), fading in
        // and out when it changes (the blood cells stand still: only what changes moves)
        var nE = Lnow ? Math.max(1, Math.round(16 * Lnow / (Lnow + 20))) : 0;
        EPI.forEach(function(q, i){ var want = i < nE ? 1 : 0, was = q.on; q.on = rm ? want : clamp(q.on + (want ? 1 : -1) * dt * 3, 0, 1); if(q.on !== was || !q.painted){ q.el.style.opacity = n1(q.on); q.painted = true; } });
        // the counts on the picture
        var key = [o.R, o.AC, o.G, o.cAMP, o.PKA, o.PhK, o.GP, o.rate, Lnow].map(fmt).join('|') + (S.tab === 'off' && S.off.washed && ts.t >= TOFF ? 'lag' : '');
        if(key !== V.drawnKey){
          V.drawnKey = key;
          var set = function(k, t){ var e = G.cnt[k]; if(e) setTxt(e, t); };
          set('L', Lnow ? EX.epiNow.replace('{n}', Lnow) : (S.tab === 'off' && x.washed && ts.t >= TOFF ? EX.epiGone : EX.epiNone));
          set('R', fmt(o.R)); set('AC', fmt(o.AC)); set('G', fmt(o.G)); set('cAMP', fmt(o.cAMP)); set('PKA', fmt(o.PKA)); set('PhK', fmt(o.PhK)); set('GP', fmt(o.GP)); set('rate', (G.phone ? EX.perSshort : EX.perS).replace('{n}', fmt(o.rate)));
          chips(o);
        }
        V.drawn = { t: ts.t, o: o, d: d, glu: nOn };
        words(o);
        var moving = player.playing() || !rm;
        if(moving) raf = requestAnimationFrame(frame);
      }
      /* how many times the row above (from the counts shown, rounded): only where an enzyme multiplies the signal */
      var TW = {};
      function chips(o){
        // after a washout the rows lag one another, so a ratio no longer measures amplification: no × then
        var lag = S.tab === 'off' && S.off.washed && S.off.t >= TOFF;
        var r = function(a, b){ return !lag && b >= 0.5 && a >= 0.5 ? a / b : null; }, list = { G: r(o.G, o.R), cAMP: r(o.cAMP, o.AC), PhK: r(o.PhK, o.PKA), GP: r(o.GP, o.PhK), rate: r(o.rate, o.GP) };
        Object.keys(G.chip).forEach(function(k){
          var e = G.chip[k], v = list[k], t = v == null || v < 1.5 ? '' : '\u00d7' + (v < 10 ? v.toFixed(1) : fmt(Number(v.toPrecision(2))));
          setTxt(e, t);
          var cnt = G.cnt[k]; if(cnt && t){ var ct = cnt.textContent, w = TW[ct] || (TW[ct] = tw(ct, G.fs, 900)), xs = n1(G.x1 - w - 8); if(e.getAttribute('x') !== xs) e.setAttribute('x', xs); }
        });
      }
      function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
      function stopLoop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } V.lastTs = 0; }

      /* ---- the cause line, from the counts shown */
      var lastKey = '', lastShape = '';
      function words(o){
        var ts = TS(), x = TS(), W = EX.words, parts;
        if(S.took && ts.t >= TMAX - 0.5 && !player.playing()){ if(lastKey !== 'take' + S.tab){ cause.take(EX.takeaway[S.tab]); lastKey = 'take' + S.tab; lastShape = ''; } return; }
        var nums = [{ t: W.rec.replace('{n}', fmt(o.R)), role: 'rec' }, { t: W.camp.replace('{n}', fmt(o.cAMP)), role: 'camp' }, { t: W.glu.replace('{n}', fmt(o.rate)), role: 'glu' }];
        if(S.tab === 'amplify'){
          if(!x.L) parts = [{ t: W.none, role: 'ink' }, { t: W.empty, role: 'rec' }, { t: W.rest, role: 'glu' }];
          else if(ts.t < 4) parts = [{ t: W.binding, role: 'epi' }, { t: W.gOn, role: 'g' }, { t: W.soon, role: 'ink' }];
          else parts = nums;
        } else {
          var after = x.washed ? ts.t - TOFF : -1;
          if(x.gprotein === 'off') parts = [{ t: W.gLockedOff, role: 'bad' }, { t: W.noCamp, role: 'camp' }, { t: W.rest, role: 'glu' }];
          else if(after >= 0 && x.gprotein === 'on') parts = [{ t: W.gLockedOn, role: 'bad' }, { t: W.staysOn, role: 'g' }, { t: W.glu.replace('{n}', fmt(o.rate)), role: 'glu' }];
          else if(after < 0){ parts = x.pka ? [{ t: W.pkaBlocked, role: 'bad' }, { t: W.noCascade, role: 'enz' }, { t: W.glu.replace('{n}', fmt(o.rate)), role: 'glu' }] : x.antagonist ? [{ t: W.antagonist, role: 'bad' }, nums[0], nums[2]] : (ts.t < 4 ? [{ t: W.binding, role: 'epi' }, { t: W.gOn, role: 'g' }, { t: W.soon, role: 'ink' }] : nums); }
          else if(after < 8) parts = [{ t: W.washed, role: 'epi' }, { t: W.leaves, role: 'rec' }, { t: W.gtp, role: 'g' }];
          else if(x.pde && o.cAMP > 3 * M.signal.basal(P).C) parts = [{ t: W.pdeBlocked, role: 'bad' }, { t: W.lingers.replace('{n}', fmt(o.cAMP)), role: 'camp' }, { t: W.glu.replace('{n}', fmt(o.rate)), role: 'glu' }];
          else if(o.cAMP > 1.5 * M.signal.basal(P).C) parts = [{ t: W.noG, role: 'g' }, { t: W.pdeEats, role: 'camp' }, { t: W.glu.replace('{n}', fmt(o.rate)), role: 'glu' }];
          else if(o.rate > 2 * P.kGP * M.signal.basal(P).P) parts = [{ t: W.campGone, role: 'camp' }, { t: W.phosphatase, role: 'enz' }, { t: W.glu.replace('{n}', fmt(o.rate)), role: 'glu' }];
          else parts = [{ t: W.allOff, role: 'ink' }, { t: W.rest, role: 'glu' }];
        }
        var key = JSON.stringify(parts);
        if(key === lastKey) return;
        // while a replay plays, the line's numbers are written at most about seven times a second (an HTML line: each
        // write lays the page out again); paused or settled, at once
        var tn = now(); if(player.playing() && tn - (V.wordsAt || 0) < 140 && key.length && lastShape) return; V.wordsAt = tn;
        lastKey = key;
        // during a replay only the numbers change from frame to frame: write them into the chips already there instead of
        // rebuilding the line (the kit's set() replaces its HTML, a page layout on every frame)
        var shape = parts.map(function(q){ return q.role; }).join('|'), spans = cause.el.classList.contains('is-take') ? [] : cause.el.querySelectorAll('.tk2-cz');
        if(shape === lastShape && spans.length === parts.length){ parts.forEach(function(q, i){ setTxt(spans[i], q.t); }); return; }
        lastShape = shape; cause.set(parts);
      }

      /* ---- the tabs */
      function setTab(v){
        player.stop(); S.tab = v; S.took = false; tabs.value(v); head.purpose(EX.purpose[v]); lastKey = ''; lastShape = '';
        if(v !== 'amplify') hideCue(false); else if(S.mode === 'explore' && !tour.active()) setTimeout(function(){ cue.show(); }, 40);
        drawStatic(); prog.value(TS().t); prog.name(clockName(TS().t)); refHtml(); kick();
      }

      /* ---- the first visit cue and Show me how */
      var cue = K.cue(layer, { key: 'apbio-signal', text: EX.cue.amplify, side: 'below', at: function(){ if(!G || !drop) return [0, 0]; var v = DOSES.indexOf(S.amplify.L) / (DOSES.length - 1), xa = trackX0(), xb = G.x1 - (G.phone ? 22 : 40); return [xa + (xb - xa) * v, G.knobY + 2]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End|Enter| )/.test(e.key)) hideCue(true); }, true);
      var tour = K.tour({ key: 'apbio-signal', label: 'Show me how', steps: [
        { id: 'drop', text: EX.tour.drop, target: function(){ return S.tab === 'amplify' && drop ? drop.el : tabs.el; } },
        { id: 'wash', text: EX.tour.wash, target: function(){ return S.tab === 'off' ? wash : tabs.el; } },
        { id: 'time', text: EX.tour.time, target: function(){ return prog.input; } }] });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ hideCue(false); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(function(){ tour.start(true); }, 60); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec sg2-ref';
      function refHtml(){
        var c = condOf(), sim = simOf(c), t = Math.round(TS().t), a = Sg.at(sim, t);
        var html = '<p class="sg2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">' + esc(EX.ref.now.replace('{t}', t)) + ': ' + esc(settingName()) + '</h3>' +
          T.dataTable(['Step', 'Molecules', EX.ref.each], data.stages.map(function(s){ var r = ROWS.filter(function(q){ return q.id === s.id; })[0]; return [esc(s.name), fmt(a[s.id]), fmt(scaleOf(r.id)) + (s.id === 'rate' ? ' a second' : '')]; }), EX.ref.tableCap) +
          T.plot({ title: EX.ref.plot, x: { label: 'Time', unit: 's', min: 0, max: 300, step: 60 }, y: { label: 'Glucose released', unit: 'million per s', min: 0, max: 4, step: 1 }, curves: [{ points: sim.t.filter(function(_, i){ return i % 5 === 0; }).map(function(tt, k){ return [tt, sim.rate[k * 5] / 1e6]; }), cls: 's1' }] }) +
          '<h3 class="ls-title-l">' + esc(EX.ref.doseTitle) + '</h3>' +
          T.dataTable(['Epinephrine (nM)', 'Bound receptors', 'cAMP', 'Glucose per second'], [0, 1, 10, 100].map(function(L){ var s2 = simOf({ L: L, tOff: 1e9, gprotein: 'normal', antagonist: false, pde: false, pka: false }), b = Sg.at(s2, 300); return [String(L), fmt(b.R), fmt(b.cAMP), fmt(b.rate)]; }), EX.ref.doseCap) +
          '<p class="bt-small">' + EX.ref.note + '</p>';
        ref.innerHTML = html;
      }
      function settingName(){
        var x = TS(); if(S.tab === 'amplify') return x.L + ' nM epinephrine';
        var m = [x.antagonist ? 'antagonist' : '', x.gprotein === 'on' ? 'G protein locked on' : x.gprotein === 'off' ? 'G protein locked off' : '', x.pde ? 'phosphodiesterase inhibitor' : '', x.pka ? 'PKA inhibitor' : ''].filter(Boolean);
        return x.L + ' nM epinephrine' + (x.washed ? ', washed out at 120 s' : '') + (m.length ? ', ' + m.join(', ') : '');
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* ---------------------------------------------------- the two modes */
      function shown(mode){
        S.mode = mode;
        if(mode !== 'explore'){ hideCue(false); player.stop(); stopLoop(); if(tour.active()) tour.stop(); return; }
        setTimeout(function(){ drawStatic(); kick(); if(!tour.active()) cue.show(); }, 30);
      }
      var prac = !!(data.practice && window.ApBioProblems && window.ApBioProblems.generate.sig);
      ctx.kit2 = { stage: stage, ref: ref, questionsLabel: 'Questions', practiceLabel: 'Follow the signal',
        parts: prac ? [{ value: 'practice', label: 'Follow the signal', practice: true }] : [],
        onShow: function(m){ shown(m); } };
      refHtml();
      T.questions(app.querySelector('.bt-qs'), data.questions, data.stimuli, SLUG);
      if(data.frq) T.frq(app, data.frq, SLUG);
      if(prac) T.skillTool(app, { contexts: data.practice.contexts.map(function(c){ return Object.assign({ model: P }, c); }) }, { slug: SLUG, kind: 'sig', stage: sgStage, pickLabel: 'Follow the signal', pickSub: '' });

      /* The practice problem's picture: the cascade's steps as a column of named molecules, the problem's numbers on
         them; a drug is marked on the molecule it acts on. For "off" (Review fixes 2026-12-23, must fix 2) the picture is
         the model's glucose release after the washout (ApBioProblems.sigLeftCurve: the share of the rise left, the very
         numbers the key is read from), with dashed lines at half and a twentieth and the asked time marked. Its y axis
         is in two linear pieces (0 to 10% on the lower 30% of the height) so a twentieth can be told from 3% or 7%. */
      function sgStage(host, stt){
        var x = stt.input, W = Math.max(300, Math.min(720, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 520) - 12)), fs = W < 420 ? 11.5 : 12.5;
        if(x.ask === 'off'){ host.innerHTML = offFigure(x, W, fs); return; }
        var steps = x.ask === 'amp' ? (x.shape === 'top' ? [['hormone', x.n.r + ' bound'], ['G protein', '× ' + x.n.g + ' each'], ['adenylyl cyclase', '1 per G protein'], ['cAMP', x.n.c + ' a second × ' + x.n.s + ' s']] : x.shape === 'bottom' ? [['PKA', String(x.n.a)], ['phosphorylase kinase', '× ' + x.n.k1 + ' each'], ['glycogen phosphorylase', '× ' + x.n.k2 + ' each'], ['glucose 1-phosphate, then glucose', x.n.k3 + ' a second each, ' + x.n.s + ' s']] : [['photon', '1'], ['rhodopsin', '1'], ['transducin', x.n.t + ' a second × ' + x.n.s + ' s'], ['phosphodiesterase', '1 per transducin'], ['cGMP broken down', x.n.h + ' a second each']])
          : [['epinephrine', x.L + ' nM'], ['receptor', ''], ['G protein', ''], ['adenylyl cyclase', ''], ['cAMP', ''], ['PKA', ''], ['kinase cascade', ''], ['glucose', '']];
        var hit = x.ask === 'amp' ? -1 : { antagonist: 1, on: 2, off: 2, pde: 4, pka: 5 }[x.agent];
        // the pills take the width their longest name needs (so the column fills a wide card instead of a sliver)
        var pw = 0; steps.forEach(function(s){ pw = Math.max(pw, tw(s[0], fs, 800)); });
        var rh = W < 420 ? 32 : 36, ph = rh - 8, bw = Math.round(Math.min(W * 0.55, Math.max(W * 0.36, pw + 28))), H = steps.length * rh + 22, out = [];
        steps.forEach(function(s, i){
          var y = 14 + i * rh, cy = y + ph / 2, cls = 'sgp-step' + (i === hit ? ' is-hit' : '');
          out.push('<rect class="' + cls + '" x="10" y="' + y + '" width="' + bw + '" height="' + ph + '" rx="8"/><text class="sgp-t" x="22" y="' + n1(cy) + '" style="font-size:' + fs + 'px">' + esc(s[0]) + '</text>');
          if(s[1]) out.push('<text class="sgp-n" x="' + (bw + 22) + '" y="' + n1(cy) + '" style="font-size:' + fs + 'px">' + esc(s[1]) + '</text>');
          if(i === hit) out.push('<text class="sgp-drug" x="' + (bw + 22) + '" y="' + n1(cy) + '" style="font-size:' + fs + 'px">' + esc(EX.pracDrug[x.agent]) + '</text>');
          if(i < steps.length - 1) out.push('<path class="sgp-ar" d="M' + (Math.round(bw / 2) + 10) + ' ' + (y + ph) + 'v8"/>');
        });
        host.innerHTML = '<figure class="sgp"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label) + '">' + out.join('') + '</svg></figure>';
      }
      function offFigure(x, W, fs){
        var PB = window.ApBioProblems, cv = PB.sigLeftCurve(x.model || P, x.L, x.agent), F2 = EX.pracCurve;
        var H = Math.round(Math.max(270, Math.min(340, W * 0.52))), l = Math.round(tw(F2.yTicks[4], fs, 700)) + 18, r = Math.round(Math.max(tw(F2.half, fs, 800), tw(F2.twentieth, fs, 800))) + 18, t = fs * 5 + 30, b = fs * 2 + 22;
        var pw = W - l - r, ph = H - t - b;
        function X(s){ return l + pw * s / 180; }
        function Y(f){ f = clamp(f, 0, 1); return t + ph * (1 - (f <= 0.1 ? f / 0.1 * 0.3 : 0.3 + (f - 0.1) / 0.9 * 0.7)); }
        var o = [];
        o.push('<text class="sgp-t" x="0" y="' + n1(fs) + '" style="font-size:' + fs + 'px">' + esc(F2.title) + '</text>');
        // the title's second and third lines start at the left edge, so they fit a phone
        o.push('<text class="sgp-n" x="0" y="' + n1(2 * fs + 6) + '" style="font-size:' + fs + 'px">' + esc(F2.sub.replace('{L}', x.L)) + '</text>');
        o.push('<text class="sgp-n" x="0" y="' + n1(3 * fs + 12) + '" style="font-size:' + fs + 'px">' + esc(F2.model) + (x.agent ? ' · <tspan class="sgp-drug">' + esc(EX.pracDrug[x.agent]) + '</tspan>' : '') + '</text>');
        // axes, ticks and the two guide lines
        [0, 0.05, 0.1, 0.5, 1].forEach(function(f, i){ var y = Y(f); o.push('<path class="sgp-grid' + (f === 0.5 || f === 0.05 ? ' is-guide' : '') + '" d="M' + l + ' ' + n1(y) + 'H' + (l + pw) + '"/><text class="sgp-n" x="' + (l - 6) + '" y="' + n1(y) + '" text-anchor="end" style="font-size:' + fs + 'px">' + esc(F2.yTicks[i]) + '</text>'); });
        o.push('<text class="sgp-guide" x="' + (l + pw + 6) + '" y="' + n1(Y(0.5)) + '" style="font-size:' + fs + 'px">' + esc(F2.half) + '</text><text class="sgp-guide" x="' + (l + pw + 6) + '" y="' + n1(Y(0.05)) + '" style="font-size:' + fs + 'px">' + esc(F2.twentieth) + '</text>');
        for(var s = 0; s <= 180; s += 30) o.push('<path class="sgp-ax" d="M' + n1(X(s)) + ' ' + (t + ph) + 'v5"/><text class="sgp-n" x="' + n1(X(s)) + '" y="' + n1(t + ph + fs) + '" dy="4" text-anchor="middle" style="font-size:' + fs + 'px">' + s + '</text>');
        o.push('<path class="sgp-ax" d="M' + l + ' ' + t + 'V' + (t + ph) + 'H' + (l + pw) + '"/>');
        o.push('<text class="sgp-n" x="' + n1(l + pw / 2) + '" y="' + (H - 4) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(F2.x) + '</text>');
        // the curve and the asked time
        var d = ''; cv.forEach(function(f, k){ d += (k ? 'L' : 'M') + n1(X(k)) + ' ' + n1(Y(f)); });
        o.push('<path class="sgp-curve" d="' + d + '"/>');
        var mx = X(x.dt), my = Y(cv[x.dt]);
        o.push('<path class="sgp-at" d="M' + n1(mx) + ' ' + n1(t) + 'V' + (t + ph) + '"/><circle class="sgp-dot" cx="' + n1(mx) + '" cy="' + n1(my) + '" r="5.5"/>');
        var lab = F2.at.replace('{n}', x.dt), lw = tw(lab, fs, 800), lx = clamp(mx, l + lw / 2 + 2, l + pw - lw / 2 - 2);
        o.push('<text class="sgp-atl" x="' + n1(lx) + '" y="' + n1(t - 12) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(lab) + '</text>');
        return '<figure class="sgp is-curve"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label + '. ' + F2.title) + '" data-dt="' + x.dt + '">' + o.join('') + '</svg></figure>';
      }

      // test hooks (scripts/tools-v2/bio-signal-sweep.mjs reads the drawn state through them)
      window.__sg = { S: S, V: V, setTab: setTab, block: block, at: at, drawnOf: drawnOf, prog: prog, player: player, cause: cause, ROWS: ROWS,
        setL: function(L){ S.amplify.L = L; if(drop) drop.value(DOSES.indexOf(L)); refHtml(); },
        wash: function(on){ S.off.washed = on; drawStatic(); refHtml(); },
        setT: function(t){ player.stop(); TS().t = t; prog.value(t); prog.name(clockName(t)); kick(); },
        G: function(){ return G; }, busy: function(){ return player.playing() || GLU.some(function(q, i){ var want = i < (V.drawn ? V.drawn.d.rate : 0); return want ? q.on < 1 : q.on > 0; }); } };
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shown('explore'); }
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(S.mode === 'explore' && scene.clientWidth){ drawStatic(); kick(); } }, 60); }).observe(scene); }
      else window.addEventListener('resize', function(){ drawStatic(); });
      setTimeout(function(){ drawStatic(); kick(); }, 0);
      document.addEventListener('visibilitychange', function(){ if(document.hidden){ player.stop(); stopLoop(); } else if(S.mode === 'explore') kick(); });
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = (window.ApBioBase || '../') + 'assets/tools/signal-transduction-amplification.css'; document.head.appendChild(l2);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
