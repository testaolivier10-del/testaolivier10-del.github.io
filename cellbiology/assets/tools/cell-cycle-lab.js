/* Cell Cycle Lab (cellbiology/tools/cell-cycle-lab.html): docs/tools-v2-cell-cycle-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: cyclin builds up until it throws a switch, and checkpoints can hold the switch.
   A cell goes round a ring road with three gates. The large cell in the middle is the same cell, close up; the panel beside it
   shows its CDK1 (twelve of them) pairing with cyclin B, blocked by Wee1, freed by Cdc25, and a graph that runs with it.

   S.st = { set, s, p, fr, old, T0 }: what is set, the cell now, one step before, the steps of this cycle (for dragging back) and of
   the last one (for the graph). Everything drawn reads S.st, so the picture, the gates, the graph and the cause line agree.
   A only eases what is drawn. Model: CelMath.cellCycleLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.cellCycleLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, NAME = 'cell-cycle-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function sm(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var IC = { dna: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l6 6M13 13l6 6"/><path d="M14 4l-2 5M20 10l-5 2M4 14l5-2M10 20l2-5" stroke-width="1.9"/></svg>',
    loose: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M13 4c3 5 3 11 0 16M20 4c-3 5-3 11 0 16"/><path d="M2 12h3M8 12h2" stroke-width="2"/></svg>' };

  /* One color per idea. a light, b mid, c deep. */
  var CO = { cyc: ['#CFE4F2', '#6FA9CE', '#1F5C85'], off: ['#F1EEE6', '#C9C3B6', '#6F685A'], on: ['#FFE9A8', '#EDAE2E', '#8A5A00'], P: ['#F59A80', '#C6401F', '#7C2008'], apc: ['#BFE5D0', '#3F9B70', '#1D5E42'], wee: ['#F1C3CE', '#B9476A', '#7A2340'], cdc: ['#BDE7E7', '#2C97A0', '#0F5A62'], p53: ['#F3C6E2', '#B84291', '#74205A'], dead: ['#E3E3E0', '#A9ABA8', '#5F6462'] };
  var DNA = [['#7A56BE', '#4B2F85'], ['#A07BD6', '#6A48A6'], ['#6A5FC9', '#3D358C'], ['#B06CC4', '#76388A']];
  var C = {
    light: { b0: '#E6F1F6', b1: '#C9DEE8', lab: '#0B1B33', halo: 'rgba(255,255,255,.9)', road: '#5F7382', road2: '#46596A', line: '#DDE7ED', c0: '#FFFBF0', c1: '#F6E7C6', c2: '#EACF9A', mem: '#B08443', mem2: '#7A5520', nu0: '#EEF1FA', nu1: '#D5DCEF', nuS: '#7C89B5', panel: '#FFF9EC', panel2: '#F6E8CB', pS: '#C3A877', org: '#C98A5C', org2: '#9A5D34', chart: '#FFFFFF', tick: '#5B6B78', cyc: '#1F5C85', on: '#A86A00', stop: '#B8330F', ok: '#1F6B49', mut: '#4A5863' },
    dark: { b0: '#1B313C', b1: '#13242D', lab: '#F6F3EA', halo: 'rgba(10,18,24,.88)', road: '#5B7080', road2: '#3E5160', line: '#C6D3DB', c0: '#6B5B3C', c1: '#54472E', c2: '#3F3521', mem: '#C79C58', mem2: '#E0BD80', nu0: '#4A5275', nu1: '#363D5C', nuS: '#97A3CC', panel: '#2B2619', panel2: '#221E14', pS: '#7C6A45', org: '#A06B43', org2: '#D19A6C', chart: '#16232C', tick: '#A9BAC5', cyc: '#8CC4E8', on: '#F2BC4B', stop: '#FF9A7A', ok: '#8FD9B2', mut: '#C3CDD3' }
  }, P = C.light;
  var DN = 4; // chromosomes drawn

  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, k){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, r * 0.13); c.strokeStyle = k[2]; c.stroke(); }
  function lump(c, x, y, r, k, seed, bite){ // a folded protein; bite: [angle, half width] of a cleft
    var n = 48, i; c.beginPath(); for(i = 0; i <= n; i++){ var a = i / n * 2 * PI, q = r * (1 + 0.07 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + seed * 2.3)); if(bite){ var d = Math.abs(((a - bite[0] + 3 * PI) % (2 * PI)) - PI); if(d < bite[1]) q *= mix(0.36, 1, Math.pow(d / bite[1], 0.8)); } c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a) * 0.92); } c.closePath();
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fill(); c.lineJoin = 'round'; c.lineWidth = Math.max(1.3, r * 0.07); c.strokeStyle = k[2]; c.stroke();
  }

  T.mount(NAME, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(set, cell){ var b = cell || X.birth(); return { set: set || X.set0(), s: b, p: b, fr: [b], old: [], T0: 0, n: cell ? 1 : 0, play: true, wait: 0 }; }
    var EX = { gates: fresh(), parts: fresh() }, tab = 'gates', S = { mode: 'explore', q: null, st: EX.gates }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {};

    /* ---- the stage */
    var stage = el('div', 'cc-stage'), WHY = { gates: 'Cyclin builds up until it trips a switch. Checkpoints can hold it', parts: 'Each part of the switch has one job' };
    var head = K.head({ purpose: WHY.gates, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to change', big: true, value: 'gates', items: [{ value: 'gates', label: 'Test the checkpoints', short: 'Checkpoints' }, { value: 'parts', label: 'Break a part' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'cc-scene', '<svg class="cc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'cc-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the cell does this' }), why = el('div', 'cc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'cc-bar cc-run'), acts = el('div', 'cc-bar cc-do'); layer.el.appendChild(bar); layer.el.appendChild(acts);
    function mk(cls, html, fn){ var b = el('button', 'cc-b' + (cls ? ' ' + cls : ''), html); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bP = mk('', '', function(){ if(K.reduced()){ nextStage(); return; } S.st.play = !S.st.play; if(S.st.play) S.st.wait = 0; syncBtns(); run(); });
    var bR = mk('is-ic', K.icon('again'), function(){ restart(); }); bR.setAttribute('aria-label', 'Start again with a healthy cell'); bR.title = bR.getAttribute('aria-label');
    var bD = mk('is-dna', '', function(){ first(); var q = S.st.set; touch(function(){ q.brk = !q.brk; }); if(q.brk) A.spark = 1; tour.did('dna'); T.event('cellbiology-tool-set', { tool: NAME, what: 'dna' }); });
    var bL = mk('is-dna', '', function(){ first(); var q = S.st.set; touch(function(){ q.loose = !q.loose; }); tour.did('loose'); T.event('cellbiology-tool-set', { tool: NAME, what: 'loose' }); });
    bar.appendChild(bP); bar.appendChild(bR); acts.appendChild(bD); acts.appendChild(bL);
    var hd = K.handle(layer, { key: 'cel-cc-cell', label: 'Where the cell is in its cycle', min: 0, max: 359, step: 1, value: 0, quiet: true, chip: false, at: function(v){ return G && G.R ? at(v, G.Rm) : [NaN, NaN]; }, dir: function(v){ return v; },
      pick: function(x, y, v){ var a = Math.atan2(x - G.cx, G.cy - y) * 180 / PI, d = ((a - v + 540) % 360 + 360) % 360 - 180; return clamp(Math.round(v + d), 0, 359); },
      keys: function(v, k, big){ var d = big ? 20 : 5; return k === 'ArrowRight' || k === 'ArrowUp' ? v + d : k === 'ArrowLeft' || k === 'ArrowDown' ? v - d : k === 'PageUp' ? v + 40 : k === 'PageDown' ? v - 40 : k === 'Home' ? 0 : k === 'End' ? 359 : null; },
      valuetext: function(){ var g = X.stage(S.st.s, S.st.set), w = X.stop(S.st.s, S.st.set); return g[0] + ', ' + (w ? X.HELD[w].toLowerCase() : g[1]); },
      onStart: function(){ S.drag = true; }, onEnd: function(){ S.drag = false; run(); }, onInput: function(v){ first(); goTo(v); tour.did('drag'); } });
    var tp = {}; X.PARTS.forEach(function(q){ tp[q.id] = K.tap(layer, { key: 'cel-cc-part', label: (q.id === 'cyc' ? 'Make a cyclin B that cannot be destroyed' : 'Break ' + q.name), box: [0, 0, 10, 10], pressed: false, chip: false, onClick: function(){ first(); var o = S.st.set.off; touch(function(){ o[q.id] = !o[q.id]; }); tour.did('part'); T.event('cellbiology-tool-set', { tool: NAME, what: q.id }); } }); });
    function first(){ cue.hide(true); cue2.hide(true); }
    function making(){ return !!S.q && S.q.p.type === 'make' && !S.q.done; }
    function touch(f){ // a change to the cell: what lies ahead is worked out again from here
      var st = S.st; f(); st.wait = 0; if(S.q){ S.q.touched(); if(making()) st.play = false; } if(making()){ st.s = st.p = X.birth(); st.fr = [st.s]; } syncBtns(); words(); if(K.reduced()){ snap(); fade(); } run();
    }
    function restart(){ if(S.q) return; EX[tab] = S.st = fresh(); if(K.reduced()) S.st.play = false; snap(); syncBtns(); words(); fade(); run(); }
    function syncBtns(){
      var q = S.st.set, red = K.reduced(), mkg = making(), lock = mkg ? S.q.p.lock : [], on = !S.q || mkg;
      bar.hidden = !!S.q; acts.hidden = !on; bP.innerHTML = red ? K.icon('play') + '<span>Next step</span>' : K.icon(S.st.play ? 'pause' : 'play') + '<span>' + (S.st.play ? 'Pause' : 'Play') + '</span>'; bP.setAttribute('aria-label', red ? 'Next step' : S.st.play ? 'Pause' : 'Play');
      bD.innerHTML = IC.dna + '<span>' + (q.brk ? 'Mend the DNA' : 'Break the DNA') + '</span>'; bL.innerHTML = IC.loose + '<span>' + (G && G.nar ? (q.loose ? 'Attach it' : 'Leave one loose') : q.loose ? 'Attach the loose one' : 'Leave one loose') + '</span>'; bL.setAttribute('aria-label', q.loose ? 'Attach the loose chromosome' : 'Leave one chromosome loose in mitosis');
      [[bD, q.brk, 'brk'], [bL, q.loose, 'loose']].forEach(function(b){ b[0].classList.toggle('is-set', b[1]); b[0].disabled = lock.indexOf(b[2]) >= 0; });
      X.PARTS.forEach(function(p){ var t = tp[p.id]; t.pressed(q.off[p.id]); t.el.hidden = !(mkg || !S.q && tab === 'parts'); t.el.disabled = lock.indexOf(p.id) >= 0; }); hd.hide(!!S.q);
    }

    /* ================================================================ time */
    function push(st){ st.p = st.s; st.s = X.step(st.s, st.set, X.DT); if(st.s.out >= 1){ var b = X.birth(st.s.size / 2); if(S.q){ st.done = true; st.s = st.p; return; } st.old = st.fr.slice(-650); st.T0 += st.s.t; st.n++; st.s = st.p = b; st.fr = [b]; return; } st.fr.push(st.s); }
    function still(st){ return st.wait > 4.5; } // held, and nothing changes any more
    function advance(st, dt){ st.acc = (st.acc || 0) + dt; while(st.acc >= X.DT){ st.acc -= X.DT; if(st.done || still(st)) continue; push(st); st.wait = X.stop(st.s, st.set) ? st.wait + X.DT : 0; } }
    function goTo(deg){ // drag the cell: back through what happened, or on as far as its gates let it
      var st = S.st, i, n = 0; st.acc = 0; st.wait = 0;
      if(deg <= st.s.deg){ for(i = st.fr.length - 1; i > 0 && st.fr[i].deg > deg; i--); st.fr.length = i + 1; st.s = st.fr[i]; st.p = st.fr[Math.max(0, i - 1)]; }
      else while(st.s.deg < deg && n++ < 1200){ var x = X.step(st.s, st.set, X.DT); if(x.out >= 1) break; st.p = st.s; st.s = x; st.fr.push(x); if(X.stop(x, st.set)) break; }
      hd.value(Math.round(st.s.deg)); words(); if(K.reduced()){ snap(); } run();
    }
    function nextStage(){ // reduced motion: one press, one stage
      var st = S.st, a = X.stage(st.s, st.set)[0], n = 0, x; do { push(st); x = X.stop(st.s, st.set); n++; } while(!x && n < 900 && X.stage(st.s, st.set)[0] === a); for(var i = 0; i < 26 && !X.stop(st.s, st.set); i++) push(st); if(x) st.wait = 0; snap(); words(); fade();
    }
    function fade(){ if(!K.reduced()) return; scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }

    /* ================================================================ layout */
    function solo(){ return !!S.q && S.q.p.type === 'held'; }
    function dishes(){ return !!S.q && S.q.p.type === 'pause'; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, w = scene.clientWidth; if(vw >= 1000){ scene.style.height = ''; return; } var ph = w < 620;
      if(solo()) { scene.style.height = (ph ? 300 : 400) + 'px'; return; } if(dishes()){ scene.style.height = (ph ? 230 : 320) + 'px'; return; }
      scene.style.height = (ph ? clamp(w * 0.92 + 330, 604, 704) : clamp(vh * 0.8, 780, 860)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, g = { W: W, H: H, nar: nar, stack: nar || W < 880 && window.innerWidth < 1000 }, pad = nar ? 5 : 14, qz = !!S.q && window.innerWidth >= 1000;
      if(solo()){ g.px = pad; g.py = pad; g.pw = W - 2 * pad; g.ph = H - 2 * pad - (qz ? 34 : 0); g.ch = 0; }
      else if(!g.stack){ g.R = Math.min(H / 2 - 12, W * (S.q ? (W < 840 ? 0.225 : 0.262) : W < 1000 ? 0.2 : 0.232)); g.cx = S.q ? Math.max(g.R + 12, g.R * 0.67 + 118) : Math.max(g.R * 1.44, g.R + 122); g.cy = H / 2; if((!S.q || making()) && g.cy + g.R * 0.57 + 20 > H - 110) g.cx = Math.max(g.cx, g.R * 0.82 + 226); if(making() && W < 840) g.cx = Math.max(g.cx, 268); /* the gate and the road stay clear of the two buttons */ g.px = g.cx + g.R + clamp(W * 0.082, 78, 112); g.py = 14; g.pw = W - g.px - 14; g.ph = H - 28 - (qz ? 34 : 0); g.ch = clamp(g.ph * 0.25, 112, 146); }
      else { var top = S.q && !making() ? 6 : nar ? 56 : 12; g.R = nar ? Math.min(W / 2 - 8, 176) : 208; if(window.innerWidth >= 1000) g.R = clamp((H - top - 258 - (qz ? 34 : 0)) / 2, 104, g.R); /* a fixed height: the switch keeps its room */ g.cx = W / 2 + (nar ? 0 : 36); g.cy = top + g.R + 2; g.px = pad; g.py = g.cy + g.R + (nar ? 9 : 14); g.pw = W - 2 * pad; g.ph = H - g.py - pad - (qz ? 34 : 0); g.ch = nar ? 84 + (qz ? 0 : 8) : 128; }
      if(g.R){ g.rw = nar ? 27 : clamp(g.R * 0.145, 30, 40); g.Rm = g.R - g.rw / 2 - 2; g.Ri = g.R - g.rw - 4; }
      // the panel: the switch above, the graph below
      g.sh = g.ph - g.ch - (g.ch ? 8 : 0); g.tall = g.sh > 300 && !solo(); var n = g.tall ? 4 : 6, E = {}, u; g.gn = n;
      if(g.tall){ var eh = clamp(g.sh * 0.23, 84, 100); g.gy = g.py + eh + 4; g.gh = g.sh - 2 * eh - 6; g.gx = g.px + 10; g.gw = g.pw - 20; u = Math.min(g.gw / n, g.gh / 3 * 0.96); g.er = clamp(eh * 0.25, 20, 27); var ey = g.py + eh * 0.36, by = g.py + g.sh - eh * 0.7; E = { Wee1: [g.px + g.pw * 0.22, ey], Cdc25: [g.px + g.pw * 0.78, ey], p53: [g.px + g.pw * 0.17, by], cyc: [g.px + g.pw * 0.5, by], APC: [g.px + g.pw * 0.83, by] }; g.eb = [g.pw * 0.31, eh]; }
      else if(solo()){ var es = clamp(g.pw * 0.2, 76, 170); g.gx = g.px + es; g.gw = g.pw - 2 * es; g.gh = Math.min(g.sh - (nar ? 50 : 70), g.gw * 0.5); g.gy = g.py + (g.sh - g.gh) / 2 - 8; u = Math.min(g.gw / n, g.gh / 2 * 0.94); g.er = nar ? 18 : 30; var ym = g.gy + g.gh / 2 - 12; E = { Wee1: [g.px + es / 2, ym], Cdc25: [g.px + g.pw - es / 2, ym], p53: [-900, 0], cyc: [g.px + g.pw / 2, g.py + g.ph + 200], APC: [g.px + g.pw - es / 2, g.py + g.ph + 200] }; g.eb = [es - 6, 100]; }
      else { var ew = clamp(g.pw * 0.235, 84, 170); g.gx = g.px + ew; g.gw = g.pw - 2 * ew; g.gy = g.py + (nar ? 5 : 8); g.gh = g.sh * (nar ? 0.58 : 0.6); u = Math.min(g.gw / n, g.gh / 2 * 0.94); g.er = nar ? 16 : 25; var y1 = g.py + g.sh * 0.17, y2 = g.py + g.sh * 0.66; E = { Wee1: [g.px + ew / 2, y1], Cdc25: [g.px + g.pw - ew / 2, y1], p53: [g.px + ew / 2, y2], cyc: [g.px + g.pw / 2, g.py + g.sh * (nar ? 0.73 : 0.735)], APC: [g.px + g.pw - ew / 2, y2] }; g.eb = [ew - 6, g.sh * 0.47]; }
      scene.classList.toggle('is-nar', nar); g.u = u; g.E = E; g.rows = 12 / n; G = g; bg = null; SPR = {}; acts.style.top = g.stack && !nar ? Math.round(g.cy + g.R - 98) + 'px' : ''; acts.style.bottom = g.stack && !nar ? 'auto' : ''; place(); syncBtns(); if(!A.ready) snap(); paint();
    }
    function at(deg, r){ var a = deg * PI / 180; return [G.cx + r * Math.sin(a), G.cy - r * Math.cos(a)]; }
    function slot(i){ var n = G.gn, u = G.u; return [G.gx + G.gw / 2 + (i % n - (n - 1) / 2) * (G.gw > n * u * 1.25 ? u * 1.12 : G.gw / n), G.gy + G.gh / 2 + (Math.floor(i / n) - (G.rows - 1) / 2) * (G.gh / G.rows)]; }
    function place(){
      if(!G) return; hd.place(); X.PARTS.forEach(function(p){ var e = G.E[p.id], w = G.eb[0], h = G.nar ? clamp(G.eb[1], 64, 74) : 2 * G.er + 49; var t0 = e[1] - G.er - (G.nar ? 6 : 8); tp[p.id].place([e[0] - w / 2, t0, w, Math.min(h, G.py + G.sh - t0 - 1)]); });
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ what eases */
    var A = { gate: [1, 0, 0], gap: 0, spark: 0, sl: [], en: {}, stop: 0, now: 0 }, raf = 0, last = 0, seen = true;
    for(var i0 = 0; i0 < 12; i0++) A.sl.push({ c: 0, p: 0, o: 0, dc: 1, dp: 1 });
    function hid(){ return !!S.q && !S.q.done && /part|held/.test(S.q.p.type); }
    function vals(){ var q = S.q; if(q && q.p.vals && (q.p.type === 'held' || q.p.type === 'part' && !q.done)) return { C: q.p.vals.C, A: q.done && q.p.type === 'held' ? q.p.vals.A2 : q.p.vals.A, cdk: q.p.vals.cdk || 100, blk: q.p.type === 'held' ? (q.done ? 0 : 1) : q.p.vals.A > 20 ? 0 : 1 }; var c = S.st.s; return { C: c.C, A: c.A, cdk: 100, blk: c.y < 0.9 ? 1 : 0 }; }
    function goals(){
      var st = S.st, c = st.s, q = st.set, v = vals(), nC = Math.min(12, Math.round(v.C / 10)), nA = Math.min(nC, Math.round(v.A / 10)), kd = Math.max(1, Math.min(12, Math.round(v.cdk / 10 * 1.2))), M_ = c.ph === 'M';
      if(v.cdk < 60){ nC = Math.min(kd, nC); nA = Math.min(nA, kd); }
      return { g: [q.brk && !q.off.p53 && c.ph === 'G1' || q.brk && !q.off.p53 && c.ph !== 'S' ? 0 : 1, c.A >= X.IN - 2 ? 1 : 0, M_ && (c.sep > 0 || c.apc > 0.5) ? 1 : 0], gap: q.brk ? 1 : 0, nC: nC, nA: nA, nK: kd, blk: v.blk, en: solo() ? { Wee1: 1, Cdc25: S.q.done ? 1 : 0, APC: 0, p53: 0.1 } : hid() ? { Wee1: 1, Cdc25: 1, APC: 1, p53: 0.1 } : { Wee1: c.w1 > 0.5 && !q.off.Wee1 ? 1 : 0, Cdc25: c.c25 > 0.5 ? 1 : 0, APC: c.apc > 0.3 ? 1 : 0, p53: c.p53 }, stop: stopped() ? 1 : 0 };
    }
    function stopped(){ return X.stop(S.st.s, S.st.set); }
    function easeAll(dt){
      var t = goals(), k = function(a, b, r){ return a + clamp(b - a, -dt * r, dt * r); }, i; for(i = 0; i < 3; i++) A.gate[i] = k(A.gate[i], t.g[i], 2.6); A.gap = k(A.gap, t.gap, 3); A.spark = Math.max(0, A.spark - dt * 1.4); A.stop = k(A.stop, t.stop, 3); A.nK = t.nK;
      ['Wee1', 'Cdc25', 'APC', 'p53'].forEach(function(e){ A.en[e] = k(A.en[e] || 0, t.en[e], 3); });
      A.sl.forEach(function(o, j){ var c = j < t.nC ? 1 : 0, on = j < t.nA ? 1 : 0, p = c && !on && t.blk ? 1 : 0; if(c && o.c < 0.02) o.dc = 1; if(!c && o.c > 0.98) o.dc = -1; if(p && o.p < 0.02) o.dp = 1; if(!p && o.p > 0.98) o.dp = c ? -1 : 0; o.c = k(o.c, c, 1.9); o.p = o.c > 0.9 || !p ? k(o.p, p, 2.4) : o.p; o.o = k(o.o, on && o.p < 0.5 && o.c > 0.85 ? 1 : 0, 3.2); if(!c) o.p = Math.min(o.p, o.c); });
    }
    function snap(){ A.ready = true; A.spark = 0; easeAll(10); easeAll(10); easeAll(10); hd.value(Math.round(S.st.s.deg)); paint(); }
    function going(){ var st = S.st; return S.q ? S.q.play && st.play && !st.done : st.play; }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    var lastKey = '';
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; A.now += dt;
      if(going() && !S.drag) advance(S.st, dt); easeAll(dt); if(!S.drag && G.R) hd.value(Math.round(S.st.s.deg * 10) / 10); var k = causeKey(); if(k !== lastKey) words(); nowTick(); paint();
      if(S.q && S.q.play && !S.q.told && (S.st.done || S.st.wait > 0.5)){ S.q.told = true; }
      if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.max){ var w0 = c.measureText(t).width; if(w0 > o.max) c.font = (o.w || 800) + ' ' + Math.max(9.5, (o.s || 13) * o.max / w0) + 'px ' + font; } if(o.halo !== false){ c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function arc(c, r, a, b){ c.beginPath(); c.arc(G.cx, G.cy, r, (a - 90) * PI / 180, (b - 90) * PI / 180); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, r = M.rng(5), i, g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = dark() ? '#fff' : '#6E93A6'; for(i = 0; i < 26; i++){ c.globalAlpha = 0.03 + r() * 0.04; c.beginPath(); c.arc(r() * W, r() * H, 5 + r() * 26, 0, 7); c.fill(); } c.globalAlpha = 1;
      if(G.R && !dishes()){
        // the road: G1, S and G2 to scale by hours, mitosis drawn larger
        var D = X.DEG; c.save(); c.shadowColor = 'rgba(8,24,40,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 4; arc(c, G.Rm, 0, 360); c.lineWidth = G.rw + 4; c.strokeStyle = P.line; c.stroke(); c.restore();
        [[0, D.S], [D.S, D.G2], [D.G2, D.M], [D.M, 360]].forEach(function(q, j){ arc(c, G.Rm, q[0], q[1]); c.lineWidth = G.rw - 2; c.strokeStyle = j % 2 ? P.road2 : P.road; c.stroke(); });
        c.setLineDash([7, 9]); arc(c, G.Rm, 0, 360); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.42)'; c.stroke(); c.setLineDash([]);
        [0, D.S, D.G2, D.M].forEach(function(d){ var a = at(d, G.R - 3), b = at(d, G.R - G.rw - 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = 3; c.strokeStyle = P.line; c.stroke(); });
        [['G1', 46, '11 h'], ['S', 150, '8 h'], ['G2', 213, '4 h'], ['M', 280, '1 h']].forEach(function(q){ var p = at(q[1], G.Rm), w = G.nar ? 22 : 30; c.beginPath(); c.arc(p[0], p[1], w / 2 + 2, 0, 7); c.fillStyle = P.road2; c.fill(); txt(c, p[0], p[1], q[0], { s: G.nar ? 14 : 18, w: 900, halo: false, fg: '#fff' }); var h = at(q[1], G.Ri - (G.nar ? 11 : 15)); if(!G.nar && G.Ri > 190) txt(c, h[0], h[1], q[2], { s: 13.5, w: 800, fg: P.mut }); });
      }
      if(!dishes()){ // the panel
        c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, G.px, G.py, G.pw, G.sh, G.nar ? 14 : 18); g = c.createLinearGradient(0, G.py, 0, G.py + G.sh); g.addColorStop(0, P.panel); g.addColorStop(1, P.panel2); c.fillStyle = g; c.fill(); c.restore();
        c.save(); rr(c, G.px, G.py, G.pw, G.sh, G.nar ? 14 : 18); c.clip(); c.fillStyle = P.lab; for(i = 0; i < 40; i++){ c.globalAlpha = 0.025 + r() * 0.025; c.beginPath(); c.ellipse(G.px + r() * G.pw, G.py + r() * G.sh, 6 + r() * 14, 5 + r() * 8, r() * 3, 0, 7); c.fill(); } c.restore(); c.globalAlpha = 1; rr(c, G.px, G.py, G.pw, G.sh, G.nar ? 14 : 18); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
        if(G.ch){ rr(c, G.px, G.py + G.sh + 8, G.pw, G.ch, 14); c.fillStyle = P.chart; c.fill(); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke(); }
      }
      return v;
    }

    /* ---- the cell, close up */
    var OR = (function(){ var r = M.rng(12), o = [], i; for(i = 0; i < 9; i++) o.push({ a: i / 9 * 6.283 + r() * 0.4, d: 0.76 + r() * 0.1, t: r() * 3, k: 0 }); for(i = 0; i < 60; i++) o.push({ a: r() * 6.283, d: 0.62 + r() * 0.32, t: 0, k: 1 }); return o; })();
    var LO = (function(){ // four long threads, each filling its own part of the nucleus
      var out = []; for(var i = 0; i < DN; i++){ var r = M.rng(31 + i * 7), pts = [], a0 = r() * 6.28, p1 = r() * 6.28, wd = (r() < 0.5 ? -1 : 1) * (1.35 + r() * 0.5), j, mx = 0, c = [[-0.32, -0.3], [0.35, -0.27], [-0.3, 0.33], [0.33, 0.32]][i]; for(j = 0; j <= 40; j++){ var u = j / 40, an = a0 + wd * 2 * PI * u, ra = 0.62 + 0.34 * Math.sin(u * 7.5 + p1), x = ra * Math.cos(an) + (u - 0.5) * 0.9 * Math.cos(p1), y = ra * Math.sin(an) + (u - 0.5) * 0.9 * Math.sin(p1); pts.push([x, y]); mx = Math.max(mx, Math.hypot(x, y)); } out.push(pts.map(function(p){ return [c[0] + p[0] / mx * 0.5, c[1] + p[1] / mx * 0.5]; })); } return out; })();
    var PP = [[-0.36, -0.3, 0.5], [0.34, -0.32, -0.7], [-0.28, 0.36, -1.1], [0.38, 0.3, 0.9]];
    function lerpState(){ var st = S.st, a = st.p, b = st.s, f = going() && !S.drag && !still(st) ? clamp((st.acc || 0) / X.DT, 0, 1) : 1, o = {}, k; if(a.ph !== b.ph) return b; for(k in b) o[k] = typeof b[k] === 'number' ? mix(a[k], b[k], f) : b[k]; return o; }
    function shape(V){ // the cell's outline: one body that lengthens, pinches and becomes two
      var rU = G.Ri * 0.405, R = rU * Math.sqrt(V.size), rd = rU * Math.sqrt(V.size / 2), q = V.ph === 'M' ? V.sep * 0.42 + V.out * 0.58 : 0, e = sm(q), D = rd * 1.12; return { R: R, r: mix(R, rd, e), d: D * e, pin: sm((q - 0.4) / 0.55), rd: rd, D: D, q: q };
    }
    function outline(c, h, x0, y0){
      var n = 80, L = h.d + h.r, i, T1 = []; if(h.q > 0.985 && h.d > h.r){ c.beginPath(); c.arc(x0 - h.d, y0, h.r, 0, 7); c.closePath(); c.moveTo(x0 + h.d + h.r, y0); c.arc(x0 + h.d, y0, h.r, 0, 7); c.closePath(); return; }
      var rnd = sm((h.q - 0.72) / 0.26); for(i = 0; i <= n; i++){ var x = -L * Math.cos(i / n * PI), ax = Math.abs(x), ci = Math.sqrt(Math.max(0, h.r * h.r - (ax - h.d) * (ax - h.d))); T1.push([x, ax >= h.d ? ci : mix(h.r * (1 - h.pin * (1 + Math.cos(PI * x / h.d)) / 2), ci, rnd)]); }
      c.beginPath(); T1.forEach(function(p, j){ c[j ? 'lineTo' : 'moveTo'](x0 + p[0], y0 - p[1]); }); for(i = n; i >= 0; i--) c.lineTo(x0 + T1[i][0], y0 + T1[i][1]); c.closePath();
    }
    function strand(c, pts, w, col, from, to){ var n = pts.length - 1, a = Math.max(0, Math.round(from * n)), b = Math.min(n, Math.round(to * n)); if(b - a < 1) return; c.beginPath(); c.moveTo(pts[a][0], pts[a][1]); for(var i = a + 1; i < b; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(pts[b][0], pts[b][1]); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w + (w > 4 ? 2.4 : 0.6); c.strokeStyle = col[1]; c.stroke(); c.lineWidth = Math.max(1.4, w - 0.4); c.strokeStyle = col[0]; c.stroke(); if(w > 5){ c.lineWidth = w * 0.26; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke(); } }
    function bodies(V, h, x0, y0){ // every chromatid: its points, width and centre
      var k = G.Ri / 210, m = V.ph === 'M' ? V.m : 0, pack = V.ph === 'M' ? sm(m / 0.2) * (1 - sm((V.out - 0.4) / 0.6)) : 0, rn = (V.out > 0 ? h.rd : h.R) * 0.6, line = sm((m - 0.24) / 0.14), out = [];
      for(var i = 0; i < DN; i++){
        var Lc = h.R * 0.42, slotY = (i - 1.5) * h.R * 0.39, ln = i === 3 ? sm(V.att) : V.ph === 'M' ? line : 0, near = i === 3 ? line : 0;
        var px = PP[i][0] * rn * 0.95, py = PP[i][1] * rn * 0.95, rot = PP[i][2]; if(near){ px = mix(px, -h.R * 0.52, near); py = mix(py, h.R * 0.5, near); rot = mix(rot, 0.75, near); } px = mix(px, 0, ln); py = mix(py, slotY, ln); rot = mix(rot, 0, ln);
        for(var j = 0; j < 2; j++){ var sd = j ? 1 : -1; if(j && V.rep <= 0 && V.ph === 'G1') continue; var pts = [], go = sm(V.sep) * (h.D * (V.out > 0 ? mix(1, 1, 1) : 1)), wob = K.reduced() ? 0 : 1;
          for(var n = 0; n <= 40; n++){ var u = n / 40, v = 2 * u - 1, L = LO[i][n], cenX = V.out > 0 || V.sep > 0 ? sd * h.D : 0, lx = L[0] * rn + (V.sep > 0 ? cenX : sd * 1.7 * k * (V.rep > 0 ? 1 : 0)) + wob * Math.sin(A.now * 0.9 + n * 0.5 + i) * 1.1 * k * (1 - pack), ly = L[1] * rn + (V.sep > 0 ? 0 : sd * 1.2 * k * (V.rep > 0 ? 1 : 0)) + wob * Math.cos(A.now * 0.8 + n * 0.4 + i * 2) * 1.1 * k * (1 - pack);
            var bow = sd * (V.sep > 0 ? 4.2 * k : (4.2 + 2.2 * v * v) * k), y = v * Lc / 2, bend = V.sep > 0 ? sd * -Math.pow(Math.abs(v), 1.4) * h.R * 0.2 * sm(V.sep * 4) : 0, qx = bow * Math.cos(rot) - y * Math.sin(rot) + px + sd * go * 0.94 + bend, qy = bow * Math.sin(rot) + y * Math.cos(rot) + py * mix(1, 0.8, sm(V.sep));
            pts.push([x0 + mix(lx, qx, pack), y0 + mix(ly, qy, pack)]); }
          out.push({ i: i, j: j, pts: pts, w: mix(2.1, 8.6, pack) * Math.max(0.78, k), k: k, mid: pts[20], pack: pack });
        }
      }
      return out;
    }
    function drawCell(c, V){
      var st = S.st, h = shape(V), x0 = G.cx, y0 = G.cy - (G.nar ? 6 : 8), i, k = G.Ri / 210, born = !S.q && st.n > 0 && V.ph === 'G1' ? clamp(V.t / 1.3, 0, 1) : 1, z = still(st) ? 1 : 1;
      if(born < 1){ // after a division: follow one daughter, let the other go
        var e = sm(born), D = h.R * 1.12; x0 = G.cx - D * (1 - e); c.save(); c.globalAlpha = 1 - sm(born * 1.15); var h2 = { R: h.R, r: h.R, d: 0, pin: 0, rd: h.R, D: h.R, q: 0 }; one(c, V, h2, G.cx + D + e * G.Ri * 0.25, y0, true); c.restore(); }
      one(c, V, h, x0, y0, false);
      function one(c, V, h, x0, y0, ghost){
        var al = c.globalAlpha; c.save(); outline(c, h, x0, y0); c.shadowColor = 'rgba(60,40,8,.32)'; c.shadowBlur = 16; c.shadowOffsetY = 5; var g = c.createRadialGradient(x0 - h.R * 0.3, y0 - h.R * 0.5, h.R * 0.1, x0, y0, (h.d + h.r) * 1.05); g.addColorStop(0, P.c0); g.addColorStop(0.6, P.c1); g.addColorStop(1, P.c2); c.fillStyle = g; c.fill(); c.restore();
        // the cytoplasm
        c.save(); outline(c, h, x0, y0); c.clip(); OR.forEach(function(o){ var X0 = Math.cos(o.a), Y0 = Math.sin(o.a), x = x0 + X0 * o.d * h.r + (X0 < 0 ? -1 : 1) * h.d, y = y0 + Y0 * o.d * h.r; if(o.k){ c.globalAlpha = al * 0.35; c.beginPath(); c.arc(x, y, 1.6 * k, 0, 7); c.fillStyle = P.org2; c.fill(); } else { c.globalAlpha = al * 0.8; c.save(); c.translate(x, y); c.rotate(o.a + PI / 2 + Math.sin(o.t) * 0.4); c.beginPath(); c.ellipse(0, 0, 15 * k, 6.6 * k, 0, 0, 7); c.fillStyle = P.org; c.fill(); c.lineWidth = 1.4; c.strokeStyle = P.org2; c.stroke(); c.beginPath(); for(var q = -9; q <= 9; q += 4.5){ c.moveTo(q * k, -4.6 * k); c.lineTo((q + 2) * k, 2.4 * k); } c.lineWidth = 1.2; c.stroke(); c.restore(); } }); c.restore(); c.globalAlpha = al;
        // the nucleus, or two new ones
        var m = V.ph === 'M' ? V.m : 0, env = V.ph !== 'M' ? 1 : V.out > 0.45 ? sm((V.out - 0.45) / 0.4) : 1 - sm((m - 0.19) / 0.05), two = V.out > 0, rn = (two ? h.rd : h.R) * 0.62; if(env > 0.01) (two ? [-h.d, h.d] : [0]).forEach(function(dx){ c.globalAlpha = al * env; c.beginPath(); c.arc(x0 + dx, y0, rn, 0, 7); var g = c.createRadialGradient(x0 + dx - rn * 0.3, y0 - rn * 0.4, rn * 0.1, x0 + dx, y0, rn); g.addColorStop(0, P.nu0); g.addColorStop(1, P.nu1); c.fillStyle = g; c.fill(); c.lineWidth = 3.4 * Math.max(0.7, k); c.strokeStyle = P.nuS; if(env < 1) c.setLineDash([10 * env + 3, 7 * (1 - env) + 1]); c.stroke(); c.setLineDash([]); c.globalAlpha = al; });
        // the spindle
        var B = bodies(V, h, x0, y0), po = sm((m - 0.06) / 0.18), sp = V.ph === 'M' ? sm((m - 0.2) / 0.08) * (1 - sm((V.out - 0.05) / 0.4)) : 0, pX = [mix(-0.12, -0.8, po) * h.R, mix(0.12, 0.8, po) * h.R], pY = mix(-0.68, 0, po) * h.R; if(V.sep > 0) pX = [-(h.d + mix(h.R * 0.8, h.r * 0.62, sm(h.q * 1.6))), h.d + mix(h.R * 0.8, h.r * 0.62, sm(h.q * 1.6))];
        if(!ghost && V.ph !== 'G1'){
          if(sp > 0){ c.lineCap = 'round'; [-1, 1].forEach(function(sd, a){ for(var q = 0; q < 5; q++){ var y = (q - 2) * h.R * 0.3; c.beginPath(); c.moveTo(x0 + pX[a], y0 + pY); c.quadraticCurveTo(x0 + pX[a] * 0.5, y0 + y * 1.05, x0 - sd * h.R * 0.12, y0 + y * 0.9); c.globalAlpha = al * sp * 0.35; c.lineWidth = 1.4; c.strokeStyle = P.nuS; c.stroke(); } });
            B.forEach(function(b){ var at0 = b.i === 3 ? sm(V.att * 1.4) : sm((m - 0.24) / 0.1); if(V.sep > 0) at0 = 1; var sd = b.j ? 1 : 0; c.globalAlpha = al * sp * at0; c.beginPath(); c.moveTo(x0 + pX[sd], y0 + pY); c.lineTo(b.mid[0], b.mid[1]); c.lineWidth = 2.6 * Math.max(0.75, k); c.strokeStyle = P.nuS; c.stroke(); }); c.globalAlpha = al; }
          [0, 1].forEach(function(a){ c.globalAlpha = al * (V.ph === 'M' ? 1 - sm((V.out - 0.5) / 0.4) : 0.8); ball(c, x0 + pX[a], y0 + pY, 4.6 * Math.max(0.8, k), ['#FFFFFF', '#9AA6C4', '#4C5A86']); c.globalAlpha = al; }); }
        // the chromosomes
        var gap = A.gap, cut = 0.68; B.forEach(function(b){ if(ghost && b.j) return; var col = DNA[b.i], hurt = b.i === 0 && b.j === 0 && gap > 0.01 && !ghost;
          var to = b.j ? 1 : 1; if(b.j && V.ph === 'S'){ strand(c, b.pts, b.w, col, 0.5 - V.rep / 2, 0.5 + V.rep / 2); return; } if(!hurt){ strand(c, b.pts, b.w, col, 0, to); return; }
          strand(c, b.pts, b.w, col, 0, cut - 0.05 * gap); var lag = V.sep > 0 ? 1 : 0, f = b.pts.map(function(p){ return [p[0], p[1]]; }), ox = mix(5, 9, b.pack) * k * gap, oy = mix(-6, 7, b.pack) * k * gap, a0 = b.pts[28]; if(lag){ var hx = x0 - h.d * 0.22 * sm(V.out * 1.4), hy = y0 - h.R * 0.3 * (1 - 0.4 * V.out); f = f.map(function(p, n){ return [mix(p[0], hx + (n % 2) * 0.6, sm(V.sep * 3)), mix(p[1], hy + (n - 34) * h.R * 0.011, sm(V.sep * 3))]; }); a0 = f[28]; } else f = f.map(function(p){ return [p[0] + ox, p[1] + oy]; }); strand(c, f, lag ? Math.max(b.w, 5 * k) : b.w, col, cut + 0.05 * gap, 1);
          A.wound = [(a0[0] + f[28][0]) / 2, (a0[1] + f[28][1]) / 2]; });
        if(!ghost && V.ph === 'M') B.forEach(function(b){ if(b.pack > 0.6) ball(c, b.mid[0], b.mid[1], 3.1 * Math.max(0.85, k), ['#FFFFFF', '#E8E3F4', '#3D2A6B']); });
        // the break
        if(gap > 0.01 && !ghost && A.wound){ var w = A.wound, pu = K.reduced() ? 0.5 : 0.5 + 0.5 * Math.sin(A.now * 4), rs = (11 + 2 * pu + A.spark * 16) * Math.max(0.85, k) * gap; c.lineCap = 'round'; for(i = 0; i < 8; i++){ var a = i / 8 * 2 * PI + 0.2; c.beginPath(); c.moveTo(w[0] + Math.cos(a) * rs * 0.62, w[1] + Math.sin(a) * rs * 0.62); c.lineTo(w[0] + Math.cos(a) * rs, w[1] + Math.sin(a) * rs); c.lineWidth = 4.4; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#C6401F'; c.stroke(); } }
        // the signal of a chromosome that is not attached
        if(!ghost && V.ph === 'M' && V.sep === 0 && V.att < 0.98 && m > 0.3 && st.set.loose){ var b3 = B.filter(function(b){ return b.i === 3; })[0].mid; for(i = 0; i < 3; i++){ var f3 = K.reduced() ? (i + 1) / 3.5 : (A.now * 0.55 + i / 3) % 1; c.beginPath(); c.arc(b3[0], b3[1], (12 + 26 * f3) * Math.max(0.8, k), 0, 7); c.globalAlpha = (1 - f3) * 0.8; c.lineWidth = 2.4; c.strokeStyle = '#C6401F'; c.stroke(); } c.globalAlpha = al; txt(c, b3[0] + h.R * 0.24, b3[1] + h.R * 0.1, 'loose', { al: 'left', s: G.nar ? 12.5 : 15, w: 900, fg: P.stop }); }
        outline(c, h, x0, y0); c.lineJoin = 'round'; c.lineWidth = 6.4 * Math.max(0.7, k); c.strokeStyle = P.mem; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = P.mem2; c.stroke();
      }
    }

    /* ---- the gates */
    function drawGates(c, V){
      var D = X.DEG, st = S.st, q = st.set, hidq = hid(), w = stopped(), L = [
        { d: D.S, o: A.gate[0], q: 'DNA whole?', a: !q.brk ? 'yes' : q.off.p53 ? 'no, but no p53' : 'no', bad: q.brk }, { d: D.M, o: A.gate[1], q: 'CDK1 on?', a: V.A >= X.IN - 2 ? 'yes' : V.ph === 'M' ? 'off again' : 'not yet', bad: false },
        { d: D.ana, o: A.gate[2], q: 'All attached?', a: V.ph === 'M' && V.att >= 1 ? q.off.APC ? 'yes, but no APC/C' : 'yes' : V.ph === 'M' && q.loose && V.m > 0.4 ? 'no' : 'not yet', bad: q.loose && V.ph === 'M' && V.m > 0.4 || q.off.APC && w === 'apc' }];
      if(w === 'dna2' || w === 'cdc25' || w === 'syn'){ L[1].a = 'no'; L[1].bad = true; }
      L.forEach(function(g, i){
        var a = g.d * PI / 180, hin = at(g.d, G.R + 1), len = G.rw + 7, open = sm(g.o), hold = w && (i === 0 && w === 'dna1' || i === 1 && /dna2|cdc25|syn/.test(w) || i === 2 && /loose|apc/.test(w) && V.sep === 0); c.save(); c.translate(hin[0], hin[1]); c.rotate(a + PI / 2 - open * 1.75); // the arm points at the middle when it is shut
        c.lineCap = 'butt'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0); rr(c, 0, -4.5, len, 9, 4); c.fillStyle = '#fff'; c.fill(); c.save(); rr(c, 0, -4.5, len, 9, 4); c.clip(); c.fillStyle = open > 0.5 ? '#3F9B70' : '#C6401F'; for(var s1 = 2; s1 < len; s1 += 14){ c.beginPath(); c.moveTo(s1, -5); c.lineTo(s1 + 7, -5); c.lineTo(s1 + 4, 5); c.lineTo(s1 - 3, 5); c.fill(); } c.restore(); rr(c, 0, -4.5, len, 9, 4); c.lineWidth = 1.6; c.strokeStyle = '#22323F'; c.stroke(); c.restore();
        ball(c, hin[0], hin[1], G.nar ? 6 : 8, open > 0.5 ? CO.apc : CO.P);
        if(hold){ var p = at(g.d - 3, G.Rm), pu = K.reduced() ? 0.6 : (A.now * 0.8) % 1; c.beginPath(); c.arc(p[0], p[1], 20 + pu * 13, 0, 7); c.globalAlpha = (1 - pu) * A.stop; c.lineWidth = 4; c.strokeStyle = '#C6401F'; c.stroke(); c.globalAlpha = 1; }
        var side = !G.nar, x, y, al, sz = G.nar ? 12 : G.Ri < 190 ? 13.5 : 15; if(side){ var e = at(g.d, i === 1 ? G.Ri - 14 : G.R + (i ? 14 : 16)); x = e[0]; y = i === 2 ? (G.stack ? e[1] + 16 : S.q ? e[1] - 6 : Math.max(e[1] - 6, 68)) : e[1] + (i ? -16 : 4); al = i === 2 ? 'right' : 'left'; } else { al = i ? 'left' : 'right'; x = i ? 6 : G.W - 6; y = i === 2 ? G.cy - G.R + 14 : G.cy + G.R - 24; }
        var room = side ? (i === 2 ? x - 6 : i ? 90 : (G.stack ? G.W : G.px) - x - 6) : 92; txt(c, x, y, g.q, { al: al, s: sz, w: 900, max: room }); if(!hidq) txt(c, x, y + (G.nar ? 15 : 19), g.a, { al: al, s: sz - (G.nar ? 0 : 0.5), w: 900, fg: g.bad ? P.stop : g.a === 'yes' ? P.ok : P.mut, max: room });
      });
      if(w === 'cyc'){ var p2 = at(V.deg, G.Rm), pu2 = K.reduced() ? 0.6 : (A.now * 0.8) % 1; c.beginPath(); c.arc(p2[0], p2[1], 20 + pu2 * 13, 0, 7); c.globalAlpha = (1 - pu2) * A.stop; c.lineWidth = 4; c.strokeStyle = '#C6401F'; c.stroke(); c.globalAlpha = 1; }
      // the name of the stage, under the cell
      var g0 = X.stage(V, q), nm = w ? X.HELD[w] : g0[0], y1 = G.cy + G.Ri * (G.nar ? 0.7 : 0.665), sub = w ? '' : g0[1]; txt(c, G.cx, y1 - (sub ? 0 : -6), nm, { s: w ? (G.nar ? 16 : 21) : G.nar ? 17 : 23, w: 900, fg: w ? P.stop : P.lab, max: G.Ri * 1.1 }); if(sub) txt(c, G.cx, y1 + (G.nar ? 16 : 22), sub, { s: G.nar ? 12.5 : 15.5, w: 800, fg: P.mut, max: G.Ri * 1.05 });
      if(!hidq) txt(c, G.cx, G.cy - G.Ri * (G.nar ? 0.8 : 0.79), Math.floor(V.h) + ' h old', { s: G.nar ? 12.5 : 15, w: 800, fg: P.mut });
    }

    /* ---- the switch: twelve CDK1, their cyclins and what acts on them */
    function cdkPath(c, u){ c.beginPath(); c.moveTo(-0.36 * u, -0.1 * u); c.bezierCurveTo(-0.42 * u, 0.08 * u, -0.4 * u, 0.34 * u, -0.24 * u, 0.37 * u); c.bezierCurveTo(0, 0.42 * u, 0.2 * u, 0.4 * u, 0.3 * u, 0.34 * u); c.bezierCurveTo(0.38 * u, 0.29 * u, 0.36 * u, 0.22 * u, 0.29 * u, 0.2 * u); c.lineTo(0.08 * u, 0.15 * u); c.lineTo(0.1 * u, 0.06 * u); c.lineTo(0.32 * u, 0.0); c.bezierCurveTo(0.39 * u, -0.03 * u, 0.36 * u, -0.12 * u, 0.28 * u, -0.13 * u); c.bezierCurveTo(0.1 * u, -0.17 * u, -0.2 * u, -0.17 * u, -0.36 * u, -0.1 * u); c.closePath(); }
    function sprite(key, w, h, f){ var v = SPR[key]; if(!v){ v = SPR[key] = document.createElement('canvas'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); var c = v.getContext('2d'); c.scale(dpr, dpr); c.translate(w / 2, h / 2); f(c); v.w = w; v.h = h; } return v; }
    function cdk(k){ var u = G.u; return sprite('k' + k, u * 1.3, u * 1.3, function(c){ if(k === 'on'){ var g0 = c.createRadialGradient(0, 0, u * 0.2, 0, 0, u * 0.62); g0.addColorStop(0, 'rgba(255,196,40,.75)'); g0.addColorStop(1, 'rgba(255,196,40,0)'); c.fillStyle = g0; c.fillRect(-u, -u, 2 * u, 2 * u); } cdkPath(c, u); var K0 = CO[k], g = c.createLinearGradient(0, -0.15 * u, 0, 0.4 * u); g.addColorStop(0, K0[0]); g.addColorStop(1, K0[1]); c.fillStyle = g; c.fill(); c.lineJoin = 'round'; c.lineWidth = Math.max(1.3, u * 0.028); c.strokeStyle = K0[2]; c.stroke(); }); }
    function cyc(tail, r){ return sprite('c' + tail + Math.round(r), r * 4, r * 4, function(c){ if(tail){ c.beginPath(); c.moveTo(-r * 0.75, r * 0.05); c.quadraticCurveTo(-r * 1.5, -r * 0.1, -r * 1.25, -r * 0.75); c.lineCap = 'round'; c.lineWidth = r * 0.3; c.strokeStyle = CO.cyc[2]; c.stroke(); c.lineWidth = r * 0.14; c.strokeStyle = '#fff'; c.stroke(); } c.beginPath(); c.moveTo(-r, r * 0.42); c.bezierCurveTo(-r * 1.12, -r * 0.2, -r * 0.55, -r * 0.8, 0, -r * 0.82); c.bezierCurveTo(r * 0.6, -r * 0.82, r * 1.15, -r * 0.15, r, r * 0.42); c.bezierCurveTo(r * 0.5, r * 0.56, -r * 0.5, r * 0.56, -r, r * 0.42); c.closePath(); var g = c.createLinearGradient(0, -r, 0, r * 0.6); g.addColorStop(0, CO.cyc[0]); g.addColorStop(1, CO.cyc[1]); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.3, r * 0.09); c.strokeStyle = CO.cyc[2]; c.stroke(); }); }
    function put(c, v, x, y, a, z){ if(a <= 0.01) return; z = z || 1; var g = c.globalAlpha; c.globalAlpha = g * clamp(a, 0, 1); c.drawImage(v, x - v.w * z / 2, y - v.h * z / 2, v.w * z, v.h * z); c.globalAlpha = g; }
    function phos(){ var r = G.u * 0.145; return sprite('p', r * 2.6, r * 2.6, function(c){ ball(c, 0, 0, r, CO.P); c.font = '900 ' + r * 1.35 + 'px ' + font; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 0, r * 0.08); }); }
    function flow(c, a, b, col, on, sign){ // a dotted path from an enzyme to the crowd, moving while it works
      if(on < 0.05) return; c.save(); c.globalAlpha = on * 0.95; c.setLineDash([G.nar ? 5 : 8, G.nar ? 6 : 9]); c.lineDashOffset = K.reduced() ? 0 : -A.now * 26 * sign; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineCap = 'round'; c.lineWidth = G.nar ? 2.6 : 3.6; c.strokeStyle = col; c.stroke(); c.setLineDash([]); var e = sign > 0 ? b : a, f = sign > 0 ? a : b, g = Math.atan2(e[1] - f[1], e[0] - f[0]), z = G.nar ? 7 : 10; c.translate(e[0], e[1]); c.rotate(g); c.beginPath(); c.moveTo(z * 0.7, 0); c.lineTo(-z * 0.5, -z * 0.62); c.lineTo(-z * 0.5, z * 0.62); c.closePath(); c.fillStyle = col; c.fill(); c.restore();
    }
    function drawSwitch(c, V){
      var q = S.st.set, u = G.u, E = G.E, nar = G.nar, r = G.er, hidq = hid(), i, en = A.en, off = hidq ? {} : q.off, wounded = !hidq && q.brk && V.ph !== 'M', tail = !(off.cyc), TXC = dark() ? { wee: '#F5B5C6', cdc: '#9ADFE0', apc: '#A3E0C0', p53: '#F2B3DB', cyc: '#A9D3EE' } : { wee: '#8A2C46', cdc: '#12595F', apc: '#1F6044', p53: '#8B2468', cyc: '#1B5277' };
      var L = slot(0), Rr = slot(G.gn - 1), LB = slot(12 - G.gn), RB = slot(11), k1 = G.tall ? [slot(0)[0] + u * 0.3, G.gy + 2] : [G.gx + 4, L[1]], k2 = G.tall ? [Rr[0] - u * 0.3, G.gy + 2] : [G.gx + G.gw - 4, Rr[1]], k3 = G.tall ? [RB[0] - u * 0.1, G.gy + G.gh - 4] : [G.gx + G.gw - 2, RB[1] + u * 0.1];
      if(solo()){ if(S.q.done) flow(c, [E.Cdc25[0] - r - 4, E.Cdc25[1]], [Rr[0] + u * 0.6, E.Cdc25[1]], CO.cdc[1], 1, 1); }
      else if(!hidq){ flow(c, G.tall ? [E.Wee1[0] + r * 0.9, E.Wee1[1] + r * 0.2] : [E.Wee1[0] + r + 4, E.Wee1[1]], G.tall ? [slot(1)[0] - u * 0.05, slot(1)[1] - u * 0.62] : k1, CO.wee[1], V.C > 4 ? en.Wee1 : 0, 1); flow(c, G.tall ? [E.Cdc25[0] - r * 0.9, E.Cdc25[1] + r * 0.2] : [E.Cdc25[0] - r - 4, E.Cdc25[1]], G.tall ? [slot(2)[0] + u * 0.05, slot(2)[1] - u * 0.62] : k2, CO.cdc[1], en.Cdc25, 1); if(!off.cyc) flow(c, G.tall ? [E.APC[0] - r * 0.2, E.APC[1] - r - 5] : [E.APC[0] - r - 5, E.APC[1] - 4], k3, CO.apc[1], V.C > 1 ? en.APC : 0, -1); }
      // the crowd
      var rc = u * 0.33, away = [E.APC[0], E.APC[1]], from = [E.cyc[0], E.cyc[1] - r * 0.3]; for(i = 0; i < 12; i++){ if(i >= A.nK) continue; var o = A.sl[i], p = slot(i), jig = K.reduced() ? 0 : 1, x = p[0] + jig * Math.sin(A.now * 1.1 + i * 1.9) * u * 0.018, y = p[1] + jig * Math.cos(A.now * 0.9 + i * 2.7) * u * 0.018, yk = y + u * 0.06; put(c, cdk('off'), x, yk, 1 - o.o * 0.999); put(c, cdk('on'), x, yk, o.o); }
      for(i = 0; i < 12; i++){ if(i >= A.nK) continue; o = A.sl[i]; p = slot(i); x = p[0]; y = p[1] - u * 0.2; if(o.c > 0.01){ var e = sm(o.c), src = o.dc > 0 ? from : away, zz = o.dc > 0 ? mix(0.7, 1, e) : mix(0.35, 1, e); put(c, cyc(tail ? 1 : 0, rc), mix(src[0], x, e), mix(src[1], y, e), o.dc > 0 ? o.c * 3 : Math.min(1, o.c * 2.2), zz); } if(o.p > 0.01){ e = sm(o.p); src = o.dp > 0 ? E.Wee1 : o.dp < 0 ? E.Cdc25 : [x, y]; var pxx = p[0] + u * 0.2, pyy = p[1] + u * 0.165; put(c, phos(), o.dp ? mix(src[0], pxx, e) : pxx, o.dp ? mix(src[1], pyy, e) : pyy, o.p * 3); } }
      if(A.nK < 12){ for(i = A.nK, x = 0; x < Math.min(12, Math.round(vals().C / 10)) - A.nK; x++, i++){ p = slot(i); put(c, cyc(1, rc), p[0], p[1], 1); } } // cyclins without a partner
      var few = A.nK <= G.gn; // so few CDK1 that the second row holds only cyclins: the name goes under the first row
      txt(c, G.tall ? G.gx + G.gw / 2 : LB[0] + u * 0.2, G.tall ? G.py + 18 : few ? L[1] + u * 0.62 + (nar ? 2 : 0) : LB[1] + u * 0.62 + (nar ? 4 : 2), 'CDK1', { s: nar ? 12.5 : 16, w: 900 }); if(solo()) txt(c, L[0], L[1] - u * 0.72, 'Cyclin B', { s: nar ? 12.5 : 16, w: 900, fg: TXC.cyc });
      // what acts on them
      var a1 = E.Wee1, a2 = E.Cdc25, a3 = E.APC, a4 = E.p53, a5 = E.cyc, z; c.save();
      c.globalAlpha = off.Wee1 ? 0.75 : mix(0.5, 1, en.Wee1); lump(c, a1[0], a1[1], r, off.Wee1 ? CO.dead : CO.wee, 1, [0.1, 0.5]); if(!off.Wee1) put(c, phos(), a1[0] + r * 0.72, a1[1] + r * 0.05, 1, clamp(r / G.u * 2.2, 0.6, 1.1));
      c.globalAlpha = off.Cdc25 ? 0.75 : mix(0.5, 1, en.Cdc25); lump(c, a2[0], a2[1], r, off.Cdc25 ? CO.dead : CO.cdc, 4, [PI, 0.75]);
      c.globalAlpha = off.APC ? 0.75 : mix(0.5, 1, en.APC); for(i = 0; i < 8; i++){ var a = PI + 0.75 + i / 7 * (2 * PI - 1.5); ball(c, a3[0] + Math.cos(a) * r * 0.68, a3[1] + Math.sin(a) * r * 0.62, r * (0.32 + 0.05 * (i % 3)), off.APC ? CO.dead : CO.apc); }
      c.globalAlpha = 1; var np = off.p53 ? 1 : 1 + Math.round(4 * clamp((en.p53 - 0.12) / 0.8, 0, 1)); [[0, 0], [-1.05, 0.32], [1.05, 0.32], [-0.55, -0.62], [0.55, -0.62]].slice(0, np).forEach(function(d, j){ var pr = r * (np > 1 ? 0.5 : 0.62), X0 = a4[0] + d[0] * r * 0.86, Y0 = a4[1] + d[1] * r * 0.86; if(off.p53) c.globalAlpha = 0.75; for(var b = 0; b < 4; b++) ball(c, X0 + (b % 2 ? 1 : -1) * pr * 0.42, Y0 + (b > 1 ? 1 : -1) * pr * 0.4, pr * 0.5, off.p53 ? CO.dead : CO.p53); });
      c.globalAlpha = 1; put(c, cyc(tail ? 1 : 0, r * 0.74), a5[0], a5[1], 1); c.restore();
      if(!hidq) [['Wee1', a1], ['Cdc25', a2], ['APC', a3], ['p53', a4]].forEach(function(e0){ if(!off[e0[0]]) return; z = r * 0.62; var X0 = e0[1][0], Y0 = e0[1][1]; [[7, '#fff'], [3.6, '#C6401F']].forEach(function(w){ c.beginPath(); c.moveTo(X0 - z, Y0 - z); c.lineTo(X0 + z, Y0 + z); c.moveTo(X0 + z, Y0 - z); c.lineTo(X0 - z, Y0 + z); c.lineCap = 'round'; c.lineWidth = w[0]; c.strokeStyle = w[1]; c.stroke(); }); });
      var W2 = G.eb[0] - 4, sN = nar ? 13 : 16, sR = nar ? 11 : 13.5, dy = r + (nar ? 9 : 13); [['Wee1', a1, 'Wee1', TXC.wee, off.Wee1 ? 'broken' : en.Wee1 > 0.5 ? 'blocks CDK1' : 'off', off.Wee1], ['Cdc25', a2, 'Cdc25', TXC.cdc, off.Cdc25 ? 'broken' : wounded ? 'shut down' : en.Cdc25 > 0.5 ? 'frees CDK1' : 'waiting', off.Cdc25 || wounded], ['APC', a3, 'APC/C', TXC.apc, off.APC ? 'broken' : en.APC > 0.5 ? (off.cyc ? 'parts sisters' : 'destroys cyclin B') : 'off', off.APC], ['p53', a4, 'p53', TXC.p53, off.p53 ? 'broken' : en.p53 > 0.4 ? (G.pw < 450 ? 'shuts G1 gate' : 'shuts the G1 gate') : 'low', off.p53 || en.p53 > 0.4], ['cyc', a5, 'Cyclin B', TXC.cyc, off.cyc ? (G.pw < 450 ? 'indestructible' : 'cannot be destroyed') : G.tall && G.pw >= 450 ? 'can be destroyed' : '', off.cyc]].forEach(function(n){ txt(c, n[1][0], n[1][1] + dy, n[2], { s: sN, w: 900, fg: n[3], max: W2 }); var t = solo() ? (n[0] === 'Cdc25' ? (S.q.done ? 'added' : 'not yet added') : '') : hidq ? '?' : n[4]; if(t) txt(c, n[1][0], n[1][1] + dy + (nar ? 14 : 18), t, { s: sR, w: 800, fg: !hidq && !solo() && n[5] ? P.stop : P.lab, max: W2 }); });
    }

    /* ---- the graph that runs with the cell */
    function drawChart(c, V){
      if(!G.ch) return; var nar = G.nar, x0 = G.px + (nar ? 8 : 12), y0 = G.py + G.sh + 8, w = G.pw - (nar ? 16 : 24), h = G.ch, st = S.st, yb = y0 + h - (nar ? 19 : 24), yt = y0 + (nar ? 25 : 34), Y = function(v){ return mix(yb, yt, clamp(v / 125, 0, 1.02)); }, hidq = hid(), i;
      txt(c, x0 + 2, y0 + (nar ? 12 : 17), 'Cyclin B', { al: 'left', s: nar ? 13 : 15.5, w: 900, fg: P.cyc, halo: false }); c.font = '900 ' + (nar ? 13 : 15.5) + 'px ' + font; var w1 = c.measureText('Cyclin B').width; txt(c, x0 + w1 + (nar ? 16 : 24), y0 + (nar ? 12 : 17), 'CDK1 activity', { al: 'left', s: nar ? 13 : 15.5, w: 900, fg: P.on, halo: false });
      if(hidq){ var v0 = vals(), bw = w / 2 - 14; [[v0.C, CO.cyc[1], x0], [v0.A, CO.on[1], x0 + w / 2 + 6]].forEach(function(b){ var yy = (yt + yb) / 2 - 9; rr(c, b[2], yy, bw, 18, 9); c.fillStyle = dark() ? '#2A3B47' : '#E4EBEF'; c.fill(); rr(c, b[2], yy, Math.max(12, bw * Math.min(1, b[0] / 125)), 18, 9); c.fillStyle = b[1]; c.fill(); txt(c, b[2] + bw / 2, yb + 6, b[0] + '%', { s: nar ? 13 : 15, w: 900, halo: false }); }); return; }
      var span = nar ? 22 : 26, all = st.old.map(function(f){ return [st.T0 - (st.old[st.old.length - 1].t - f.t), f]; }), now = st.T0 + V.t, l; for(i = 0; i < st.fr.length; i++) all.push([st.T0 + st.fr[i].t, st.fr[i]]); l = Math.max(all[0][0], now - span * 0.93); if(all[0][0] > now - span * 0.93) l = all[0][0]; var Xx = function(t){ return x0 + (t - l) / span * w; };
      c.save(); rr(c, G.px + 2, y0 + 1, G.pw - 4, h - 2, 13); c.clip(); var a = null, runs = []; all.forEach(function(p){ if(p[0] < l - 0.3) return; if(!a || a.ph !== p[1].ph){ a = { ph: p[1].ph, t: p[0], e: p[0] }; runs.push(a); } a.e = p[0]; });
      runs.forEach(function(q, j){ var xa = Math.max(x0, Xx(q.t)), xb = Xx(runs[j + 1] ? runs[j + 1].t : q.e); c.fillStyle = q.ph === 'M' ? (dark() ? 'rgba(242,188,75,.16)' : '#FDF1D8') : j % 2 ? (dark() ? 'rgba(255,255,255,.05)' : '#F1F5F7') : (dark() ? 'rgba(255,255,255,.1)' : '#E4ECF0'); c.fillRect(xa, yt - 6, xb - xa, yb - yt + 6); if(xb - xa > 18) txt(c, (xa + xb) / 2, yb + (nar ? 9 : 12), q.ph, { s: nar ? 11.5 : 14, w: 900, halo: false, fg: P.tick }); });
      if(!st.set.off.Wee1 && !st.set.off.Cdc25 && !(st.set.brk)){ c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x0, Y(100)); c.lineTo(x0 + w, Y(100)); c.lineWidth = 1.5; c.strokeStyle = P.tick; c.stroke(); c.setLineDash([]); txt(c, x0 + w - 2, !nar && G.pw < 285 ? Y(100) - 9 : y0 + (nar ? 12 : 17), nar || G.pw < 420 ? '- - trips' : '- - trips the switch', { al: 'right', s: nar ? 11.5 : 13.5, w: 800, fg: P.tick, halo: false }); }
      [['C', P.cyc], ['A', P.on]].forEach(function(q){ c.beginPath(); var on = false; all.forEach(function(p, j){ if(p[0] < l) return; if(j % 3 && j < all.length - 1 && !(p[1].ph === 'M' && p[1].m < 0.05 || p[1].ph === 'G2')) return; c[on ? 'lineTo' : 'moveTo'](Xx(p[0]), Y(p[1][q[0]])); on = true; }); c.lineTo(Xx(now), Y(V[q[0]])); c.lineJoin = 'round'; c.lineWidth = (nar ? 2.6 : 3.4) + (q[0] === 'C' ? 3 : 0); c.strokeStyle = q[1]; c.stroke(); c.beginPath(); c.arc(Xx(now), Y(V[q[0]]), nar ? 4 : 5.5, 0, 7); c.fillStyle = q[1]; c.fill(); }); c.restore();
    }
    function drawDishes(c){ // survival drawn as colonies: 100 cells plated on each dish
      var v = S.q.p.vals, t = [['No X-rays', 'hold', v.u], ['X-rays', 'no hold', v.a], ['X-rays', 'then hold', v.b]], w = G.W / 3, R = Math.min(w * 0.43, G.H * 0.34), y = G.H * 0.44; t.forEach(function(d, i){ var x = w * (i + 0.5), r = M.rng(90 + i), g = c.createRadialGradient(x - R * 0.3, y - R * 0.4, R * 0.1, x, y, R); c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); g.addColorStop(0, '#FFF6DC'); g.addColorStop(1, '#EFD9A2'); c.beginPath(); c.arc(x, y, R * 0.94, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#B99B5E'; c.stroke(); c.beginPath(); c.arc(x, y, R, 0, 7); c.lineWidth = 2.4; c.strokeStyle = '#7C93A0'; c.stroke();
        var n = 0, pts = M.shuffle(r, Array.from({ length: 100 }, function(_, j){ var a = j * 2.39996, q = Math.sqrt((j + 0.5) / 100) * R * 0.85; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); for(; n < d[2]; n++) ball(c, pts[n][0], pts[n][1], R * (0.043 + 0.012 * r()), ['#FFFFFF', '#E3C9A8', '#8C6A3E']);
        var ty = y + R + (G.nar ? 17 : 26); txt(c, x, ty, d[0], { s: G.nar ? 13 : 17, w: 900, max: w - 6 }); txt(c, x, ty + (G.nar ? 16 : 21), d[1], { s: G.nar ? 13 : 17, w: 900, max: w - 6 }); });
      if(!G.nar) txt(c, G.W / 2, G.H - 16, '100 yeast cells plated on each dish. Each survivor grows into a colony', { s: 14, w: 700, fg: P.mut, max: G.W - 30 });
    }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, V = lerpState(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(dishes()){ drawDishes(c); return; }
      if(G.R){ drawCell(c, V); drawGates(c, V);
        if(S.q){ var m = at(V.deg, G.Rm); ball(c, m[0], m[1], G.nar ? 12 : 16, ['#FFFFFF', '#F3E2BC', '#7A5520']); c.beginPath(); c.arc(m[0], m[1], G.nar ? 5 : 7, 0, 7); c.fillStyle = '#8B6FC4'; c.fill(); } }
      drawSwitch(c, V); drawChart(c, V);
    }

    /* ---- words */
    function causeKey(){ var st = S.st, c = st.s, q = st.set; return [X.stage(c, q)[0], X.stop(c, q), q.brk, q.loose, JSON.stringify(q.off), c.C > 1, c.apc > 0.3, S.q ? 1 : 0].join(); }
    function words(){
      var st = S.st, q = st.set; lastKey = causeKey(); if(!S.q) cause.set(X.chain(st.s, q)); var g = X.stage(st.s, q), w = stopped(), broken = X.PARTS.filter(function(p){ return q.off[p.id]; }).map(function(p){ return p.lost; });
      cv.setAttribute('aria-label', dishes() ? 'Three dishes of yeast with ' + [S.q.p.vals.u, S.q.p.vals.a, S.q.p.vals.b].join(', ') + ' colonies.' : solo() ? 'Twelve CDK1 proteins with their cyclins. The numbers are in the table of the question.' : 'A cell on a ring with three gates. ' + (w ? X.HELD[w] : g[0] + ': ' + g[1]) + '. ' + (q.brk ? 'Its DNA is broken. ' : '') + (q.loose ? 'One chromosome is left loose. ' : '') + (broken.length && !hid() ? 'It has ' + broken.join(', ') + '. ' : '') + 'Cyclin B ' + X.pct(vals().C) + ', CDK1 activity ' + X.pct(vals().A) + '.');
      if(!S.q) say((w ? '' : g[0] + ': ') + cause.text()); else if(S.q.play && w) say(X.HELD[w]); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function mid(n, below1){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, ((below1 ? r.bottom : r.top) - z.top) / k + (below1 ? 2 : -2)]; }
    var cue = K.cue(layer, { key: 'cel-cc-dna', text: 'Break the DNA', side: 'above', at: function(){ return mid(bD, false); } });
    var cue2 = K.cue(layer, { key: 'cel-cc-part', text: 'Tap a part to break it', side: 'below', at: function(){ return mid(tp.Wee1.el, true); } });
    var tour = K.tour({ key: 'cel-cc', label: 'Show me how', steps: [
      { id: 'dna', text: 'Break the DNA and watch which gate stops the cell. Mend it, and the cell goes on.', target: function(){ return bD; } },
      { id: 'drag', text: 'Drag the cell round the ring to any stage. Then break the DNA there instead.', target: function(){ return hd.knob; } },
      { id: 'part', text: 'Break a part of the switch. Each one stops the cell somewhere else, or lets it through.', target: function(){ return tab === 'parts' ? tp.Wee1.el : tabs.el.querySelector('[data-v="parts"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q && tab !== 'gates'){ tabs.value('gates'); setTab('gates'); cue.hide(false); } tour.start(true); }
    function cueNow(){ if(tab === 'parts') cue2.show(); else if(!(G && G.nar)) cue.show(); else cue3(); }
    function cue3(){ cueP.show(); }
    var cueP = K.cue(layer, { key: 'cel-cc-dna', text: 'Break the DNA', side: 'below', at: function(){ return mid(bD, true); } });
    var hide0 = cue.hide; cue.hide = function(u){ hide0(u); cueP.hide(u); };
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); cueNow(); if(tour.active()) tour.place(); T.event('cellbiology-tool-mode', { tool: NAME, mode: v }); }
    function show(st){ S.st = st; if(K.reduced() && !S.q) st.play = false; G = null; A.ready = false; syncBtns(); layout(true); words(); run(); }
    var ref = el('div', 'cc-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function nowHtml(){ var st = S.st, g = X.stage(st.s, st.set), w = X.stop(st.s, st.set); return T.dataTable(['Reading', 'Value'], [['Stage', w ? X.HELD[w] : g[0] + ': ' + g[1]], ['Age', M.fixed(st.s.h, 1) + ' h'], ['Cyclin B', X.pct(st.s.C) + ' of its usual peak'], ['CDK1 activity', X.pct(st.s.A)], ['Blocking phosphate', st.s.C < 1 ? 'no pairs yet' : st.s.y > 0.5 ? 'off' : 'on']], 'The cell on the ring'); }
    var nowT = 0; function nowTick(){ if(A.now - nowT < 0.5 || !ref.offsetParent) return; nowT = A.now; var d = ref.querySelector('[data-now]'); if(d) d.innerHTML = nowHtml(); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This cell now</h3><div data-now>' + nowHtml() + '</div>';
      ref.innerHTML = o + '<h3 class="ls-title-l">What each part does, and what you see without it</h3>' + T.dataTable(['Part', 'Its job', 'Without it'], [
        ['p53', 'After DNA damage it turns on p21, which blocks CDK2 in G1', 'Broken DNA no longer stops the cell in G1. It is copied, and the cell stops in G2'], ['Wee1', 'Puts the blocking phosphate on CDK1', 'Mitosis comes early, in a small cell, even with broken DNA'], ['Cdc25', 'Takes the blocking phosphate off', 'The cell stops in G2, full of cyclin B'], ['APC/C', 'Marks securin and cyclin B for destruction', 'Sisters stay joined and CDK1 stays on: metaphase'], ['The tag on cyclin B (degron)', 'Lets the APC/C mark it', 'Sisters part, but CDK1 stays on: the cell never leaves mitosis']]) +
        '<h3 class="ls-title-l">Reading the picture</h3><p>G1, S and G2 are drawn to scale by hours. Mitosis takes one hour and is drawn larger. The cell on the ring is the same cell as the one in the middle. Four chromosomes stand for 46.</p><p>Each of the 12 CDK1 stands for a tenth of the peak amount of cyclin B. Gray is off, amber is on, and a red P is the blocking phosphate. CDK1 itself is there all the time.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The switch has the form of published models of frog eggs: active CDK1 turns Cdc25 up and Wee1 down. Its strengths are set so that it trips at 100% cyclin B, as in Chapter 15. The hours are typical for a human cell in a dish. The other cyclins, the activating phosphate, and the kinases ATM and ATR that carry the damage signal are left out.</p><p>Without p53 a real cell cannot hold a stop in G2 for long. The small cell without Wee1 is what is seen in fission yeast; human cells without it also enter mitosis early, but often damage their DNA and die. Human cells have three kinds of Cdc25, drawn here as one. A cell held in mitosis for many hours slips out or dies. The sisters go to the poles here, as they do with about the usual amount of cyclin B that cannot be destroyed; with several times more, the chromosomes stay at the middle. With a loose chromosome, the others are lined up and the cell is strictly still in prometaphase. Damage in S also slows the copying. In a cell already in mitosis the DNA gates no longer act, so it divides and its daughter stops.</p><p>Repair is not a part of the checkpoint. Here you are the repair enzyme: the checkpoint only gives you the time.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function cur(p, seed){ return { p: p, seed: seed, done: false, play: false, tries: 0, first: null }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); S.q = Z.cur = cur(X.generate(M.rng(seed), Z.type || undefined), seed); openQ(); }
    function startOf(p){ // the cell a question opens with
      if(p.type === 'next') return fresh(X.copy(p.set), p.from); if(p.type === 'part') return fresh(X.copy(p.set), p.answer === 'Wee1' ? X.until(p.set, { ph: 'M', w: 0.12 }) : X.run(p.set).s); /* the cell the table describes */ if(p.type === 'make' || p.type === 'pause') return fresh(X.copy(p.set));
      if(p.type === 'held') return fresh(X.set0(), X.until(X.set0(), { ph: 'G2', w: 2 })); var q = X.copy(p.set, p.when === 'G2' ? { brk: false } : null); return fresh(q, X.until(q, p.when === 'G1' ? { ph: 'G1', w: 7 } : p.when === 'G2' ? { ph: 'G2', w: 0.2 } : { ph: 'S', w: 5 }));
    }
    function playAnswer(p, set){ // the picture does it
      var st; if(p.type === 'part') st = fresh(X.copy(p.set), X.until(p.set, p.answer === 'p53' ? { ph: 'G1', w: 7 } : { ph: 'S', w: 6 })); else if(p.type === 'make') st = fresh(X.copy(set), X.until(set, { ph: 'G1', w: 7 })); else { st = S.st; if(p.type === 'next') st.set = X.copy(p.after); else st.set = X.copy(p.set); st.done = false; st.wait = 0; st.acc = 0; }
      st.play = true; S.st = st; S.q.play = true; if(K.reduced()){ var n = 0; while(!st.done && !X.stop(st.s, st.set) && n++ < 2500) push(st); for(n = 0; n < 40 && !st.done; n++) push(st); }
    }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; if(!q.st) q.st = startOf(p); q.st.play = q.play;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'cc-form'), msg = el('div', 'cc-msg'), sol = el('ol', 'cc-sol'), act = el('div', 'cc-act'), ops = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.table) form.appendChild(el('table', 'cc-tab', '<tbody>' + p.table.map(function(r){ return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody>'));
      if(p.options){ var fs = el('fieldset', 'cc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'cc-op', '<input type="radio" name="cc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri cc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; q.play = false; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, make ? S.st.set : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ playAnswer(p, X.copy(S.st.set)); q.st = S.st; A.ready = false; syncBtns(); if(K.reduced()){ snap(); fade(); } words(); run(); seeTop(); }
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        var mine = X.copy(S.st.set); if(!/held|pause/.test(p.type)) playAnswer(p, make ? (shown ? X.copy(p.way) : mine) : null);
        q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? (shown ? cap(X.words(p.set, p.way)) + ', and it ' + X.SAY[p.goal.end] : 'It ' + X.SAY[p.goal.end]) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = (make && !shown ? X.walk(mine, X.run(mine)) : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(/stop|part|make/.test(p.type)) act.appendChild(btn('Open this cell in Explore', 'cc-quiet', function(){ EX.parts = fresh(X.copy(S.st.set)); tab = 'parts'; tabs.value('parts'); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'cc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(NAME, [{ id: NAME + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('cellbiology-drill-check', { tool: NAME, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); G = null; if(K.reduced()) A.ready = false; layout(true); syncBtns(); words(); if(K.reduced()) fade(); run(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(q.done) finish(false);
    }
    function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var d = s.root.querySelector('.ls-dock'); if(narrow() && d && d.scrollIntoView) d.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); cueNow(); }
      refHtml(); if(user) T.event('cellbiology-tool-mode', { tool: NAME, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.gates); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = cur(X.generate(M.rng(+sd[1]), Z.type || undefined), +sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cueNow();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__cc = { paint: paint, S: S, A: A, X: X, G: function(){ return G; }, goals: goals, goTo: goTo, set: function(f){ touch(function(){ f(S.st.set); }); } };
  });
})();
