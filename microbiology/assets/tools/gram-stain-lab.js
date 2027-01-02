/* Gram Stain Lab (microbiology/tools/gram-stain-lab.html): docs/tools-v2-gram-stain-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each step acts on the wall, so a skipped or mistimed step gives a wrong color.
   A bench with four bottles and a slide; above it the cells through the lens, and one wall of each kind up close. Tab 1: the
   student pours the bottles one after the other. Tab 2: a finished slide, and any one time can be changed.

   S.st is what is set: { t: seconds of each step (0 = left out), up: steps done, sel: the bottle whose time the knob sets, old }.
   A.t is what the picture shows now: it runs to S.st.t, and the lens, both walls, the slide and the cause line all read A.t, so
   they never disagree. Model: MbiMath.gramStainLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.gramStainLab;
  if(!T || !X) return;
  var esc = T.esc, STEPS = X.STEPS, ID = 'gram-stain-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function rgb(h){ return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function blend(a, b, t){ return [0, 1, 2].map(function(i){ return Math.round(mix(a[i], b[i], t)); }); }
  function css(c, a){ return a == null ? 'rgb(' + c.join() + ')' : 'rgba(' + c.join() + ',' + a + ')'; }

  /* Colors as in the notes' figures: purple dye, pink safranin, green mesh, gold cell membrane, clay outer membrane. */
  var LIQ = ['#5B2A86', '#A65F14', '#86C3DA', '#DB4C7C'], LIQD = ['#36124F', '#6E3B06', '#2B7E9C', '#97204C'];
  var PUR = rgb('#4A2376'), PNK = rgb('#E77F9F'), CLR = rgb('#F1F2EE');
  var C = {
    light: { f0: '#EAF6FA', f1: '#D3EAF2', in0: '#FBF1DC', in1: '#F1DDB4', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', panel: '#FFFFFF', edge: '#5B6B78', b0: '#F3E7D3', b1: '#D9BF97', b2: '#B08E5E', room0: '#EAF1F4', room1: '#D9E5EA', chip: 'rgba(255,255,255,.9)', chipS: 'rgba(11,27,51,.22)' },
    dark: { f0: '#21414D', f1: '#1A3440', in0: '#4A3F2A', in1: '#37301F', lab: '#F6F3EA', halo: 'rgba(12,20,26,.88)', panel: '#16232C', edge: '#8FA3B1', b0: '#4A3D2A', b1: '#382E1F', b2: '#241D13', room0: '#1B2A33', room1: '#14212A', chip: 'rgba(16,26,33,.88)', chipS: 'rgba(255,255,255,.25)' }
  }, P;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---- where the cells lie in the lens: groups dealt into the round field in a fixed order (unit circle) */
  var UNIT = 0.105;
  function group(shape, r){ // one group: its cells as [dx, dy, angle], and its radius, in units of a cell's width
    var i, o = [], a = r() * 6.28;
    if(shape === 'cluster'){ var hex = [[0, 0], [1, 0], [0.5, 0.87], [-0.5, 0.87], [-1, 0], [-0.5, -0.87], [0.5, -0.87], [1.5, 0.87]]; hex.forEach(function(p){ o.push([p[0] * 0.97 + (r() - 0.5) * 0.12, p[1] * 0.97 + (r() - 0.5) * 0.12, 0]); }); return { c: o, R: 1.95 }; }
    if(shape === 'chain'){ var x = 0, y = 0, b = a; for(i = 0; i < 6; i++){ o.push([x, y, 0]); b += (r() - 0.5) * 0.75; x += Math.cos(b) * 0.95; y += Math.sin(b) * 0.95; } var mx = x / 2, my = y / 2; o.forEach(function(p){ p[0] -= mx; p[1] -= my; }); return { c: o, R: 2.7 }; }
    if(shape === 'pair') return { c: [[Math.cos(a) * 0.45, Math.sin(a) * 0.45, a], [-Math.cos(a) * 0.45, -Math.sin(a) * 0.45, a]], R: 1.15 };
    return { c: [[0, 0, a]], R: shape === 'bigrod' ? 1.75 : 1.2 };
  }
  var NG = { cluster: 3, chain: 3, pair: 8, rod: 13, bigrod: 8, curve: 13 };
  function deal(kinds, seed){ // kinds: [{ shape, key }]; large groups first, never two in one place
    var r = M.rng(seed || 5), out = [], put = [], few = kinds.length > 2 ? 0.67 : kinds.length < 2 ? 1.7 : 1;
    kinds.slice().sort(function(a, b){ return NG[a.shape] - NG[b.shape]; }).forEach(function(k){
      var n = Math.max(2, Math.round(NG[k.shape] * few)), cells = [];
      for(var i = 0; i < n; i++){ var g = group(k.shape, r), R = g.R * UNIT, ok = null; for(var j = 0; j < 260 && !ok; j++){ var a = r() * 6.283, d = Math.sqrt(r()) * (0.95 - R), x = Math.cos(a) * d, y = Math.sin(a) * d; if(put.every(function(q){ return Math.hypot(q[0] - x, q[1] - y) > (q[2] + R) * (j > 160 ? 0.86 : 1); })) ok = [x, y, R]; } if(!ok) continue; put.push(ok); g.c.forEach(function(p){ cells.push({ x: ok[0] + p[0] * UNIT, y: ok[1] + p[1] * UNIT, a: p[2], shape: k.shape, k: k }); }); }
      cells.forEach(function(q, i2){ q.u = i2; q.n = cells.length; out.push(q); });
    });
    return out;
  }

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function blank(){ return { kind: 'do', t: [0, 0, 0, 0], up: 0, sel: -1, old: false }; }
    function full(){ return { kind: 'fix', t: X.DEF.slice(), up: 4, sel: 2, old: false }; }
    var EX = { do: blank(), fix: full() }, tab = 'do', S = { mode: 'explore', q: null, st: EX.do }, G = null, dpr = 1, font = 'sans-serif', bg = null, CELLS = [], SPR = {};
    var KNOWN = ['staph', 'coli'];

    /* ---- the stage */
    var stage = el('div', 'gs-stage'), WHY = { do: 'The alcohol wash tests what each wall can hold', fix: 'One wrong step, and a cell comes out in the wrong color' };
    var head = K.head({ purpose: WHY.do, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'do', items: [{ value: 'do', label: 'Do the stain' }, { value: 'fix', label: 'Change a step' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'gs-scene', '<svg class="gs-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="gs-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'gs-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the cells have these colors' }), why = el('div', 'gs-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }

    /* ---- controls on the picture */
    function pill(cls, icon, text, fn){ var b = el('button', 'gs-b ' + cls, K.icon(icon) + '<span>' + text + '</span>'); b.type = 'button'; b.addEventListener('click', fn); layer.el.appendChild(b); return b; }
    var bNew = pill('is-new-slide', 'again', 'New slide', function(){ first(); if(S.st.kind === 'do') EX.do = S.st = blank(); else EX.fix = S.st = full(); if(tab === 'do' && !S.q) cue.show(); set(); });
    var bUndo = pill('is-undo', 'again', 'Undo', undo);
    var bOld = pill('is-old', 'dot', 'Old culture', function(){ first(); S.st.old = !S.st.old; set(); T.event('microbiology-tool-set', { tool: ID, what: 'culture' }); });
    bUndo.querySelector('svg').remove(); bUndo.insertAdjacentHTML('afterbegin', '<svg class="tk2-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>');
    bOld.querySelector('svg').remove(); bOld.insertAdjacentHTML('afterbegin', '<i class="gs-sw" aria-hidden="true"></i>');
    var taps = STEPS.map(function(d, i){ var t = K.tap(layer, { label: d.name, box: [0, 0, 1, 1], chip: false, onClick: function(){ tapBottle(i); } }); t.el.classList.add('gs-tap'); t.el.classList.remove('is-new'); return t; });
    var kn = null, knFor = -2;
    function knob(){ // each step has its own times, so the knob is made again for it
      var i = S.st.sel; if(i === knFor) { if(kn) kn.value(idx(i, S.st.t[i])); return; } if(kn) kn.el.remove(); kn = null; knFor = i; if(i < 0) return; var d = STEPS[i], L = d.stops;
      kn = K.drag(layer, { key: 'mbi-gs-' + d.id, label: 'Seconds of ' + d.low, min: 0, max: L.length - 1, step: 1, value: idx(i, S.st.t[i]), track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return L[v] ? L[v] + ' seconds' : 'left out'; },
        onInput: function(v){ S.st.t[S.st.sel] = L[v]; first(); A.fast = true; A.lit = 0.7; if(S.q) S.q.touched(); tour.did('time'); set(true); } });
      kn.el.classList.add('is-' + d.id);
    }
    function idx(i, v){ var L = STEPS[i].stops, b = 0; L.forEach(function(x, j){ if(Math.abs(x - v) < Math.abs(L[b] - v)) b = j; }); return b; }
    function tapBottle(i){
      var st = S.st; if(!canTap()) return; if(S.q && S.q.p.lock === i){ S.q.locked(i); return; } first();
      if(st.kind === 'do'){
        if(i + 1 > st.up || !st.t[i]){ for(var j = i + 1; j < 4; j++) st.t[j] = 0; st.t[i] = STEPS[i].def; A.fast = false; if(i === 0) tour.did('cv'); if(i === 2) tour.did('alc'); }
        else for(j = i + 1; j < 4; j++) st.t[j] = 0; // back to an earlier step: the slide as it was then
        st.up = i + 1;
      }
      st.sel = i; T.event('microbiology-tool-set', { tool: ID, what: STEPS[i].id }); set();
    }
    function undo(){ var st = S.st, i = st.up - 1; first(); while(i >= 0 && !st.t[i]) i--; if(i >= 0) st.t[i] = 0; while(i > 0 && !st.t[i - 1]) i--; st.up = Math.max(0, i); st.sel = st.up - 1; set(); }
    function canTap(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function bottles(){ return !S.q || S.q.done || /look|wall|make/.test(S.q.p.type); }
    function hid(){ return !!S.q && !S.q.done && !S.q.show && /look|wall|make/.test(S.q.p.type); }
    function walls(){ return !S.q || S.q.done || /look|wall|make/.test(S.q.p.type); }
    function hasKnob(){ return canTap(); }
    function sync(){
      var st = S.st, on = canTap(); knob(); if(kn) kn.hide(!on || S.q && S.q.p.lock === st.sel);
      taps.forEach(function(t, i){ t.el.hidden = !on; t.pressed(st.sel === i); var d = STEPS[i], v = st.t[i]; t.el.setAttribute('aria-label', d.name + ', step ' + (i + 1) + ', ' + (v ? v + ' seconds' : st.kind === 'do' && i >= st.up ? 'not used yet' : 'left out') + (st.kind === 'do' && !v ? '. Pour it.' : '')); });
      bNew.hidden = !!S.q; bNew.querySelector('span').textContent = st.kind === 'do' ? 'New slide' : 'Usual steps'; bNew.setAttribute('aria-label', bNew.textContent); bNew.title = bNew.textContent; bUndo.hidden = !!S.q || st.kind !== 'do'; bUndo.disabled = !st.up; bUndo.setAttribute('aria-label', 'Undo the last step'); bUndo.title = 'Undo the last step';
      bOld.hidden = !!S.q || st.kind !== 'fix'; bOld.setAttribute('aria-pressed', String(!!st.old)); place();
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(S.q){ scene.style.height = (ph ? (hasKnob() ? 540 : walls() ? 470 : bottles() ? 330 : 290) : walls() ? (hasKnob() ? 700 : 660) : 540) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 540 : 650, ph ? 590 : 780) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, one = S.q && S.q.p.one, g = { W: W, H: H, nar: nar, stk: W < 880 && (nar || !S.q || H >= 600), B: bottles(), Kn: hasKnob(), w: walls(), one: !!one }, pad = nar ? 6 : 14;
      // the bench: bottles, slide, time
      if(nar){
        g.bh = g.B ? (g.Kn ? 196 : 158) : 54; g.by = H - g.bh; g.bw = W / 4; g.bx = 0; g.bT = g.by + 7; g.bB = g.bT + 53;
        g.sx0 = 14; g.sx1 = W - 14; g.sy = g.B ? g.bB + 51 : g.by + 9; g.sh = 22; g.kx0 = 112; g.kx1 = W - 26; g.ky = H - 25;
      } else {
        var short = H < 470; g.bh = g.B ? (g.Kn ? (short ? 150 : clamp(H * 0.33, 158, 196)) : 148) : 88; g.by = H - g.bh; g.bw = clamp(W * 0.11, 84, 104); g.bx = 14; g.bT = g.by + (short ? 8 : 14); g.bB = H - 42; g.bB = Math.min(g.bB, g.bT + 116);
        var side = S.q || g.stk ? 0 : 150; g.sx0 = g.B ? g.bx + 4 * g.bw + 18 : W * 0.2; g.sx1 = g.B ? W - 20 - side : W * 0.8; g.sh = 30; g.sy = g.B ? (g.Kn ? g.by + g.bh * 0.37 : g.by + g.bh * 0.52) : g.by + 22; g.kx0 = g.sx0 + (g.stk ? 102 : 176); g.kx1 = g.sx1 - (S.q ? 44 : 26); g.ky = H - (short ? 27 : 36); g.btx = W - side + 6;
      }
      // the lens and the two walls above it
      var top = pad, bot = g.by - (nar ? 5 : 12), keyH = g.w ? (nar ? 17 : 24) : 0;
      if(nar){
        var lh = g.w ? clamp((bot - top) * 0.44, 118, 168) : bot - top; g.R = Math.min(lh / 2 - 2, W * 0.36); g.lx = W / 2; g.ly = top + lh / 2; g.wT = top + lh + 6; g.wB = bot - keyH; var ww = one ? W - 2 * pad : (W - 2 * pad - 6) / 2; g.wx = [pad, one ? pad : pad + ww + 6]; g.ww = ww; g.kyT = bot - keyH / 2;
      } else if(g.stk && g.w && !one){ // a tablet: the lens over the two walls
        lh = clamp((bot - top) * 0.42, 130, 270); g.R = lh / 2 - 3; g.lx = W / 2; g.ly = top + lh / 2; g.wT = top + lh + 8; g.wB = bot - keyH; ww = (W - 2 * pad - 12) / 2; g.wx = [pad, pad + ww + 12]; g.ww = ww; g.kyT = bot - keyH / 2 + 2;
      } else {
        g.R = g.w ? clamp(Math.min((bot - top - 26) / 2, W * 0.165), 60, 210) : Math.min((bot - top) / 2 - 4, 260, (W - 316) / 2); g.wT = top; g.wB = bot - keyH; g.lx = W / 2; g.ly = g.w ? top + (bot - top) / 2 - 10 : top + (bot - top) / 2; ww = W / 2 - g.R - pad - 20; g.wx = [pad, W - pad - ww]; g.ww = ww; g.kyT = bot - keyH / 2 + 2;
        if(one){ g.lx = pad + g.R + 6; g.ww = W - pad - (g.lx + g.R + 22); g.wx = [g.lx + g.R + 22, 0]; }
        else if(!g.w){ g.lx = W < 880 ? g.R + 20 : Math.max(g.R + 20, W * 0.36); }
      }
      G = g; bg = null; SPR = {}; field(); sitesTo(true); sync(); if(A.new){ A.new = false; snap(); } paint();
    }
    function field(){ // which cells lie in the lens
      var q = S.q, p = q && q.p, ks; if(p && p.one) ks = [{ shape: p.one.shape, g: p.one.kind }]; else { var pr = p ? p.pair : KNOWN; ks = [{ shape: X.SPEC[pr[0]].shape, g: 'pos', sp: pr[0] }, { shape: X.SPEC[pr[1]].shape, g: 'neg', sp: pr[1] }]; if(p && p.unknown) ks.push({ shape: p.unknown.shape, g: p.unknown.g, un: true }); }
      var key = JSON.stringify(ks); if(field.key !== key){ field.key = key; CELLS = deal(ks, q ? 11 + q.seed % 40 : 5); } field.ks = ks;
    }
    function place(){
      if(!G) return; taps.forEach(function(t, i){ t.place([G.bx + G.bw * i + 2, G.bT - 4, G.bw - 4, G.nar ? 101 : G.bB - G.bT + 42]); });
      if(kn) kn.place([G.kx0, G.ky, G.kx1, G.ky]);
      if(G.stk){ [bNew].forEach(function(b){ b.style.left = G.nar ? '6px' : '14px'; b.style.top = G.nar ? '6px' : '14px'; b.style.right = ''; }); [bUndo, bOld].forEach(function(b){ b.style.right = G.nar ? '6px' : '14px'; b.style.left = ''; b.style.top = G.nar ? '6px' : '14px'; }); }
      else { [bUndo, bOld].forEach(function(b){ b.style.left = G.btx + 'px'; b.style.right = ''; b.style.top = G.by + G.bh / 2 - 50 + 'px'; }); bNew.style.left = G.btx + 'px'; bNew.style.right = ''; bNew.style.top = G.by + G.bh / 2 + 4 + 'px'; }
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ what moves */
    var A = { t: [0, 0, 0, 0], fl: 0, fi: 0, lit: 0, rinse: 0, pour: null, fast: true, sites: [], new: true, cover: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function goal(){ return hid() ? [0, 0, 0, 0] : S.st.t; }
    function wallKind(i){ var p = S.q && S.q.p; if(p && p.one) return p.one.kind; return i ? 'neg' : X.kindOf('pos', S.st.old); }
    function snap(){ A.t = goal().slice(); A.pour = null; A.fl = 0; A.lit = 0; A.rinse = 0; A.cover = hid() ? 1 : 0; sitesTo(true); }
    function busy(){ var g = goal(); return !!A.pour || A.t.some(function(v, i){ return Math.abs(v - g[i]) > 0.01; }); }
    // where dye can sit in each wall: u across, v from the top of the wall to the cell membrane; dealt once
    function sitesTo(fast){
      if(!G) return; var key = G.ww + '-' + G.one + '-' + G.w; if(A.siteKey !== key){ A.siteKey = key; A.sites = []; fast = true; for(var w = 0; w < (G.one ? 1 : 2); w++){ var r = M.rng(31 + w), nx = clamp(Math.round(G.ww / (G.nar ? 21 : 36)), 7, 22), L = []; for(var i = 0; i < nx * 2; i++) L.push({ w: w, u: ((i % nx) + 0.5 + (r() - 0.5) * 0.6) / nx, v: (Math.floor(i / nx) + 0.15 + r() * 0.7) / 2, a: r() * 6.28, o: 1, on: 0 }); M.shuffle(r, L).forEach(function(q, j, all){ q.k = (j + 0.5) / all.length; q.saf = false; A.sites.push(q); }); for(i = 0; i < nx; i++) A.sites.push({ w: w, u: (i + 0.5 + (r() - 0.5) * 0.5) / nx, v: 0.1 + r() * 0.8, a: r() * 6.28, saf: true, k: ((i * 5) % nx + 0.5) / nx, o: 1, on: 0 }); } }
      A.sites.forEach(function(q){ var f = keep(q.w); q.on = q.saf ? (q.k < f.s ? 1 : 0) : (q.k < f.p ? 1 : 0); if(fast) q.o = q.on ? 0 : 1; });
    }
    function keep(w){ var f = X.field(wallKind(w), A.t), c = X.cell(wallKind(w), A.t, 1); return { p: f.p, c: c.c, s: c.s, a: c.a }; }
    function set(dragging){ // S.st changed
      sync(); if(K.reduced()){ snap(); words(); paint(); if(!dragging && cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); return; } words(); run();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, i, g = goal(), sp = S.q ? 1.5 : 1, moved = false; last = t; now0 += dt;
      // times that go down run back at once; times that go up are poured one after the other
      for(i = 0; i < 4; i++) if(A.t[i] > g[i]){ A.t[i] = Math.max(g[i], A.t[i] - Math.max((A.t[i] - g[i]) * dt * 12, dt * 12)); moved = true; if(A.fast) A.fi = i; }
      if(A.pour && !g[A.pour.i]) A.pour = null;
      for(i = 0; i < 4; i++) if(A.t[i] < g[i]){
        if(A.fast) A.t[i] = Math.min(g[i], A.t[i] + Math.max((g[i] - A.t[i]) * dt * 12, dt * 12));
        else { if(!A.pour || A.pour.i !== i) A.pour = { i: i, u: 0 }; if(A.pour.u > 0.42) A.t[i] = Math.min(g[i], A.t[i] + dt * sp * (i === 2 ? Math.max(g[i], 8) / 1.5 : Math.max(g[i], 20) / 1.0)); }
        A.fi = i; A.lit = 0.35; moved = true; break;
      }
      if(A.pour){ A.pour.u += dt * sp / 1.15; if(A.pour.u >= 1) A.pour.u = A.t[A.pour.i] < g[A.pour.i] ? 0.999 : 2; if(A.pour.u >= 2) A.pour = null; }
      var was = A.lit; A.lit = Math.max(0, A.lit - dt); if(was > 0 && !A.lit) A.rinse = 1; A.rinse = Math.max(0, A.rinse - dt / 0.7);
      A.fl = clamp(A.fl + (A.lit > 0 ? 1 : -1) * dt * 5, 0, 1); A.cover = clamp(A.cover + (hid() ? 1 : -1) * dt * 4, 0, 1);
      sitesTo(false); A.sites.forEach(function(q){ q.o = clamp(q.o + (q.on ? -1 : 1) * dt * 1.7, 0, 1); });
      if(moved) words(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.i ? 'italic ' : '') + (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, s, w){ c.font = (w || 800) + ' ' + s + 'px ' + font; return c.measureText(t).width; }
    function chip(c, x, y, t, o){ var sz = o.s || 13, w = wid(c, t, sz, 800) + 14, h = sz + 9; x = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x; rr(c, x, y - h / 2, w, h, h / 2); c.fillStyle = P.chip; c.fill(); c.lineWidth = 1; c.strokeStyle = P.chipS; c.stroke(); txt(c, x + 7, y + 0.5, t, { al: 'left', s: sz, w: 800, halo: false }); return w; }
    function bead(k){ if(SPR[k]) return SPR[k]; var R = G.nar ? 4.3 : 6.4, h = R + 1.5, v = SPR[k] = document.createElement('canvas'), c = v.getContext('2d'), I = k === 'om' ? ['#F6D3C2', '#C77B58', '#7E4127'] : ['#FFE7B0', '#D79A3C', '#8A5A17']; v.width = v.height = Math.ceil(h * 2 * dpr); c.scale(dpr, dpr); var g = c.createRadialGradient(h - R * 0.35, h - R * 0.4, R * 0.1, h, h, R * 1.1); g.addColorStop(0, I[0]); g.addColorStop(1, I[1]); c.beginPath(); c.arc(h, h, R, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = I[2]; c.stroke(); v.R = R; v.h = h; return v; }

    function drawBg(){ // the room, the bench: all that never moves
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, i, r = M.rng(3); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, G.by); g.addColorStop(0, P.room0); g.addColorStop(1, P.room1); c.fillStyle = g; c.fillRect(0, 0, W, G.by + 2);
      g = c.createLinearGradient(0, G.by, 0, H); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, G.by, W, H - G.by); c.fillStyle = P.b2; c.globalAlpha = 0.5; c.fillRect(0, G.by, W, 2);
      c.strokeStyle = P.b2; c.lineWidth = 1; for(i = 0; i < 11; i++){ c.globalAlpha = 0.1 + r() * 0.12; var y = G.by + 8 + r() * (G.bh - 10); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 12, W * 0.6, y + (r() - 0.5) * 12, W, y + (r() - 0.5) * 6); c.stroke(); } c.globalAlpha = 1;
      // the cone from the slide up to the lens
      c.beginPath(); var sx = (G.sx0 + G.sx1) / 2; if(!G.nar){ c.moveTo(sx - 12, G.sy + 4); c.lineTo(G.lx - G.R * 0.72, G.ly + G.R * 0.7); c.lineTo(G.lx + G.R * 0.72, G.ly + G.R * 0.7); c.lineTo(sx + 12, G.sy + 4); c.closePath(); c.fillStyle = dark() ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.55)'; c.fill(); }
      if(G.w && !G.stk && !G.one) leaders(c);
      c.save(); c.shadowColor = 'rgba(8,24,40,.32)'; c.shadowBlur = 12; c.shadowOffsetY = 3; c.fillStyle = P.panel; if(G.w) for(i = 0; i < (G.one ? 1 : 2); i++){ rr(c, G.wx[i], G.wT, G.ww, G.wB - G.wT, G.nar ? 11 : 16); c.fill(); } c.beginPath(); c.arc(G.lx, G.ly, G.R, 0, 7); c.fillStyle = '#2B3740'; c.fill(); c.restore();
      return v;
    }
    /* ---- the slide on its two rods over a tray */
    function slide(c){
      var x0 = G.sx0, x1 = G.sx1, y = G.sy, h = G.sh, w = x1 - x0, m = (x0 + x1) / 2, sk = G.nar ? 7 : 12, L = rgb(LIQ[A.fi]);
      rr(c, x0 + 8, y + h * 0.4, w - 16, h + (G.nar ? 6 : 12), 7); var g = c.createLinearGradient(0, y, 0, y + h * 1.6); g.addColorStop(0, '#7C8A93'); g.addColorStop(1, '#C3CDD2'); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#5B6B78'; c.stroke();
      if(A.fl > 0){ c.save(); rr(c, x0 + 12, y + h * 0.95, w - 24, h * 0.45 + (G.nar ? 4 : 9), 4); c.clip(); c.fillStyle = css(L, 0.55 * A.fl); c.fillRect(x0, y + h * 0.95, w, h); c.restore(); }
      [x0 + w * 0.12, x1 - w * 0.12].forEach(function(q){ c.lineWidth = G.nar ? 4 : 6; c.lineCap = 'round'; c.strokeStyle = '#8D99A1'; c.beginPath(); c.moveTo(q - 6, y + h * 1.5); c.lineTo(q + 6, y - 1); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#DCE4E8'; c.beginPath(); c.moveTo(q - 7, y + h * 1.5); c.lineTo(q + 5, y - 1); c.stroke(); });
      function para(a, b){ c.beginPath(); c.moveTo(a + sk, y); c.lineTo(b + sk, y); c.lineTo(b - sk, y + h); c.lineTo(a - sk, y + h); c.closePath(); }
      var a = x0 + 18, b = x1 - 18; para(a, b); g = c.createLinearGradient(a, y, b, y + h); g.addColorStop(0, 'rgba(240,250,253,.95)'); g.addColorStop(0.5, 'rgba(214,235,243,.92)'); g.addColorStop(1, 'rgba(240,250,253,.95)'); c.fillStyle = g; c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#7FA3B3'; c.stroke();
      c.save(); para(a, a + Math.min(w * 0.14, 80)); c.clip(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(a - sk, y, w, h); c.restore();
      // the smear: the mean color of what lies on it
      var ks = field.ks || [], col = [0, 0, 0], al = 0; ks.forEach(function(k){ var q = X.cell(X.kindOf(k.g, S.st.old), A.t, 1), z = shade(q); al += Math.max(q.p, q.s * 0.75); col = col.map(function(v, i){ return v + z[i] / ks.length; }); }); al /= ks.length || 1;
      c.beginPath(); c.ellipse(m, y + h / 2, Math.min(w * 0.17, 92), h * 0.36, 0, 0, 7); c.fillStyle = css(col.map(Math.round), 0.16 + al * 0.62); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(80,100,110,.35)'; c.stroke();
      if(A.fl > 0){ para(a + 3, b - 3); c.fillStyle = css(L, A.fl * (A.fi === 2 ? 0.45 : 0.72)); c.fill(); c.beginPath(); c.ellipse(m - w * 0.16, y + h * 0.3, w * 0.1, h * 0.1, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,' + 0.5 * A.fl + ')'; c.fill(); }
      if(A.rinse > 0){ c.save(); para(a, b); c.clip(); for(var i = 0; i < 9; i++){ var x = a + (b - a) * ((i / 9 + (1 - A.rinse) * 0.9) % 1); c.beginPath(); c.moveTo(x, y - 2); c.quadraticCurveTo(x + 14, y + h / 2, x - 8, y + h + 2); c.lineWidth = 5; c.strokeStyle = 'rgba(120,190,215,' + 0.75 * Math.sin(Math.PI * A.rinse) + ')'; c.stroke(); } c.restore(); }
    }
    /* ---- a bottle, its mouth at (0, 0) and its body below */
    function bottle(c, i, x, y, h, rot, al){
      var w = h * 0.56, bh = h * 0.7, L = LIQ[i], D = LIQD[i]; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = al == null ? 1 : al;
      c.beginPath(); c.moveTo(-1.6, 0); c.lineTo(1.6, 0); c.lineTo(h * 0.055, h * 0.17); c.lineTo(-h * 0.055, h * 0.17); c.closePath(); c.fillStyle = '#F2F5F6'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#5B6B78'; c.stroke();
      rr(c, -w * 0.27, h * 0.16, w * 0.54, h * 0.1, 3); c.fillStyle = '#44525D'; c.fill();
      rr(c, -w / 2, h - bh - h * 0.045, w, bh, w * 0.2); var g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, D); g.addColorStop(0.28, L); g.addColorStop(0.7, L); g.addColorStop(1, D); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = D; c.stroke();
      rr(c, -w * 0.36, h - bh + 2, w * 0.13, bh * 0.72, 3); c.fillStyle = 'rgba(255,255,255,.42)'; c.fill();
      if(!rot){ var r = Math.min(w * 0.3, 15); c.beginPath(); c.arc(0, h - bh * 0.55, r, 0, 7); c.fillStyle = '#fff'; c.fill(); txt(c, 0, h - bh * 0.55 + 1, String(i + 1), { s: r * 1.25, w: 900, halo: false, fg: D }); }
      c.restore();
    }
    function bench(c){
      slide(c); if(!G.B) return; var st = S.st, on = canTap(), h = G.bB - G.bT, m = (G.sx0 + G.sx1) / 2, lock = S.q ? S.q.p.lock : -1;
      STEPS.forEach(function(d, i){
        var x = G.bx + G.bw * (i + 0.5), sel = on && st.sel === i, out = !st.t[i] && (st.kind !== 'do' || i < st.up), fs = G.nar ? 12.5 : 14.5, y = G.bB;
        if(sel){ rr(c, x - G.bw / 2 + 2, G.bT - 4, G.bw - 4, G.nar ? 101 : h + 42, 13); c.fillStyle = dark() ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.72)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = LIQD[i]; if(dark()) c.strokeStyle = LIQ[i]; c.stroke(); }
        c.beginPath(); c.ellipse(x, y - 3, h * 0.33, G.nar ? 4 : 6, 0, 0, 7); c.fillStyle = 'rgba(40,25,5,.22)'; c.fill();
        var po = A.pour && A.pour.i === i && !hid() ? A.pour.u : -1; if(po < 0) bottle(c, i, x, G.bT, h, 0, out ? 0.45 : 1);
        var words = G.nar && i === 0 ? ['Crystal', 'violet'] : [d.name], tm = hid() || S.q && !S.q.done ? st.t[i] : A.t[i], time = out ? (lock === i ? 'locked' : 'left out') : st.t[i] || A.t[i] > 0.5 ? Math.round(tm) + ' s' + (lock === i ? ', fixed' : '') : '';
        if(G.nar){ words.forEach(function(q, j){ txt(c, x, y + 8 + j * 13, q, { s: fs, w: 900 }); }); txt(c, x, y + 8 + (words.length) * 13 + 1, time, { s: 12.5, w: 800 }); }
        else { while(wid(c, words[0], fs, 900) > G.bw - 6) fs -= 0.5; txt(c, x, y + 11, words[0], { s: fs, w: 900 }); txt(c, x, y + 28, time, { s: 14, w: 800 }); }
        if(out && !G.nar){ c.strokeStyle = '#B3261E'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - h * 0.2, G.bT + h * 0.35); c.lineTo(x + h * 0.2, G.bT + h * 0.82); c.moveTo(x + h * 0.2, G.bT + h * 0.35); c.lineTo(x - h * 0.2, G.bT + h * 0.82); c.stroke(); }
        if(out && G.nar){ c.strokeStyle = '#B3261E'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 9, G.bT + 20); c.lineTo(x + 9, G.bT + 40); c.moveTo(x + 9, G.bT + 20); c.lineTo(x - 9, G.bT + 40); c.stroke(); }
      });
      if(A.pour && !hid()){ // out over the slide, tipped, a stream, and back
        var i2 = A.pour.i, u = Math.min(1, A.pour.u), k = ease(Math.min(u / 0.34, (1 - u) / 0.24, 1)), hx = G.bx + G.bw * (i2 + 0.5), ph = G.nar ? h : Math.min(h, 92), tx = m, ty = G.sy - (G.nar ? 17 : 24), rot = k * 2.25, X0 = mix(hx, tx, k), Y0 = mix(G.bT, ty, k) - Math.sin(Math.PI * k) * (G.nar ? 6 : 22);
        if(k > 0.96){ c.strokeStyle = LIQ[i2]; c.lineWidth = G.nar ? 3 : 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(X0, Y0 + 1); c.quadraticCurveTo(X0 + 3, Y0 + 8, X0 + 2, G.sy + G.sh * 0.5); c.stroke(); }
        bottle(c, i2, X0, Y0, mix(h, ph, k), rot, 1);
      }
      if(G.Kn && st.sel >= 0 && lock !== st.sel){ // the time line of the bottle in use
        var d2 = STEPS[st.sel], n = d2.stops.length - 1, xa = mix(G.kx0, G.kx1, idx(st.sel, d2.usual[0]) / n), xb = mix(G.kx0, G.kx1, idx(st.sel, d2.usual[1]) / n), val = Math.round(S.q ? st.t[st.sel] : A.t[st.sel]), gone = !st.t[st.sel];
        if(!S.q){ rr(c, xa - 8, G.ky - (G.nar ? 13 : 15), xb - xa + 16, G.nar ? 26 : 30, 13); c.fillStyle = dark() ? 'rgba(120,200,150,.2)' : 'rgba(46,125,80,.17)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = dark() ? '#8FD3A8' : '#2B7A4B'; c.stroke(); if(!G.nar) txt(c, (xa + xb) / 2, G.ky - 25, 'usual', { s: 13, w: 800, fg: dark() ? '#A9E0BD' : '#1F5E39' }); }
        if(G.nar){ txt(c, 9, G.ky - 8, d2.name, { al: 'left', s: 12, w: 900 }); txt(c, 9, G.ky + 9, gone ? 'left out' : val + ' s', { al: 'left', s: 15, w: 900 }); }
        else { var na = d2.name + ':', fs2 = G.stk ? 13 : 16; if(G.stk){ txt(c, G.sx0 - 2, G.ky - 9, d2.name, { al: 'left', s: fs2, w: 900 }); txt(c, G.sx0 - 2, G.ky + 9, gone ? 'left out' : val + ' s', { al: 'left', s: 16, w: 900 }); } else { var w1 = txt(c, G.sx0, G.ky, na, { al: 'left', s: fs2, w: 900 }); txt(c, G.sx0 + w1 + 5, G.ky, gone ? 'left out' : val + ' s', { al: 'left', s: fs2, w: 900 }); } }
      }
    }
    /* ---- the lens */
    function shade(q){ var p = q.p, base = blend(CLR, PNK, q.s); return blend(base, PUR, clamp(p < 0.5 ? p * 0.9 : 0.45 + (p - 0.5) * 1.2, 0, 1)); }
    function cellShape(c, q, r){
      c.beginPath(); if(q.shape === 'rod' || q.shape === 'bigrod'){ var L = r * (q.shape === 'rod' ? 1.12 : 1.5), w = r * (q.shape === 'rod' ? 0.44 : 0.52); rr(c, -L, -w, L * 2, w * 2, w); }
      else if(q.shape === 'curve'){ c.arc(0, r * 1.05, r * 1.55, -Math.PI / 2 - 0.68, -Math.PI / 2 + 0.68); c.arc(Math.sin(0.68) * r * 1.2, r * 1.05 - Math.cos(0.68) * r * 1.2, r * 0.35, -Math.PI / 2 + 0.68, Math.PI / 2 + 0.68); c.arc(0, r * 1.05, r * 0.85, -Math.PI / 2 + 0.68, -Math.PI / 2 - 0.68, true); c.arc(-Math.sin(0.68) * r * 1.2, r * 1.05 - Math.cos(0.68) * r * 1.2, r * 0.35, Math.PI / 2 - 0.68, -Math.PI / 2 - 0.68); c.closePath(); }
      else if(q.shape === 'pair') c.ellipse(0, 0, r * 0.42, r * 0.52, 0, 0, 7); else c.arc(0, 0, r * 0.5, 0, 7);
    }
    function lens(c){
      var R = G.R, x = G.lx, y = G.ly, g, u = UNIT * R;       c.save(); c.beginPath(); c.arc(x, y, R - (G.nar ? 5 : 9), 0, 7); c.clip(); g = c.createRadialGradient(x, y, R * 0.2, x, y, R); g.addColorStop(0, '#FFFEF9'); g.addColorStop(1, '#ECEBDD'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
      var sc = R * (G.nar ? 0.95 : 0.94); CELLS.forEach(function(q){
        var kd = X.kindOf(q.k.g, S.st.old), z = X.cell(kd, A.t, X.factor(kd, q.u, q.n)), col = shade(z), ink = Math.max(z.p, z.s * 0.8); c.save(); c.translate(x + q.x * sc, y + q.y * sc); c.rotate(q.a); cellShape(c, q, u * 1.02);
        c.fillStyle = css(col, mix(0.6, 1, ink)); c.fill(); c.lineWidth = G.nar ? 1 : 1.5; c.strokeStyle = z.p >= 0.5 ? '#241038' : ink > 0.4 ? (z.s >= 0.5 ? '#A33A60' : '#6B5384') : '#9AA5A6'; if(ink <= 0.4) c.setLineDash([3, 2.5]); c.stroke(); c.setLineDash([]);
        if(ink > 0.4){ c.clip(); c.beginPath(); c.ellipse(-u * 0.16, -u * 0.2, u * 0.3, u * 0.14, -0.4, 0, 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); } c.restore();
      });
      if(A.fl > 0){ c.fillStyle = css(rgb(LIQ[A.fi]), 0.2 * A.fl); c.fillRect(x - R, y - R, 2 * R, 2 * R); }
      if(A.cover > 0){ c.globalAlpha = A.cover; g = c.createLinearGradient(x, y - R, x, y + R); g.addColorStop(0, '#DCE6EA'); g.addColorStop(1, '#B9C8CF'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); txt(c, x, y + 2, '?', { s: R * 0.9, w: 900, halo: false, fg: '#33434E' }); c.globalAlpha = 1; }
      c.restore();
      c.beginPath(); c.arc(x, y, R - (G.nar ? 2.5 : 4.5), 0, 7); c.lineWidth = G.nar ? 5 : 9; g = c.createLinearGradient(x - R, y - R, x + R, y + R); g.addColorStop(0, '#8D9AA3'); g.addColorStop(0.4, '#33414B'); g.addColorStop(1, '#151E25'); c.strokeStyle = g; c.stroke();
      c.beginPath(); c.arc(x, y, R - (G.nar ? 9 : 17), 3.5, 4.4); c.lineWidth = G.nar ? 3 : 5; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
      if(!G.nar && G.w && !(G.stk && !G.one)) chip(c, x, y + R + 14, 'through the microscope', { al: 'center', s: 13 });
      if(!G.w) legend(c);
    }
    function icon(c, x, y, shape, r, col, line){ // a small drawing of the kind of cell
      var r0 = M.rng(2), g = group(shape, r0), L = shape === 'chain' ? [[0, 0, 0], [0.9, 0.25, 0], [1.8, 0, 0]] : g.c.slice(0, shape === 'cluster' ? 4 : 9), mx = 0, my = 0; L.forEach(function(p){ mx += p[0] / L.length; my += p[1] / L.length; }); L.forEach(function(p){ c.save(); c.translate(x + (p[0] - mx) * r, y + (p[1] - my) * r); c.rotate(shape === 'pair' ? p[2] : /rod|curve/.test(shape) ? -0.5 : 0); cellShape(c, { shape: shape }, r); c.fillStyle = col; c.fill(); c.lineWidth = 1.2; c.strokeStyle = line; c.stroke(); c.restore(); }); }
    function legend(c){ // which shape is which kind, beside or under the lens
      var ks = field.ks, L = ks.map(function(k){ var q = S.q && S.q.p.unknown; return { shape: k.shape, a: k.un ? 'Unknown' : k.g === 'pos' ? 'Gram-positive' : 'Gram-negative', b: k.un ? q.w : X.SPEC[k.sp].w, un: k.un }; }), nar = G.nar;
      L.forEach(function(k, i){ var x, y; if(nar){ if(i === 0){ x = 8; y = G.ly - G.R + 14; } else if(i === 1){ x = G.W - 8; y = G.ly - G.R + 14; } else { x = 8; y = G.ly + G.R - 30; } } else { x = G.lx + G.R + 34; y = G.ly + (i - (L.length - 1) / 2) * 74; }
        var al = nar && i === 1 ? 'right' : 'left', ix = nar ? (al === 'right' ? x - 16 : x + 16) : x + 22; icon(c, ix, nar ? (i === 2 ? y - 25 : y + 50) : y, k.shape, nar ? 13 : 19, '#FFFFFF', '#3E4B55');
        if(nar){ if(i === 2){ txt(c, x, y - 4, 'Unknown', { al: 'left', s: 13, w: 900 }); k.b.split(' in ').forEach(function(w, j){ txt(c, x, y + 11 + j * 13, (j ? 'in ' : '') + w, { al: 'left', s: 12, w: 700 }); }); } else { txt(c, x, y, k.a.replace('Gram', 'gram').replace(/^g/, 'G'), { al: al, s: 13, w: 900 }); k.b.split(' in ').forEach(function(w, j){ txt(c, x, y + 15 + j * 13, (j ? 'in ' : '') + w, { al: al, s: 12, w: 700 }); }); } }
        else { txt(c, x + 58, y - 10, (k.un ? '' : 'Known ') + (k.un ? k.a : k.a.toLowerCase()), { al: 'left', s: 17, w: 900 }); txt(c, x + 58, y + 12, k.b, { al: 'left', s: 15, w: 700 }); } });
    }
    /* ---- one wall, cut across */
    function wall(c, i){
      var x = G.wx[i], w = G.ww, y0 = G.wT, y1 = G.wB, h = y1 - y0, nar = G.nar, kind = wallKind(i), p = S.q && S.q.p, f = keep(i), al = A.t[2], hdr = nar ? 21 : 34, g, j, r = M.rng(9 + i), R = bead('cm').R;
      c.save(); rr(c, x, y0, w, h, nar ? 11 : 16); c.clip();
      var top = y0 + hdr, mt = R * 2 + (nar ? 13 : 22), inH = clamp((y1 - top) * 0.14, nar ? 15 : 22, 46), mB = y1 - inH, mT = mB - mt; // the cell membrane
      g = c.createLinearGradient(0, top, 0, mT); g.addColorStop(0, P.f0); g.addColorStop(1, P.f1); c.fillStyle = g; c.fillRect(x, top, w, y1 - top); if(A.fl > 0){ c.fillStyle = css(rgb(LIQ[A.fi]), 0.42 * A.fl); c.fillRect(x, top, w, mT - top); }
      if(A.rinse > 0){ c.fillStyle = 'rgba(120,195,225,' + 0.5 * Math.sin(Math.PI * A.rinse) + ')'; c.fillRect(x, top, w, mT - top); }
      g = c.createLinearGradient(0, mT, 0, y1); g.addColorStop(0, P.in0); g.addColorStop(1, P.in1); c.fillStyle = g; c.fillRect(x, mT + mt / 2, w, y1 - mT);
      function row(y, k, open){ var v = bead(k), step = v.R * 2.06, n = Math.ceil(w / step) + 1, t2 = (mt - v.R * 2) / 2; for(var d = 0; d < 2; d++){ var yy = d ? y + mt - v.R : y + v.R; c.strokeStyle = k === 'om' ? '#B9764F' : '#B9853A'; c.lineWidth = nar ? 1 : 1.5; for(j = 0; j < n; j++){ var bx = x + j * step + v.R * 0.4, hole = open ? gap((bx - x) / w, open) : 0; if(hole >= 1) continue; c.globalAlpha = 1 - hole; c.beginPath(); c.moveTo(bx - v.R * 0.35, yy); c.lineTo(bx - v.R * 0.35, yy + (d ? -1 : 1) * t2); c.moveTo(bx + v.R * 0.35, yy); c.lineTo(bx + v.R * 0.35, yy + (d ? -1 : 1) * t2); c.stroke(); c.drawImage(v, bx - v.h, yy - v.h, v.h * 2, v.h * 2); } } c.globalAlpha = 1; }
      function gap(u, o){ var z = 0; [0.2, 0.52, 0.82].forEach(function(m, q){ var hw = (0.085 + 0.015 * q) * o; z = Math.max(z, clamp((hw - Math.abs(u - m)) / 0.02 + 0.5, 0, 1) * (o > 0.02 ? 1 : 0)); }); return z; }
      function mesh(a, b, n, broken){ // n layers of chains with cross-links between them
        var dy = n > 1 ? (b - a) / (n - 1) : 0, sx = nar ? 15 : 24, lw = nar ? 3 : 4.6, q; c.lineCap = 'butt'; c.strokeStyle = dark() ? '#8CCB94' : '#7FB083'; c.lineWidth = nar ? 1.8 : 2.8; if(n > 1) for(q = 0; q < n - 1; q++) for(j = 0; j * sx < w + sx; j++){ var lx = x + j * sx + (q % 2) * sx / 2; if(broken && (j * 7 + q * 5) % 9 < 4) continue; c.beginPath(); c.moveTo(lx, a + q * dy); c.lineTo(lx, a + (q + 1) * dy); c.stroke(); }
        c.strokeStyle = dark() ? '#54AF60' : '#2B6A2F'; c.lineWidth = lw; for(q = 0; q < n; q++){ var yy = a + q * dy, seg = w / 5; for(j = 0; j < 5; j++){ if(broken && (j * 3 + q * 2) % 7 < 2){ c.beginPath(); c.moveTo(x + j * seg, yy); c.lineTo(x + (j + 0.42) * seg, yy); c.stroke(); } else { c.beginPath(); c.moveTo(x + j * seg, yy); c.lineTo(x + (j + 1) * seg + 0.5, yy); c.stroke(); } } }
      }
      var space = mT - top, dry = clamp(al / 8, 0, 1), W0, a, b, L = []; // W0: the wall's top edge
      if(kind === 'pos' || kind === 'weak'){ b = mT - (nar ? 5 : 8); var full = space - (nar ? 26 : 44); a = b - full * (1 - 0.24 * dry); W0 = a; c.lineCap = 'round'; c.strokeStyle = '#B4541A'; c.lineWidth = nar ? 2 : 3.2; [0.13, 0.42, 0.71, 0.93].forEach(function(u, q){ c.beginPath(); for(j = 0; j <= 18; j++){ var yy = mix(a - (nar ? 13 : 22), mT - 1, (j / 18) * (q % 2 ? 0.62 : 1)), xx = x + u * w + Math.sin(j * 0.62 + q) * (nar ? 3 : 6); if(j) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); }); mesh(a, b, clamp(Math.round(full / (nar ? 17 : 27)) + 1, 4, 14), kind === 'weak'); L.push([mix(a, b, 0.5), kind === 'weak' ? 'damaged mesh' : 'thick mesh']); }
      else if(kind === 'neg'){ var oY = top + Math.max(nar ? 17 : 26, space * (nar ? 0.16 : 0.24)); b = mT - (nar ? 12 : 22); row(oY, 'om', clamp(al / 4, 0, 1)); L.push([oY + mt / 2, 'outer membrane']); mesh(b - (nar ? 7 : 11), b, 2); a = b - (nar ? 7 : 11); L.push([b - (nar ? 4 : 6), 'thin mesh']); W0 = oY + mt * 0.6; }
      else { W0 = mT - (nar ? 12 : 20); L.push([mT - (nar ? 22 : 40), 'no mesh']); }
      row(mT, 'cm', 0); L.push([mT + mt / 2, 'cell membrane']);
      geo[i] = { x: x, w: w, y0: y0 + hdr, y1: y1, W0: W0, top: top, kind: kind, y2: kind === 'none' ? mT + R : kind === 'neg' ? mT - 2 : mT - (nar ? 8 : 12), L: L };
      if(!nar) txt(c, x + w - 12, y1 - inH * 0.42, 'inside the cell', { al: 'right', s: 13, w: 800 });
      // the head: which kind, and the color it has now
      c.fillStyle = P.panel; c.fillRect(x, y0, w, hdr); var ks = field.ks[i] || field.ks[0], name = p && p.one ? p.one.name : i ? 'Gram-negative' : 'Gram-positive'; txt(c, x + (nar ? 7 : 14), y0 + hdr / 2 + 1, name, { al: 'left', s: nar ? 12.5 : w < 300 ? 14.5 : 17, w: 900, halo: false }); if(!nar) result(c, i, x + w - 12, y0 + hdr / 2 + 1, 'right');
      c.restore(); rr(c, x, y0, w, h, nar ? 11 : 16); c.lineWidth = 1.8; c.strokeStyle = P.edge; c.stroke(); if(nar && G.one) result(c, 0, x + w - 6, y0 + hdr / 2 + 1, 'right');
    }
    var geo = [];
    function dyes(c, i){ // the dye in one wall, loose or tied into clumps, and safranin; the labels stay on top
      var g = geo[i], nar = G.nar, still = K.reduced(), cl = keep(i).c, ds = nar ? 2.5 : 4; if(!g) return; c.save(); c.beginPath(); c.rect(g.x + 1, g.y0, g.w - 2, g.y1 - g.y0 - 2); c.clip();
      A.sites.forEach(function(q){
        if(q.w !== i || q.o >= 1) return; var o = ease(q.o), x = g.x + q.u * g.w + (still ? 0 : Math.sin(now0 * 0.9 + q.a * 3) * 1.4), y = mix(mix(g.W0 + (nar ? 4 : 7), g.y2, q.v), g.top + 4, o) + (still ? 0 : Math.cos(now0 * 0.8 + q.a) * 1.2);
        if(g.kind === 'neg' && o > 0) x = mix(x, g.x + g.w * [0.2, 0.52, 0.82][Math.floor(q.u * 2.99)], Math.sin(Math.PI * Math.min(1, o * 1.3)) * 0.75); c.globalAlpha = clamp((1 - o) * 1.8, 0, 1);
        if(q.saf) saf(c, x, y, ds * 1.35); else dye(c, x, y, ds, cl, q.a);
      }); c.globalAlpha = 1; g.L.forEach(function(q){ chip(c, g.x + (nar ? 4 : 10), q[0], q[1], { s: nar ? 11 : 13.5 }); }); c.restore();
    }
    function dye(c, x, y, r, cl, a){ var d = mix(r * 2.1, r * 0.98, cl); for(var k = 0; k < 3; k++){ var t = a + k * 2.094; c.beginPath(); c.arc(x + Math.cos(t) * d, y + Math.sin(t) * d, r, 0, 7); c.fillStyle = '#5B2A86'; c.fill(); c.lineWidth = 0.9; c.strokeStyle = '#EDE3F8'; c.stroke(); } if(cl > 0.05){ c.globalAlpha *= cl; for(k = 0; k < 3; k++){ t = a + 1.05 + k * 2.094; c.beginPath(); c.arc(x + Math.cos(t) * r * 1.5, y + Math.sin(t) * r * 1.5, r * 0.62, 0, 7); c.fillStyle = '#E09A3B'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#6E3B06'; c.stroke(); } } }
    function saf(c, x, y, r){ c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fillStyle = '#E8588A'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#fff'; c.stroke(); }
    // the color a kind has now, in a word beside a drawn cell
    function colorNow(i){ var k = field.ks[i]; return X.field(X.kindOf(k.g, S.st.old), A.t); }
    function result(c, i, x, y, al){
      var k = field.ks[i], f = colorNow(i), hd = hid(), t = hd ? '?' : X.cap(f.words), sz = G.nar ? 13 : G.ww < 300 ? 14 : 16, bare = !G.nar && G.ww < 270 && t.length > 10; if(!hd && f.color === 'mixed') t = X.cap(f.words.replace(' and ', ', ')); var w = wid(c, t, sz, 900), W1 = w + (G.nar ? 34 : 50) - (bare ? 28 : 0), x0 = al === 'right' ? x - W1 : al === 'center' ? x - W1 / 2 : x, h = G.nar ? 0 : 26; if(h){ rr(c, x0, y - 13, W1, 26, 13); c.fillStyle = dark() ? 'rgba(255,255,255,.12)' : '#F0F3F5'; c.fill(); }
      var z = X.cell(X.kindOf(k.g, S.st.old), A.t, 1), sh = hd ? [255, 255, 255] : shade(z); if(!bare) icon(c, x0 + (G.nar ? 13 : 23), y, k.shape, 11, css(sh), dark() ? '#E9EEF1' : '#33203F'); txt(c, x0 + (G.nar ? 29 : bare ? 11 : 42), y, t, { al: 'left', s: sz, w: 900, halo: false }); }
    function colorSide(c){ // on a phone the two results stand beside the lens, over their walls
      var both = [0, 1], W = G.W; both.forEach(function(i){ var k = field.ks[i], sp = X.SPEC[k.sp], f = colorNow(i), hd = hid(), x = i ? W - 6 : 6, al = i ? 'right' : 'left', y = G.ly + (S.q ? -18 : 14), z = X.cell(X.kindOf(k.g, S.st.old), A.t, 1); icon(c, i ? x - 16 : x + 19, y, k.shape, 13, css(hd ? [255, 255, 255] : shade(z)), dark() ? '#E9EEF1' : '#33203F');
        txt(c, x, y + 25, X.cap(sp.s), { al: al, s: 12.5, w: 700 }); if(hd) txt(c, x, y + 41, '?', { al: al, s: 14, w: 900 }); else if(f.color !== 'mixed') txt(c, x, y + 41, X.cap(f.color), { al: al, s: 14.5, w: 900 }); else { txt(c, x, y + 41, X.cap(f.words.split(' and ')[0]), { al: al, s: 13, w: 900 }); txt(c, x, y + 55, 'and ' + f.words.split(' and ')[1], { al: al, s: 13, w: 900 }); } });
    }
    function key(c){ // what the small shapes are; only those that are there
      var L = [], nar = G.nar, sz = nar ? 11.5 : 14, h = hid(), any = function(sf){ return A.sites.some(function(q){ return q.saf === sf && q.o < 0.5; }); }; if(!h && any(false)) L.push(['dye', X.cell('pos', A.t, 1).c >= 0.5 ? 'dye with iodine' : 'crystal violet']); if(!h && any(true)) L.push(['saf', 'safranin']); if(!L.length) return;
      var ws = L.map(function(q){ return wid(c, q[1], sz, 800) + (nar ? 20 : 28); }), tot = ws.reduce(function(a, b){ return a + b; }, 0) + (L.length - 1) * 16, xc = nar || G.one ? (G.one && !nar ? G.wx[0] + G.ww / 2 : G.W / 2) : G.wx[0] + G.ww / 2, x = xc - tot / 2;
      function put(x){ L.forEach(function(q, i){ if(q[0] === 'dye') dye(c, x + 8, G.kyT, nar ? 2.6 : 3.8, q[1] === 'dye with iodine' ? 1 : 0, 0.5); else saf(c, x + 8, G.kyT, nar ? 4 : 6); c.globalAlpha = 1; txt(c, x + (nar ? 18 : 24), G.kyT, q[1], { al: 'left', s: sz, w: 800 }); x += ws[i] + 16; }); }
      put(x); if(!nar && !G.one) put(G.wx[1] + G.ww / 2 - tot / 2);
    }
    function nextMark(c){ // the bottle that comes next
      var st = S.st, i = st.up; if(!canTap() || st.kind !== 'do' || i > 3 || busy()) return; var x = G.bx + G.bw * (i + 0.5), pu = K.reduced() ? 0.6 : 0.5 + 0.5 * Math.sin(now0 * 3.4); rr(c, x - G.bw / 2 + 2, G.bT - 4, G.bw - 4, G.nar ? 101 : G.bB - G.bT + 42, 13); c.lineWidth = 2.5; c.setLineDash([7, 5]); c.strokeStyle = css(rgb(dark() ? '#FFFFFF' : LIQD[i]), 0.45 + 0.5 * pu); c.stroke(); c.setLineDash([]);
    }
    var base = null, baseKey = '';
    function paint(){ // the scene is drawn again only when something in it changed; the dye moves on top
      if(!G) return; if(!bg){ bg = drawBg(); base = null; } var c = cx, hd = hid(), k = [A.t.map(function(v){ return v.toFixed(2); }), A.fl.toFixed(2), A.fl > 0 && A.fi, A.rinse.toFixed(2), A.cover.toFixed(2), A.pour && A.pour.u.toFixed(3), S.st.t, S.st.sel, S.st.up, S.st.old, S.st.kind, hd, canTap(), field.key].join('|');
      if(!base){ base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; baseKey = ''; }
      if(k !== baseKey){ baseKey = k; var o = base.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.drawImage(bg, 0, 0); o.setTransform(dpr, 0, 0, dpr, 0, 0); if(G.w){ wall(o, 0); if(!G.one) wall(o, 1); } lens(o); if(G.nar && G.w && !G.one) colorSide(o); bench(o); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(base, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(G.w){ dyes(c, 0); if(!G.one) dyes(c, 1); key(c); } nextMark(c);
    }
    function leaders(c){ // from one cell of each kind out to its wall
      [0, 1].forEach(function(i){ var best = null; CELLS.forEach(function(q){ if(q.k !== field.ks[i] && q.k.g !== field.ks[i].g) return; var v = (i ? -q.x : q.x) + Math.abs(q.y) * 0.7; if(!best || v < best.v) best = { v: v, q: q }; }); if(!best) return; var x = G.lx + best.q.x * G.R * 0.94, y = G.ly + best.q.y * G.R * 0.94, ex = i ? G.wx[1] : G.wx[0] + G.ww; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, G.wT + 40); c.lineTo(ex, G.wB - 12); c.closePath(); c.fillStyle = dark() ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.75)'; c.fill(); });
    }

    /* ---- words */
    var wordKey = '';
    function words(){
      var st = { t: A.t, old: S.st.old }, up = 0, q = S.q, i; for(i = 0; i < 4; i++) if(A.t[i] > 0.05 || S.st.t[i] === 0 && i < S.st.up) up = i + 1; if(S.st.kind !== 'do') up = 4; else up = Math.min(up, S.st.up);
      var parts = X.chain(st, up), k = JSON.stringify([parts, S.st.t, S.st.sel, hid()]); if(k === wordKey) return; wordKey = k;
      if(!q){ cause.set(parts); say(cause.text()); }
      var names = field.ks || [], look = hid() ? 'The colors are hidden.' : names.map(function(n){ var f = X.field(X.kindOf(n.g, S.st.old), A.t); return (n.un ? 'unknown cells' : n.sp ? 'gram-' + (n.g === 'pos' ? 'positive ' : 'negative ') + X.SPEC[n.sp].w : 'cells') + ' ' + f.words; }).join(', ') + '.';
      cv.setAttribute('aria-label', 'A slide with four staining bottles, the cells through a microscope and their walls up close. ' + (bottles() ? STEPS.map(function(d, j){ return d.name + ' ' + (S.st.t[j] ? S.st.t[j] + ' seconds' : S.st.kind === 'do' && j >= S.st.up ? 'not yet used' : 'left out'); }).join(', ') + '. ' : '') + 'In the lens: ' + look); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function mid(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 6]; }
    function knobEl(){ return kn && !kn.el.hidden && kn.el.querySelector('.tk2-knob'); }
    var cue = K.cue(layer, { key: 'mbi-gs-cv', text: 'Tap crystal violet', side: 'above', at: function(){ return mid(taps[0].el); } });
    var cue2 = K.cue(layer, { key: 'mbi-gs-time', text: 'Drag the time', side: 'above', at: function(){ var n = knobEl(); return n ? mid(n) : [0, 0]; } });
    var tour = K.tour({ key: 'mbi-gs', label: 'Show me how', steps: [
      { id: 'cv', text: 'Tap the first bottle. Crystal violet goes into both kinds of wall.', target: function(){ return taps[0].el; } },
      { id: 'alc', text: 'Tap iodine, then alcohol. Watch which wall lets the dye go.', target: function(){ return S.st.up > 1 ? taps[2].el : taps[1].el; } },
      { id: 'time', text: 'Drag the time of the wash. Too short or too long, and the colors are wrong.', target: function(){ return knobEl() || taps[2].el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ if(tab !== 'do'){ tabs.value('do'); setTab('do'); } EX.do = blank(); show(EX.do); cue.hide(false); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); if(v === 'fix') cue2.show(); else if(!S.st.up) cue.show(); if(tour.active()) tour.place(); refHtml(); T.event('microbiology-tool-mode', { tool: ID, mode: v }); }
    function show(st, from){ S.st = st; A.fast = true; A.new = true; A.siteKey = ''; knFor = -2; G = null; wordKey = ''; layout(true); if(from && !K.reduced()){ A.t = from.slice(); A.fast = false; sitesTo(true); } words(); run(); }
    var ref = el('div', 'gs-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ var r = X.result({ t: st.t, old: st.old }); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This slide now</h3>' + T.dataTable(['Step', 'Time', 'Usual here'], STEPS.map(function(d, i){ return [d.name, st.t[i] ? st.t[i] + ' s' : st.kind === 'do' && i >= st.up ? 'not yet' : 'left out', d.usual[0] + ' to ' + d.usual[1] + ' s']; }), 'Gram-positive cells: ' + r.pos.words + '. Gram-negative cells: ' + r.neg.words + '.'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">What each step does</h3><p><b>Crystal violet</b> is a purple dye. It colors all cells. <b>Iodine</b> forms large clumps with it. <b>Alcohol</b> dries and shrinks a thick mesh, so the clumps are caught. It also damages the outer membrane of a gram-negative cell, and the clumps leave through the thin mesh. <b>Safranin</b> is a pink dye for the cells that lost the purple. Purple cells take it up too, but it hardly shows.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>The two walls are cut across. The mesh is peptidoglycan, and the brown threads in the thick one are teichoic acids. A group of three purple dots is dye, and orange dots on it are iodine. Pink diamonds are safranin. In the lens, spheres in clusters are <i>Staphylococcus aureus</i> (gram-positive) and rods are <i>Escherichia coli</i> (gram-negative). Dashed outlines are cells without color.</p>' +
        '<h3 class="ls-title-l">When the colors are wrong</h3>' + T.dataTable(['What you see', 'What may have happened'], [['Both kinds purple', 'Too little alcohol, none at all, or a smear that is too thick'], ['Both kinds pink', 'Too much alcohol, no iodine or no crystal violet'], ['Gram-negative cells colorless', 'No safranin'], ['Gram-positive cells purple and pink', 'An old culture, or a wash that is a little too long']]) +
        '<h3 class="ls-title-l">What is simplified</h3><p>The slide is rinsed with water after every step, and the clock runs fast. Lab instructions differ: some give the dyes 15 s, others a minute. How fast alcohol works depends on the liquid (acetone is much quicker) and on how thick the smear is, so a real wash stops when the liquid runs off clear. The seconds here are a model.</p><p>Extra safranin does no harm here. On a real slide, safranin left on far too long can slowly push the purple dye out of gram-positive cells, so labs stop after about a minute.</p><p>A real thick mesh can be ten times thicker than a thin one, or more. The dye is drawn in the wall, where recent work (2015) finds much of it. Iodine alone would tint cells a little yellow; that is left out.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'gs-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, mk = p.type === 'make'; q.show = false;
      if(!q.st) q.st = { kind: 'fix', t: p.st.t.slice(), up: 4, sel: mk ? (p.lock === 2 ? 1 : 2) : -1, old: p.st.old };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'gs-form'), msg = el('div', 'gs-msg'), sol = el('ol', 'gs-sol'), act = el('div', 'gs-act'), ops = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', 'gs-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'gs-op', '<input type="radio" name="gs-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri gs-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done){ q.show = false; } };
      q.locked = function(i){ msg.innerHTML = '<div class="tk2-note is-info">The ' + STEPS[i].low + ' stays at ' + p.st.t[i] + ' s in this problem. Change another step.</div>'; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, mk ? S.st.t : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(mk){ q.show = true; A.t = [0, 0, 0, 0]; A.fast = false; set(); seeTop(); }
      });
      function finish(shown){
        var had = !hid() && !mk; q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(mk && shown) S.st.t = p.way.slice(); S.st.sel = -1; q.st = S.st; Z.n++; if(q.first && !shown) Z.right++;
        var r = X.result({ t: S.st.t, old: S.st.old }), ans = mk ? 'Gram-positive cells ' + r.pos.words + ', gram-negative cells ' + r.neg.words : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = (mk && !shown ? p.solution.slice(1) : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(!p.one) act.appendChild(btn('Open these steps in Explore', 'gs-quiet', function(){ EX.fix = { kind: 'fix', t: S.st.t.slice(), up: 4, sel: 2, old: S.st.old }; tab = 'fix'; tabs.value('fix'); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'gs-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('microbiology-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); show(S.st, had ? null : [0, 0, 0, 0]); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); if(tab === 'fix') cue2.show(); else if(!S.st.up) cue.show(); }
      refHtml(); if(user) T.event('microbiology-tool-mode', { tool: ID, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'gs-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.do); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__gs = { S: S, A: A, G: function(){ return G; }, busy: busy, cells: function(){ return CELLS; }, now: function(i){ return colorNow(i); }, hid: hid, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
