/* Buffer Lab (biochemistry/tools/buffer-lab.html): docs/tools-v2-buffer-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a buffer holds pH while both forms are there, and gives way when one runs out.
   A beaker on a stirrer with 40 molecules, each with its own H+ on or off, burettes above it, a pH meter in it, and beside it
   the graph of pH against what was added. Tab 1: pick a buffer for the pH you need, then push it with acid or base.
   Tab 2: titrate an acid that gives up one, two or three H+.

   S.st is what is set; A is what the picture shows now. A.v runs to S.st.v, and the molecules, the amounts, the meter, the
   burettes and the point on the graph all read A.v, so they never disagree. The cause line names where it ends.
   Model: BchMath.bufferLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.bufferLab;
  if(!T || !X) return;
  var esc = T.esc, MOL = X.MOL, SLUG = 'buffer-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, as in the notes' figures: orange acid and H+, blue base, violet the pH, green where a buffer works.
     A form's color is [disc light, disc deep, edge]. */
  var OR = ['#FFF3E8', '#F6C9A2', '#B4531A'], BL = ['#EEF9FD', '#A9D6E6', '#1D6F8C'], GO = ['#FFFBE6', '#EBD680', '#8A6D0C'], PL = ['#FBEAF2', '#E2A9C6', '#8C2F5C'], IN = ['#EEEDFB', '#B9B6E6', '#4A479C'], GY = ['#F7F8F8', '#D3DADD', '#76838B'];
  function fc(b, k){ return b === 'phosphate' ? [PL, OR, BL, IN][k] : MOL[b].forms.length === 3 ? [OR, GO, BL][k] : [OR, BL][k]; }
  var C = {
    light: { w0: '#F3F7F8', w1: '#DFE9EC', t0: '#D9B98A', t1: '#B98F5A', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', panel: '#FFFFFF', pS: '#5B6B78', pT: '#0B1B33', grid: '#E3E9EC', ax: '#5B6B78', ph: '#6A3FA0', oth: '#8B98A1', othT: '#55636D', band: 'rgba(76,154,106,.17)', bandT: '#1F6340', a: '#97410F', b: '#14566C', card: 'rgba(255,255,255,.93)', liq0: '#E3F2F8', liq1: '#C4E0EC' },
    dark: { w0: '#22313A', w1: '#1A262D', t0: '#7D6240', t1: '#5F4828', lab: '#F6F3EA', halo: 'rgba(12,20,26,.88)', panel: '#16232C', pS: '#8FA3B1', pT: '#F4F7F8', grid: '#27363F', ax: '#9FB0BB', ph: '#CBB0F2', oth: '#74848F', othT: '#B4C1CA', band: 'rgba(120,205,155,.17)', bandT: '#A9E0BD', a: '#F6C19C', b: '#A6DDEE', card: 'rgba(22,35,44,.94)', liq0: '#C9DFE9', liq1: '#A5C6D5' }
  }, P;
  var ATOM = { C: ['#A9B1B6', '#4D565C', '#2B3237'], O: ['#FF9A8D', '#D23B2A', '#8A1C10'], N: ['#9DB4FF', '#3F5FD0', '#22387F'], P: ['#FFD08A', '#D98A1F', '#8A5410'], S: ['#FFF0A0', '#D9B81F', '#8A7410'] };

  /* The molecules, heavy atoms only: [element, x, y], bonds, and where each H+ that can leave sits (first to leave first). */
  var SH = (function(){
    var h = Math.sqrt(3) / 2, ring = [['N', 0, 0], ['C', h, 0.5], ['C', h, 1.5], ['O', 0, 2], ['C', -h, 1.5], ['C', -h, 0.5]], rb = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
    var tail = [['C', 0, -1], ['C', h, -1.5], ['S', h, -2.6], ['O', h + 1, -2.6], ['O', h - 0.95, -2.75], ['O', h + 0.1, -3.6]], tb = [[0, 6], [6, 7], [7, 8], [8, 9], [8, 10], [8, 11]];
    var pip = ring.map(function(a, i){ return i === 3 ? ['N', 0, 2] : a; });
    return {
      acetate: { a: [['C', -1, 0], ['C', 0, 0.3], ['O', 0.2, 1.4], ['O', 0.95, -0.35]], b: [[0, 1], [1, 2], [1, 3]], s: [[1.85, -0.1]] },
      glycine: { a: [['N', -1.55, -0.3], ['C', -0.55, 0.3], ['C', 0.45, -0.2], ['O', 0.5, -1.3], ['O', 1.4, 0.4]], b: [[0, 1], [1, 2], [2, 3], [2, 4]], s: [[2.2, -0.05], [-2.3, 0.35]] },
      phosphate: { a: [['P', 0, 0], ['O', -0.8, -0.8], ['O', 0.8, -0.8], ['O', 0.8, 0.8], ['O', -0.8, 0.8]], b: [[0, 1], [0, 2], [0, 3], [0, 4]], s: [[1.62, -1.15], [-1.62, -1.15], [1.62, 1.15]] },
      tris: { a: [['C', 0, 0], ['N', 0, -1.1], ['C', -1, 0.3], ['O', -1.7, -0.5], ['C', 1, 0.3], ['O', 1.7, -0.5], ['C', 0, 1.05], ['O', 0.9, 1.7]], b: [[0, 1], [0, 2], [2, 3], [0, 4], [4, 5], [0, 6], [6, 7]], s: [[0, -2.05]] },
      mes: { a: ring.concat(tail), b: rb.concat(tb), s: [[-0.95, -0.45]] },
      hepes: { a: pip.concat(tail, [['C', 0, 3], ['C', -h, 3.5], ['O', -h, 4.5]]), b: rb.concat(tb, [[3, 12], [12, 13], [13, 14]]), s: [[0.95, 2.6]] },
      x1: { a: [], b: [], s: [[0, 0]] }, x2: { a: [], b: [], s: [[-0.5, 0], [0.5, 0]] }
    };
  })();
  Object.keys(SH).forEach(function(k){ // turned to lie flat, centered, and scaled to fit a circle of radius 1
    var m = SH[k], long = k === 'mes' || k === 'hepes', t = function(p){ return long ? [p[1], -p[0]] : p; }, all; m.a = m.a.map(function(a){ var q = t([a[1], a[2]]); return [a[0], q[0], q[1]]; }); m.s = m.s.map(t); if(!m.a.length){ m.k = 1; m.ar = 0; return; }
    all = m.a.map(function(a){ return [a[1], a[2]]; }).concat(m.s); var x = all.map(function(p){ return p[0]; }), y = all.map(function(p){ return p[1]; }), cx = (Math.min.apply(0, x) + Math.max.apply(0, x)) / 2, cy = (Math.min.apply(0, y) + Math.max.apply(0, y)) / 2, R = 0; all.forEach(function(p){ R = Math.max(R, Math.hypot(p[0] - cx, p[1] - cy)); });
    var f = 0.74 / R; m.a.forEach(function(a){ a[1] = (a[1] - cx) * f; a[2] = (a[2] - cy) * f; }); m.s = m.s.map(function(p){ return [(p[0] - cx) * f, (p[1] - cy) * f]; }); m.ar = clamp(f * 0.5, 0.11, 0.24);
  });

  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, q){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, q[0]); g.addColorStop(1, q[1]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(0.7, r * 0.14); c.strokeStyle = q[2]; c.stroke(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { buf: X.buffer('hepes', 7.4), tit: X.titration('acetate') }, need = 7.4, tab = 'buf', S = { mode: 'explore', q: null, st: EX.buf }, G = null, dpr = 1, font = 'sans-serif', bg = null, over = null, overKey = '', SPR = {}, CV = {};

    /* ---- the stage */
    var stage = el('div', 'bl-stage'), WHY = { buf: 'A buffer holds pH while it has plenty of both forms', tit: 'The curve stays flat while two forms are there' };
    var head = K.head({ purpose: WHY.buf, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'buf', items: [{ value: 'buf', label: 'Choose a buffer' }, { value: 'tit', label: 'Titrate an acid', short: 'Titrate' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'bl-row'), chips = el('div', 'bl-chips'); chips.setAttribute('role', 'group'); row.appendChild(chips);
    var bR = el('button', 'bl-b', K.icon('again') + '<span>Start over</span>'); bR.type = 'button'; bR.setAttribute('aria-label', 'Start over'); bR.addEventListener('click', function(){ S.st.v = 0; if(tab === 'buf'){ need = 7.4; EX.buf = X.buffer(S.st.b, need); show(EX.buf); } else { syncKnobs(); change(); } }); row.appendChild(bR);
    var scene = el('div', 'bl-scene', '<svg class="bl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="bl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), hit = el('div', 'bl-hit'); layer.el.appendChild(hit);
    var below = el('div', 'bl-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the pH is where it is' }), why = el('div', 'bl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls: what to put in the flask, how much to add, the pH you need */
    function drawChips(){
      chips.innerHTML = ''; chips.setAttribute('aria-label', tab === 'buf' ? 'Buffer' : 'Acid to titrate');
      (tab === 'buf' ? X.BUFS : X.TITS).forEach(function(b){
        var m = MOL[b], t = tab === 'buf' ? 'pKa ' + X.ph(X.main(b)) : m.pk.length + ' H⁺', nm = tab === 'buf' ? m.name : { acetate: 'Acetic acid', glycine: 'Glycine', phosphate: 'Phosphoric acid' }[b], e = el('button', 'bl-chip', '<b>' + nm + '</b><small>' + t.replace('pKa ', '<i>pKa </i>') + '</small>'); e.type = 'button'; e.dataset.b = b;
        e.setAttribute('aria-pressed', String(S.st.b === b)); e.addEventListener('click', function(){ if(S.q || S.st.b === b) return; var v = S.st.v; if(tab === 'buf'){ EX.buf = X.buffer(b, need); EX.buf.v = v; } else EX.tit = X.titration(b); show(EX[tab]); tour.did('pick'); T.event('biochemistry-tool-set', { tool: SLUG, what: tab === 'buf' ? 'buffer' : 'acid' }); }); chips.appendChild(e);
      });
    }
    var kx = null, kset = null;
    function lim(){ var st = S.st; return st.kind === 'buf' ? [-0.6 * st.T, 0.6 * st.T, st.T / 40] : [0, st.max, st.ml ? 0.1 / st.ml : 0.025]; }
    function addText(v){ var st = S.st; if(st.kind === 'buf') return v ? +M.fixed(Math.abs(v), 2) + ' mmol ' + (v < 0 ? 'acid' : 'base') + ' added' : 'nothing added yet'; if(st.ml) return M.fixed(v * st.ml, 1) + ' mL NaOH added'; return v ? M.fixed(v, 2) + ' NaOH for each molecule' : 'no NaOH yet'; }
    function setV(v){ S.st.v = Math.abs(v) < 1e-6 ? 0 : v; first(); if(S.q) S.q.touched(); if(v) tour.did(tab === 'buf' ? 'push' : 'tit'); change(); }
    function makeKnobs(){ // each state has its own range, so the knob is made again for it
      if(kx) kx.el.remove(); var L = lim();
      kx = K.drag(layer, { key: 'bch-bl-' + S.st.kind, label: S.st.kind === 'buf' ? 'Acid or base added, in millimoles; acid to the left' : S.st.ml ? 'NaOH added, in milliliters' : 'NaOH added for each molecule of acid', min: L[0], max: L[1], step: L[2], value: S.st.v, track: [0, 0, 1, 0], chip: false, valuetext: addText, onInput: setV });
      kx.el.classList.add('is-x');
      if(!kset){ kset = K.drag(layer, { key: 'bch-bl-set', quiet: true, label: 'The pH you need', min: 4, max: 9, step: 0.1, value: need, track: [0, 1, 0, 0], chip: false, tagSide: 'down', tag: function(v){ return X.ph(v, 1); }, valuetext: function(v){ return 'pH ' + X.ph(v, 1); }, onInput: function(v){ need = v; var o = S.st.v; EX.buf = S.st = X.buffer(S.st.b, v); S.st.v = o; first(); change(true); } }); kset.el.classList.add('is-set'); }
    }
    function knobsOn(){ return !S.q || S.q.p.type === 'place' && !S.q.done; }
    function syncKnobs(){ makeKnobs(); var on = knobsOn(); kx.hide(!on); hit.hidden = !on; kset.hide(!!S.q || S.st.kind !== 'buf'); if(!S.q) kset.value(need); place(); }
    function first(){ cue.hide(true); cue2.hide(true); }
    // a press anywhere on the graph moves the same amount
    var hp = null; function hitTo(e){ var r = hit.getBoundingClientRect(), L = lim(), v = mix(L[0], L[1], clamp((e.clientX - r.left) / r.width, 0, 1)); kx.value(v, true); }
    hit.addEventListener('pointerdown', function(e){ if(e.pointerType === 'mouse' && e.button) return; hp = e.pointerId; try{ hit.setPointerCapture(hp); }catch(x){} hitTo(e); if(kx.input) try{ kx.input.focus({ preventScroll: true }); }catch(x){} if(e.pointerType === 'mouse') e.preventDefault(); });
    hit.addEventListener('pointermove', function(e){ if(e.pointerId === hp) hitTo(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ hit.addEventListener(n, function(){ hp = null; }); });

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(S.q){ scene.style.height = (ph ? 500 : 620) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 490 : 600, ph ? 580 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, stk = W < 860, buf = S.st.kind === 'buf', on = knobsOn(), g = { W: W, H: H, nar: nar, stk: stk, buf: buf };
      // the graph panel: right half, or the lower half of a narrow screen
      var pad = nar ? 5 : 14, corner = S.q && window.innerWidth >= 1000 ? 34 : 0; // the frame's full screen button has the corner
      if(stk){ g.gy = Math.round(H * (nar ? 0.45 : 0.47)); g.gx = pad; g.gw = W - 2 * pad; g.gh = H - g.gy - pad; g.fw = W; g.fh = g.gy - (nar ? 4 : 8); } else { g.gw = Math.round(clamp(W * 0.5, 400, 720)); g.gx = W - g.gw - pad; g.gy = pad; g.gh = H - 2 * pad - corner; g.fw = g.gx - 6; g.fh = H; }
      var setOn = buf && !S.q; g.x0 = g.gx + (nar ? 28 : 46); g.x1 = g.gx + g.gw - (setOn ? (nar ? 50 : 78) : nar ? 14 : 26); g.y0 = g.gy + (nar ? 24 : 34); g.kY = on ? g.gy + g.gh - (nar ? 42 : 50) : 0; g.y1 = on ? g.kY - (nar ? 42 : 48) : g.gy + g.gh - (nar ? 40 : 54); g.capY = g.gy + g.gh - (nar ? 11 : 17); g.sX = g.gx + g.gw - (nar ? 24 : 38);
      // the bench: amounts on the left, the beaker, the meter on the right
      var F = g.fw, B = g.fh; g.cw = nar ? 88 : clamp(F * 0.25, 104, 150); g.mw = nar ? 84 : clamp(F * 0.22, 96, 132); g.bench = B - (stk ? (nar ? 20 : 30) : clamp(H * 0.14, 50, 90)); g.sh = nar ? 17 : 28; // stirrer
      g.ml = !stk && F < 600; /* little room: the meter stands over the amounts */ var gap = nar ? 5 : 14, room = F - 2 * pad - g.cw - (g.ml ? 0 : g.mw + gap) - gap; g.bw = Math.min(room, stk ? 330 : 320); g.bx = pad + g.cw + gap + (room - g.bw) / 2; g.bb = g.bench - g.sh; g.bh = Math.min(g.bb - (nar ? 74 : stk ? 90 : 138), g.bw * 1.12); g.bt = g.bb - g.bh; g.mx = F - pad - g.mw - (stk ? 0 : 6); if(!stk) g.mx = Math.min(g.mx, g.bx + g.bw + gap + 10); g.cx = stk ? pad : Math.max(pad, g.bx - gap - g.cw - 6); if(g.ml){ g.mx = g.cx; g.mw = g.cw; }
      g.lv = g.bh * 0.8; g.tip = g.bt + (nar ? 4 : 8);
      g.n = nar ? X.DRAWN / 2 : X.DRAWN; if(A.mols.length > g.n || G && G.n !== g.n) A.mols = [], A.free = []; G = g; bg = over = pan = null; SPR = {}; slots(); place(); molsTo(true); paint();
    }
    function xOf(v){ var L = lim(); return mix(G.x0, G.x1, (v - L[0]) / (L[1] - L[0])); }
    function yOf(p){ return mix(G.y1, G.y0, clamp(p, 0, 14) / 14); }
    function place(){
      if(!G || !kx) return; kx.place([G.x0, G.kY, G.x1, G.kY]); kset.place([G.sX, yOf(4), G.sX, yOf(9)]);
      var k = layer.scale ? layer.scale() || 1 : 1; hit.style.left = (G.x0 - 6) * k + 'px'; hit.style.width = (G.x1 - G.x0 + 12) * k + 'px'; hit.style.top = G.y0 * k + 'px'; hit.style.height = (G.y1 - G.y0) * k + 'px'; hit.style.padding = '0'; [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ the still picture: the wall, the bench, the stirrer */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, by = G.bench, g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, by); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, W, G.H);
      c.strokeStyle = P.pS; c.globalAlpha = 0.1; c.lineWidth = 1; var t = G.nar ? 34 : 56; for(var x = t / 2; x < W; x += t){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, by); c.stroke(); } for(var y = by - t; y > 0; y -= t){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.globalAlpha = 1; // tiles
      g = c.createLinearGradient(0, by, 0, by + 60); g.addColorStop(0, P.t0); g.addColorStop(1, P.t1); c.fillStyle = g; c.fillRect(0, by - (G.nar ? 3 : 8), W, G.H - by + 10); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, by - (G.nar ? 3 : 8), W, 2);
      // the rod that holds the burettes
      var mid = G.bx + G.bw / 2, ry = G.nar ? 24 : 40; g = c.createLinearGradient(0, ry - 4, 0, ry + 4); g.addColorStop(0, '#E8EDF0'); g.addColorStop(1, '#7E8C95'); c.fillStyle = g; rr(c, G.bx - 6, ry - 3, G.bw + 12, 6, 3); c.fill();
      // the stirrer
      var sw = G.bw * 1.08, sx = mid - sw / 2; c.save(); c.shadowColor = 'rgba(10,20,30,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4; g = c.createLinearGradient(0, G.bb, 0, by); g.addColorStop(0, '#F2F5F6'); g.addColorStop(1, '#AEBBC2'); rr(c, sx, G.bb, sw, G.sh, G.nar ? 5 : 8); c.fillStyle = g; c.fill(); c.restore(); c.lineWidth = 1.5; c.strokeStyle = '#6F7E88'; c.stroke();
      c.beginPath(); c.arc(sx + sw - (G.nar ? 13 : 24), G.bb + G.sh / 2, G.nar ? 4 : 7, 0, 7); c.fillStyle = '#4A5B68'; c.fill(); c.fillStyle = '#46B26F'; c.beginPath(); c.arc(sx + (G.nar ? 11 : 20), G.bb + G.sh / 2, G.nar ? 2 : 3.2, 0, 7); c.fill();
      return v;
    }
    /* one molecule: a disc in its form's color, its heavy atoms, and each H+ it still holds as an orange ball */
    function hball(c, x, y, r){ ball(c, x, y, r, ['#FFC79A', '#E8751F', '#8E3B0C']); c.lineCap = 'round'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, r * 0.3); var q = r * 0.48; c.beginPath(); c.moveTo(x - q, y); c.lineTo(x + q, y); c.moveTo(x, y - q); c.lineTo(x, y + q); c.stroke(); }
    function drawMol(c, x, y, r, b, k, hid, disc){
      var m = SH[b], f = hid ? GY : fc(b, k), i; if(disc !== false) ball(c, x, y, r - 0.6, f);
      if(hid){ c.font = '900 ' + Math.round(r * 1.05) + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4A565D'; c.fillText('?', x, y + r * 0.05); return; }
      if(!m.a.length){ var g = c.createRadialGradient(x - r * 0.2, y - r * 0.2, 1, x, y, r * 0.62); g.addColorStop(0, '#C9D1D6'); g.addColorStop(1, '#7C8890'); c.beginPath(); c.ellipse(x, y, r * 0.66, r * 0.42, 0, 0, 7); c.fillStyle = g; c.fill(); }
      c.lineCap = 'round'; c.strokeStyle = '#59646B'; c.lineWidth = Math.max(0.9, r * m.ar * 0.62); m.b.forEach(function(q){ var p = m.a[q[0]], o = m.a[q[1]]; c.beginPath(); c.moveTo(x + p[1] * r, y + p[2] * r); c.lineTo(x + o[1] * r, y + o[2] * r); c.stroke(); });
      m.a.forEach(function(a){ ball(c, x + a[1] * r, y + a[2] * r, r * m.ar, ATOM[a[0]]); });
      for(i = k; i < m.s.length; i++) hball(c, x + m.s[i][0] * r, y + m.s[i][1] * r, r * (m.s.length > 2 ? 0.27 : 0.3));
    }
    function sprite(key, r, fn){ var v = SPR[key]; if(!v){ var h = r + 2; v = SPR[key] = document.createElement('canvas'); v.width = v.height = Math.ceil(h * 2 * dpr); var c = v.getContext('2d'); c.scale(dpr, dpr); fn(c, h, h, r); v.h = h; } return v; }
    function put(c, v, x, y){ c.drawImage(v, x - v.h, y - v.h, v.h * 2, v.h * 2); }
    function molSpr(b, k, hid){ return sprite(hid ? 'q' : b + k, G.r, function(c, x, y, r){ drawMol(c, x, y, r, b, k, hid); }); }
    function ionSpr(k){ return sprite(k, G.r * 0.5, function(c, x, y, r){ if(k === 'h'){ hball(c, x, y, r); return; } ball(c, x, y, r, ['#8FD0E6', '#1D6F8C', '#0E4358']); c.font = '900 ' + Math.max(7, Math.round(r * 0.92)) + 'px ' + font; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OH⁻', x, y + 0.5); }); }

    /* ================================================================ what moves */
    var A = { v: null, mols: [], fly: [], drop: [], ring: [], free: [], due: 0, snap: null, sa: 0, slow: 0 }, raf = 0, last = 0, now0 = 0, seen = true, SL = [];
    function order(n){ return M.shuffle(M.rng(21), Array.from({ length: n }, function(_, i){ return i; })); } var ORDS = { 40: order(40), 20: order(20) };
    // what a question keeps back until it is answered
    function hide(k){ var q = S.q; if(!q || q.done) return false; var t = q.p.type; if(q.show) return k === 'marks' || k === 'others'; return { mols: /choose|share|charge|place/, ph: /after|equiv/, curve: /choose|share|after|equiv|charge/, point: /after|equiv|charge/, marks: /./, others: /./, name: /choose/ }[k].test(t); }
    function range(){ var L = lim(); return L[1] - L[0]; }
    function slots(){ // places in the liquid: a loose grid, dealt in one fixed order; the first 40 are the molecules'
      var w = G.bw - (G.nar ? 12 : 22), h = G.lv - (G.nar ? 10 : 20), n = G.n, cell = Math.sqrt(w * h / n), cols = Math.max(4, Math.round(w / cell)), rows = Math.ceil(n / cols), r = M.rng(5), out = [], gaps = [], sx = w / cols, sy = h / rows, x0 = G.bx + G.bw / 2 - w / 2, y0 = G.bb - (G.nar ? 5 : 11) - h, j; G.r = Math.min(sx, sy) * 0.46;
      for(var i = 0; i < n; i++){ var ro = Math.floor(i / cols), inRow = Math.min(cols, n - ro * cols); out.push([x0 + w * ((i % cols) + 0.5 + (r() - 0.5) * 0.1) / inRow, y0 + sy * (ro + 0.5 + (r() - 0.5) * 0.08)]); }
      for(j = 1; j < rows; j++) for(i = 1; i < cols; i++) gaps.push([x0 + sx * i, y0 + sy * j]); SL = M.shuffle(r, out).concat(M.shuffle(r, gaps));
    }
    function molsTo(fast){ // each molecule gives up its H+ in a fixed order, so few change at a time
      if(!G || A.v == null) return; var st = S.st, q = X.counts(st, A.v, G.n), i, k, ORD = ORDS[G.n]; A.now = q; var N = q.n.map(function(_, j){ return q.n.slice(j).reduce(function(a, b){ return a + b; }, 0); });
      for(i = 0; i < G.n; i++){ var l = 0; for(k = 1; k < N.length; k++) if(ORD[i] < N[k]) l = k; var m = A.mols[i] || (A.mols[i] = { i: i, l: l, from: l, a: 1, ph: i * 2.4 }); if(m.l === l) continue; if(fast){ m.l = m.from = l; m.a = 1; continue; }
        if(!hide('mols') && A.fly.length < (G.nar ? 4 : 7)) A.fly.push({ i: i, u: 0, d: l > m.l ? 1 : -1, s: Math.min(l, m.l), side: i % 2 ? 1 : -1 }); m.from = m.l; m.l = l; m.a = 0; }
      var hid = hide('mols') || hide('ph'), want = { h: hid ? 0 : Math.min(q.h, 24), oh: hid ? 0 : Math.min(q.oh, 24) }; ['h', 'oh'].forEach(function(t){ var L = A.free.filter(function(o){ return o.t === t && o.on; }); while(L.length > want[t]) L.pop().on = false; while(L.length < want[t]){ var used = A.free.map(function(o){ return o.p; }), p = G.n; while(used.indexOf(p) >= 0) p++; if(p >= SL.length) break; var o = { t: t, on: true, a: fast ? 1 : 0, p: p, ph: p * 1.7 }; A.free.push(o); L.push(o); } }); if(fast) A.free = A.free.filter(function(o){ return o.on; });
    }
    function snap(){ A.v = S.st.v; A.fly = []; A.drop = []; A.ring = []; molsTo(true); }
    function change(jump){ if(jump) A.v = S.st.v; molsTo(K.reduced()); words(); if(K.reduced()){ snap(); paint(); return; } run(); }
    function run(){ if(K.reduced()){ if(A.sa > 0){ A.sa = 0; A.snap = null; } paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function level(v){ return G.lv * (S.st.kind === 'tit' ? 1 + 0.07 * v : 1); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, to = S.st.v, gap = to - A.v, R = range(); last = t; now0 += dt;
      if(gap){ var go1 = A.slow ? A.slow * dt : Math.max(Math.abs(gap) * (1 - Math.exp(-dt * 7)), dt * R * 0.12), was = A.v; A.v = Math.abs(gap) <= go1 ? to : A.v + (gap < 0 ? -go1 : go1); if(A.v === to) A.slow = 0; molsTo();
        if(Math.abs(A.v) > Math.abs(was)){ A.due += dt * 13; if(A.due >= 1){ A.due = 0; A.drop.push({ k: A.v < 0 ? 'a' : 'b', u: 0 }); } } }
      A.drop.forEach(function(d){ d.u += dt / 0.34; if(d.u >= 1) A.ring.push({ k: d.k, u: 0 }); }); A.drop = A.drop.filter(function(d){ return d.u < 1; }); A.ring.forEach(function(d){ d.u += dt / 0.6; }); A.ring = A.ring.filter(function(d){ return d.u < 1; });
      A.mols.forEach(function(m){ m.a = Math.min(1, m.a + dt * 3.4); }); A.fly.forEach(function(f){ f.u += dt / (f.d > 0 ? 0.75 : 0.5); }); A.fly = A.fly.filter(function(f){ return f.u < 1; }); A.free.forEach(function(o){ o.a = clamp(o.a + (o.on ? dt : -dt) * 3, 0, 1); }); A.free = A.free.filter(function(o){ return o.on || o.a > 0; });
      if(A.sa > 0){ A.sa -= dt / 0.32; if(A.sa <= 0) A.snap = null; }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = o.hw || 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function tubeX(k){ return G.bx + G.bw * (G.buf ? (k === 'a' ? (G.ml ? 0.34 : 0.27) : G.ml ? 0.68 : G.nar ? 0.53 : 0.6) : G.ml ? 0.55 : 0.45); }
    function burette(c, k){ // glass tube, what is left in it, a tap and a tip
      var x = tubeX(k), w = G.nar ? 13 : 22, y1 = G.tip - (G.nar ? 24 : 42), col = k === 'a' ? ['#F3A66E', '#B4531A'] : ['#7CBFD6', '#1D6F8C'], L = lim(), full = k === 'a' ? -L[0] : L[1], u = clamp((k === 'a' ? -A.v : A.v) / full, 0, 1), top = mix(G.nar ? 6 : 10, y1 - 8, u * 0.86), i;
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - w / 2, -4, w, y1 + 4); var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, col[0]); g.addColorStop(0.45, '#fff'); g.addColorStop(0.55, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.globalAlpha = 0.85; c.fillRect(x - w / 2 + 1.5, top, w - 3, y1 - top); c.globalAlpha = 1;
      c.strokeStyle = '#5B6B78'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - w / 2, -4); c.lineTo(x - w / 2, y1); c.lineTo(x - 2.5, y1 + (G.nar ? 7 : 12)); c.lineTo(x - 2, G.tip); c.moveTo(x + w / 2, -4); c.lineTo(x + w / 2, y1); c.lineTo(x + 2.5, y1 + (G.nar ? 7 : 12)); c.lineTo(x + 2, G.tip); c.stroke(); c.lineWidth = 1; for(i = 12; i < y1 - 4; i += G.nar ? 6 : 9){ c.beginPath(); c.moveTo(x + w / 2, i); c.lineTo(x + w / 2 - (i % 4 ? 5 : 8), i); c.stroke(); }
      c.fillStyle = col[1]; rr(c, x - w * 0.62, y1 + (G.nar ? 6 : 10), w * 1.24, G.nar ? 6 : 9, 3); c.fill();
      var lf = k === 'a' && G.nar; txt(c, lf ? x - w / 2 - 4 : x + w / 2 + (G.nar ? 4 : 7), y1 - (G.nar ? 6 : 12), k === 'a' ? 'HCl' : 'NaOH', { al: lf ? 'right' : 'left', s: G.nar ? 12.5 : 16, w: 900, fg: k === 'a' ? P.a : P.b });
    }
    function wall(c){ c.beginPath(); var x = G.bx, w = G.bw, r = G.nar ? 9 : 16; c.moveTo(x - 4, G.bt); c.lineTo(x, G.bt + 5); c.lineTo(x, G.bb - r); c.quadraticCurveTo(x, G.bb - 1, x + r, G.bb - 1); c.lineTo(x + w - r, G.bb - 1); c.quadraticCurveTo(x + w, G.bb - 1, x + w, G.bb - r); c.lineTo(x + w, G.bt + 5); c.lineTo(x + w + 4, G.bt); }
    function paint(){
      if(!G || A.v == null) return; if(!bg) bg = drawBg(); var c = cx, st = S.st, nar = G.nar, hid = hide('mols'), wob = K.reduced() ? 0 : 1, i;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var top = G.bb - level(A.v), g, e = 2.6;
      // the liquid
      c.save(); wall(c); c.closePath(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.clip(); g = c.createLinearGradient(0, top, 0, G.bb); g.addColorStop(0, P.liq0); g.addColorStop(1, P.liq1); c.fillStyle = g; c.fillRect(G.bx, top, G.bw, G.bb - top); c.beginPath(); c.ellipse(G.bx + G.bw / 2, top, G.bw / 2, nar ? 4 : 7, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.strokeStyle = 'rgba(60,110,135,.5)'; c.lineWidth = 1.2; c.stroke();
      A.ring.forEach(function(d){ c.beginPath(); c.ellipse(tubeX(d.k), top, 5 + d.u * (nar ? 18 : 34), 2 + d.u * (nar ? 3 : 5), 0, 0, 7); c.strokeStyle = d.k === 'a' ? '#B4531A' : '#1D6F8C'; c.globalAlpha = 1 - d.u; c.lineWidth = 2; c.stroke(); }); c.globalAlpha = 1;
      // the stir bar
      c.save(); c.translate(G.bx + G.bw / 2, G.bb - (nar ? 3.5 : 6)); c.scale(wob ? Math.cos(now0 * 9) : 1, 1); rr(c, nar ? -12 : -22, nar ? -2 : -3.5, nar ? 24 : 44, nar ? 4 : 7, nar ? 2 : 3.5); c.fillStyle = '#F8FAFB'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#7E8C95'; c.stroke(); c.restore();
      c.restore();
      function at(p, ph){ return [p[0] + wob * Math.sin(now0 * 0.8 + ph) * e, p[1] + wob * Math.cos(now0 * 0.67 + ph * 1.7) * e * 0.8]; }
      A.mols.forEach(function(m){ var p = at(SL[m.i], m.ph); if(m.a < 1 && !hid){ put(c, molSpr(st.b, m.from), p[0], p[1]); c.globalAlpha = m.a; put(c, molSpr(st.b, m.l), p[0], p[1]); c.globalAlpha = 1; } else put(c, molSpr(st.b, m.l, hid), p[0], p[1]); });
      A.free.forEach(function(o){ var p = at(SL[o.p], o.ph); c.globalAlpha = o.a; put(c, ionSpr(o.t), p[0], p[1]); }); c.globalAlpha = 1;
      // an H+ on its way: taken off by an OH- and gone as water, or put on by an acid
      c.save(); c.beginPath(); c.rect(G.bx + 2, G.bt, G.bw - 4, G.bh); c.clip(); A.fly.forEach(function(f){ var p = at(SL[f.i], A.mols[f.i].ph), si = SH[st.b].s[Math.min(f.s, SH[st.b].s.length - 1)], hx = p[0] + si[0] * G.r, hy = p[1] + si[1] * G.r, R = G.r, mx = hx + f.side * R * 1.1, my = hy - R * 1.5, u = f.u, a; if(f.d > 0){ a = ease(u / 0.55); if(u < 0.62){ put(c, ionSpr('oh'), mix(mx + f.side * R * 1.4, mx + R * 0.5, a), mix(my - R * 1.8, my, a)); hball(c, mix(hx, mx - R * 0.4, a), mix(hy, my, a), R * 0.3); } else { c.globalAlpha = 1 - (u - 0.62) / 0.38; txt(c, mx, my - (u - 0.62) * R * 2, 'H₂O', { s: nar ? 10 : 13, w: 900, fg: '#14566C' }); c.globalAlpha = 1; } } else { a = ease(u); hball(c, mix(hx + f.side * R * 1.6, hx, a), mix(hy - R * 2.6, hy, a), R * 0.3); } }); c.restore();
      // the glass, the burettes, the drops, the probe
      wall(c); c.strokeStyle = 'rgba(70,95,110,.85)'; c.lineWidth = nar ? 2 : 3; c.lineJoin = 'round'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; rr(c, G.bx + (nar ? 4 : 8), G.bt + G.bh * 0.12, nar ? 3 : 6, G.bh * 0.66, 3); c.fill();
      A.drop.forEach(function(d){ var x = tubeX(d.k), y = mix(G.tip, top, d.u * d.u), r = nar ? 3 : 5; c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r, y - r * 0.5, x + r, y); c.arc(x, y, r, 0, Math.PI); c.quadraticCurveTo(x - r, y - r * 0.5, x, y - r * 1.9); c.fillStyle = d.k === 'a' ? '#E8751F' : '#2F8FB3'; c.fill(); });
      if(G.buf) burette(c, 'a'); burette(c, 'b'); probe(c, top);
      panel(c); graph(c);
      if(A.snap && A.sa > 0){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(A.sa, 0, 1); c.drawImage(A.snap, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }
    var pan = null, panKey = '';
    function panel(c){
      var q = A.now, sh = q ? X.shares(S.st.pk || MOL[S.st.b].pk, q.pH).map(function(x){ return Math.round(x * 1000); }) : 0, key = [S.st.b, S.st.T, q && X.ph(q.pH), sh, q && q.n, A.v ? 1 : 0, hide('mols'), hide('ph'), hide('curve'), dark()].join('|'), w = Math.ceil(G.fw), h = Math.ceil(G.fh);
      if(!pan || key !== panKey || pan.g !== G){ pan = document.createElement('canvas'); pan.g = G; pan.width = Math.ceil(w * dpr); pan.height = Math.ceil(h * dpr); var o = pan.getContext('2d'); o.scale(dpr, dpr); meter(o); cards(o); panKey = key; } c.drawImage(pan, 0, 0, pan.width / dpr, pan.height / dpr);
    }
    function meterBox(){ var h = G.nar ? 62 : 92; return G.ml ? [G.mx, 16, G.mw, 92] : [G.mx, Math.max(G.nar ? 34 : 62, G.bt - (G.nar ? 10 : 4)), G.mw, h]; }
    function probe(c, top){
      var x = G.bx + G.bw * (G.ml ? 0.1 : 0.9), w = G.nar ? 6 : 10, y0 = G.bt - (G.nar ? 24 : 44), y1 = Math.min(top + G.lv * 0.34, G.bb - 20), b = meterBox(); c.strokeStyle = '#3D4B55'; c.lineWidth = G.nar ? 2 : 3; c.beginPath(); c.moveTo(x, y0); if(G.ml) c.bezierCurveTo(x, y0 - 60, b[0] + b[2] + 40, b[1] + 60, b[0] + b[2] - 2, b[1] + 60); else c.bezierCurveTo(x, y0 - (G.nar ? 16 : 30), b[0] + b[2] / 2, y0 - (G.nar ? 16 : 34), b[0] + b[2] / 2, b[1] + 2); c.stroke();
      rr(c, x - w * 0.75, y0, w * 1.5, G.nar ? 13 : 24, 3); c.fillStyle = '#3D4B55'; c.fill(); rr(c, x - w / 2, y0 + (G.nar ? 12 : 23), w, y1 - y0 - (G.nar ? 12 : 23), w / 2); var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#F4F8FA'); g.addColorStop(1, '#A9BBC5'); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#5B6B78'; c.stroke(); c.beginPath(); c.arc(x, y1 - w / 2, w * 0.62, 0, 7); c.fillStyle = '#CBB0F2'; c.fill(); c.strokeStyle = '#6A3FA0'; c.stroke();
    }
    function meter(c){
      var b = meterBox(), nar = G.nar, hp = hide('ph'), p = A.now ? A.now.pH : X.pHof(S.st, A.v), m = b[0] + b[2] / 2; c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 10; c.shadowOffsetY = 3; rr(c, b[0], b[1], b[2], b[3], nar ? 10 : 14); c.fillStyle = P.panel; c.fill(); c.restore(); c.lineWidth = 2; c.strokeStyle = P.pS; rr(c, b[0], b[1], b[2], b[3], nar ? 10 : 14); c.stroke();
      var d = ''; if(!hp && S.st.kind === 'buf' && !hide('curve') && A.v){ var q = +M.fixed(p, 2) - +M.fixed(X.pHof(S.st, 0), 2); d = Math.abs(q) < 0.005 ? 'steady' : (q < 0 ? 'down ' : 'up ') + X.ph(Math.abs(q)); } var dy = d ? 0 : nar ? 6 : 9; txt(c, m, b[1] + dy + (nar ? 12 : 17), 'pH', { s: nar ? 13 : 16, w: 900, halo: false, fg: P.pT }); txt(c, m, b[1] + dy + (nar ? 33 : 48), hp ? '?' : X.ph(p), { s: nar ? 24 : 34, w: 900, halo: false, fg: P.ph });
      if(d) txt(c, m, b[1] + (nar ? 52 : 76), d, { s: nar ? 11.5 : 14, w: 800, halo: false, fg: P.pT });
    }
    // how much there is of each form, with its picture
    function cards(c){
      var st = S.st, m = MOL[st.b], hid = hide('mols'), nar = G.nar, sh = X.shares(st.pk || m.pk, A.now ? A.now.pH : 7), L = [], i, buf = st.kind === 'buf', mi = m.main || 0; for(i = 0; i < m.forms.length; i++) if(!buf || i === mi || i === mi + 1 || !hid && A.now && A.now.n[i] > 0) L.push(i);
      var top = nar ? 6 : G.ml ? 120 : 16, bot = G.bench - (nar ? 6 : 12), h = Math.min((bot - top) / L.length - (nar ? 4 : 10), nar ? 74 : 124), y = Math.max(top, (top + bot) / 2 - (h + (nar ? 4 : 10)) * L.length / 2 + 2);
      L.forEach(function(k){
        var f = hid ? GY : fc(st.b, k), x = G.cx, w = G.cw, big = h > (nar ? 66 : 100), r = Math.min(big ? h * 0.27 : h * 0.31, w * 0.24); rr(c, x, y, w, h, nar ? 10 : 14); c.fillStyle = P.card; c.fill(); c.lineWidth = 2; c.strokeStyle = f[2]; c.stroke();
        var vm = sh[k] * st.T, v = hid ? '?' : buf ? (vm >= 0.005 && vm < 0.05 ? '<0.1' : String(+M.fixed(vm, 1))) : (sh[k] > 0.995 ? '100%' : M.fixed(100 * sh[k], 0) + '%'), nm = hid ? (buf ? (k === mi ? 'acid form' : 'base form') : hide('mols') && st.pk ? 'form ' + (k + 1) : m.forms[k][0]) : buf ? (k === mi ? 'acid form' : k === mi + 1 ? 'base form' : m.forms[k][0]) : m.forms[k][0], fg = dark() ? f[1] : f[2], ty = y + h - (nar ? 11 : 17), cy = y + (h - (nar ? 16 : 24)) / 2 + (nar ? 2 : 4);
        if(!nar && h < 56){ // four short cards beside a short stage: picture, then name and amount
          var rz = Math.min(15, h / 2 - 5), mid = y + h / 2, sn = 14, sv = 17; put(c, sprite((hid ? 'cq' : 'c' + st.b + k) + 'r' + Math.round(rz), rz, function(q, a, b, z){ drawMol(q, a, b, z, st.b, k, hid); }), x + 7 + rz, mid);
          if(w < 130){ var tc = (x + 10 + 2 * rz + x + w) / 2; txt(c, tc, mid - h * 0.2, nm, { s: 13, w: 900, halo: false, fg: P.pT }); txt(c, tc, mid + h * 0.2, v, { s: 15, w: 900, halo: false, fg: fg }); y += h + 10; return; } // too narrow for one row
          c.font = '900 ' + sv + 'px ' + font; var vw = c.measureText(v).width; c.font = '900 ' + sn + 'px ' + font; sn = Math.min(sn, sn * (w - 2 * rz - vw - 25) / c.measureText(nm).width); txt(c, x + 12 + 2 * rz, mid, nm, { al: 'left', s: sn, w: 900, halo: false, fg: P.pT }); txt(c, x + w - 7, mid, v, { al: 'right', s: sv, w: 900, halo: false, fg: fg }); y += h + 10; return;
        }
        var rs = Math.max(8, Math.min(r, (h - (nar ? 20 : 34)) / 2)); put(c, sprite((hid ? 'cq' : 'c' + st.b + k) + Math.round(rs), rs, function(q, a, b, z){ drawMol(q, a, b, z, st.b, k, hid); }), x + (nar ? 6 : 12) + rs, cy);
        var tx = (x + (nar ? 8 : 14) + rs * 2 + x + w) / 2; if(buf && !hid && !nar && h > 80){ txt(c, tx, cy - 7, v, { s: 23, w: 900, halo: false, fg: fg }); txt(c, tx, cy + 13, 'mmol', { s: 13, w: 800, halo: false, fg: P.pT }); } else { var s2 = nar ? 17 : 22; c.font = '900 ' + s2 + 'px ' + font; s2 = Math.min(s2, s2 * (x + w - 6 - (x + (nar ? 8 : 14) + rs * 2)) / c.measureText(v).width); txt(c, tx, cy, v, { s: s2, w: 900, halo: false, fg: fg }); }
        var s1 = nar ? 12 : 15; c.font = '900 ' + s1 + 'px ' + font; s1 = Math.min(s1, s1 * (w - 8) / c.measureText(nm).width); txt(c, x + w / 2, ty, nm, { s: s1, w: 900, halo: false, fg: P.pT }); y += h + (nar ? 4 : 10);
      });
      if(buf && nar && !hid) txt(c, G.cx + G.cw / 2, y + 4, 'in mmol', { s: 11.5, w: 800 });
    }

    /* ---- the graph */
    function curveOf(st, id){ var L = st.kind === 'buf' ? [-0.6 * st.T, 0.6 * st.T] : [0, st.max], key = id || [st.b, st.S0 && st.S0.toFixed(4), st.T, L.join(), (st.pk || []).join()].join('|'); if(!CV[key]){ if(Object.keys(CV).length > 60) CV = {}; CV[key] = X.curve(st, L[0], L[1]); } return CV[key]; }
    function line(c, pts, a, b){ c.beginPath(); var on = false, y0 = null; pts.forEach(function(p, i){ if(p[0] < a - 1e-9 || p[0] > b + 1e-9){ y0 = p; return; } if(!on){ if(y0 && a > pts[0][0]){ var t = (a - y0[0]) / (p[0] - y0[0]); c.moveTo(xOf(a), yOf(mix(y0[1], p[1], t))); c.lineTo(xOf(p[0]), yOf(p[1])); } else c.moveTo(xOf(p[0]), yOf(p[1])); on = true; } else c.lineTo(xOf(p[0]), yOf(p[1])); }); }
    function others(){ var q = S.q; return S.st.kind !== 'buf' || hide('others') || q && q.p.type !== 'choose' ? [] : (q ? q.p.options.map(function(o){ return o.key; }) : X.BUFS).filter(function(b){ return b !== S.st.b; }); }
    function graphBase(c){
      var st = S.st, nar = G.nar, buf = st.kind === 'buf', L = lim(), pk = st.pk || MOL[st.b].pk, i, v, fs = nar ? 11.5 : 14; c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, G.gx, G.gy, G.gw, G.gh, nar ? 13 : 18); c.fillStyle = P.panel; c.fill(); c.restore(); rr(c, G.gx, G.gy, G.gw, G.gh, nar ? 13 : 18); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      // where it works as a buffer: within 1 unit of a pKa
      var bands = buf ? (hide('curve') || hide('name') ? [] : [X.main(st.b)]) : hide('marks') || hide('curve') ? [] : pk.filter(function(k){ return k < 11.5; }); bands.forEach(function(k){ c.fillStyle = P.band; c.fillRect(G.x0, yOf(k + 1), G.x1 - G.x0, yOf(k - 1) - yOf(k + 1)); });
      c.lineWidth = 1; for(i = 0; i <= 14; i += 2){ c.strokeStyle = P.grid; c.beginPath(); c.moveTo(G.x0, yOf(i)); c.lineTo(G.x1, yOf(i)); c.stroke(); txt(c, G.x0 - (nar ? 5 : 9), yOf(i), String(i), { al: 'right', s: fs, w: 700, halo: false, fg: P.pT }); }
      txt(c, G.x0 - (nar ? 5 : 9), G.y0 - (nar ? 13 : 18), 'pH', { al: 'right', s: nar ? 13 : 16, w: 900, halo: false, fg: P.ph });
      var step = buf ? st.T * 0.2 : st.ml ? (st.ml * st.max > 30 ? 10 : 5) : 0.5, f = st.ml || 1; for(v = Math.ceil(L[0] * f / step) * step; v <= L[1] * f + 1e-6; v += step){ var x = xOf(v / f); c.strokeStyle = P.grid; c.beginPath(); c.moveTo(x, G.y0); c.lineTo(x, G.y1); c.stroke(); c.strokeStyle = P.ax; c.beginPath(); c.moveTo(x, G.y1); c.lineTo(x, G.y1 + 5); c.stroke(); txt(c, x, G.y1 + (nar ? 13 : 17), String(+Math.abs(v).toFixed(1)), { s: fs, w: 700, halo: false, fg: P.pT }); }
      c.strokeStyle = P.ax; c.lineWidth = 2; c.beginPath(); c.moveTo(G.x0, G.y0); c.lineTo(G.x0, G.y1); c.lineTo(G.x1, G.y1); c.stroke(); if(buf){ c.lineWidth = 1.5; c.beginPath(); c.moveTo(xOf(0), G.y0); c.lineTo(xOf(0), G.y1); c.stroke(); }
      // what the axis is, under it
      if(buf){ txt(c, G.x0, G.capY, nar ? '← acid, mmol' : '← acid added, mmol', { al: 'left', s: nar ? 12 : 15, w: 900, halo: false, fg: P.a }); txt(c, G.x1 - (G.stk && S.q && window.innerWidth >= 1000 ? 26 : 0), G.capY, nar ? 'base, mmol →' : 'base added, mmol →', { al: 'right', s: nar ? 12 : 15, w: 900, halo: false, fg: P.b }); }
      else txt(c, (G.x0 + G.x1) / 2, G.capY, st.ml ? 'NaOH added, mL →' : 'NaOH added for each molecule of acid →', { s: nar ? 12 : 15, w: 900, halo: false, fg: P.b });
      c.save(); c.beginPath(); c.rect(G.x0 - 1, G.y0 - 2, G.x1 - G.x0 + 3, G.y1 - G.y0 + 4); c.clip(); c.lineJoin = 'round';
      if(buf){
        // the pH you need
        var set = S.q ? S.q.p.set : need, y; if(set != null){ y = yOf(set); c.setLineDash([7, 5]); c.lineWidth = 2; c.strokeStyle = P.ph; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(G.x0, y); c.lineTo(G.x1, y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;  }
        var O = others().map(function(b){ var q = X.buffer(b, set, st.T); return { b: b, c: curveOf(q) }; }); O.forEach(function(o){ line(c, o.c, L[0], L[1]); c.lineWidth = nar ? 1.4 : 2; c.strokeStyle = P.oth; c.stroke(); });
        if(!hide('curve')){ var me = curveOf(st); line(c, me, L[0], L[1]); c.lineWidth = nar ? 4 : 5.5; c.strokeStyle = P.panel; c.stroke(); line(c, me, L[0], L[1]); c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.ph; c.stroke(); }
        c.restore(); names(c, O, hide('curve') ? null : curveOf(st));
        if(S.q && set != null){ var fp = nar ? 12 : 14, tp = (S.q.p.type === 'choose' ? 'pH needed ' : 'pH ') + X.ph(set, 1); c.font = '900 ' + fp + 'px ' + font; var wp = c.measureText(tp).width + 14; rr(c, G.x1 - wp, y - fp * 0.85, wp, fp * 1.7, fp * 0.85); c.fillStyle = '#6A3FA0'; c.fill(); txt(c, G.x1 - wp / 2, y + 0.5, tp, { s: fp, w: 900, halo: false, fg: '#fff' }); }
        return;
      }
      if(!hide('curve')){ line(c, curveOf(st), 0, L[1]); c.lineWidth = nar ? 2 : 2.6; c.strokeStyle = P.ph; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
      c.restore();
      if(!hide('marks') && !hide('curve')) pk.forEach(function(k, i){ var tight = k > 11.5, u = nar ? 4.5 : 6.5, x; if(i + 0.5 <= L[1] && !tight){ x = xOf(i + 0.5); c.beginPath(); c.arc(x, yOf(X.pHof(st, i + 0.5)), u, 0, 7); c.fillStyle = P.panel; c.fill(); c.lineWidth = 2.5; c.strokeStyle = P.bandT; c.stroke(); txt(c, x + (nar ? 4 : 8), yOf(k) + (nar ? 15 : 20), 'pKa ' + k, { al: 'left', s: nar ? 12 : 15, w: 900, fg: P.bandT }); }
        if(i + 1 < L[1] && !tight){ x = xOf(i + 1); var y = yOf(X.pHof(st, i + 1)); c.fillStyle = P.panel; c.fillRect(x - u, y - u, 2 * u, 2 * u); c.strokeStyle = P.ax; c.strokeRect(x - u, y - u, 2 * u, 2 * u); txt(c, x - u - (nar ? 4 : 7), y - (nar ? 4 : 6), pk.length > 1 ? ['first', 'second'][i] + ' H⁺ off' : 'H⁺ off', { al: 'right', s: nar ? 11.5 : 14, w: 800, fg: P.pT }); } });
    }
    // each curve's name sits on its own line, where it is clearest of the other curves
    function names(c, O, me){
      var nar = G.nar, all = (me ? [{ b: S.st.b, c: me, me: true }] : []).concat(O), put1 = []; if(!O.length) return; all.forEach(function(o){ o.p = o.c.map(function(q){ return [xOf(q[0]), yOf(q[1])]; }); }); var ys = S.q ? S.q.p.set : need;
      all.forEach(function(o){
        var fz = o.me ? (nar ? 13 : 16) : nar ? 11.5 : 13.5, best = null; c.font = '900 ' + fz + 'px ' + font; var w = c.measureText(MOL[o.b].name).width / 2 + 3, h = fz * 0.62;
        function off(x, y, q){ return Math.hypot(Math.max(0, Math.abs(q[0] - x) - w), Math.max(0, Math.abs(q[1] - y) - h)); }
        o.p.forEach(function(q, i){ if(i % 3) return; var x = q[0], y = q[1]; if(x - w < G.x0 + 3 || x + w > G.x1 - 3 || y - h < G.y0 + 2 || y + h > G.y1 - 3) return; var d = Math.min(Math.abs(x - xOf(0)) - w, ys == null ? 99 : Math.abs(y - yOf(ys)) - h); all.forEach(function(z){ if(z !== o) z.p.forEach(function(t){ d = Math.min(d, off(x, y, t)); }); }); put1.forEach(function(t){ d = Math.min(d, Math.max(Math.abs(t[0] - x) - w - t[2], Math.abs(t[1] - y) - h - t[3])); }); d = Math.min(d, 26); if(!best || d > best.d + 0.01) best = { d: d, x: x, y: y }; });
        if(!best || best.d < 1.5 && !o.me) return; put1.push([best.x, best.y, w, h]); o.at = [best.x, best.y, fz];
      });
      all.forEach(function(o){ if(o.at) txt(c, o.at[0], o.at[1], MOL[o.b].name, { s: o.at[2], w: 900, fg: o.me ? P.ph : P.othT, hw: 6 }); });
    }
    function graph(c){
      var st = S.st, buf = st.kind === 'buf', nar = G.nar, key = JSON.stringify([st.b, st.S0, st.T, st.pk, st.max, st.ml, need, S.q ? [S.q.done, S.q.show, S.q.p.type, S.q.p.set] : 0, dark()]);
      if(!over || key !== overKey){ over = document.createElement('canvas'); var pad = 14; over.x = G.gx - pad; over.y = G.gy - pad; over.w = G.gw + 2 * pad; over.h = G.gh + 2 * pad; over.width = Math.ceil(over.w * dpr); over.height = Math.ceil(over.h * dpr); var oc = over.getContext('2d'); oc.scale(dpr, dpr); oc.translate(-over.x, -over.y); graphBase(oc); overKey = key; } c.drawImage(over, over.x, over.y, over.width / dpr, over.height / dpr);
      var hc = hide('curve'), hp = hide('point'), p = A.now ? A.now.pH : 7, x = xOf(A.v), y = yOf(p);
      if(!buf && !hc && A.v > 0){ line(c, curveOf(st), 0, A.v); c.lineTo(x, y); c.lineWidth = nar ? 3.4 : 4.6; c.lineJoin = 'round'; c.strokeStyle = P.ph; c.stroke(); }
      if(hp) { txt(c, (G.x0 + G.x1) / 2, (G.y0 + G.y1) / 2, '?', { s: nar ? 40 : 64, w: 900, halo: false, fg: P.oth }); }
      else { c.setLineDash([3, 5]); c.lineWidth = 1.6; c.strokeStyle = P.ax; c.beginPath(); c.moveTo(x, y); c.lineTo(x, G.y1); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(x, y, nar ? 7 : 10, 0, 7); c.fillStyle = P.ph; c.fill(); c.lineWidth = nar ? 2.5 : 3.5; c.strokeStyle = P.panel; c.stroke(); }
      // how much has been added, over the graph
      if(!hp && !(hc && buf)) txt(c, buf ? xOf(0) : (G.x0 + G.x1) / 2, G.y0 - (nar ? 12 : 17), addText(Math.round(A.v * 1000) / 1000), { s: nar ? 13 : 16, w: 900, halo: false, fg: A.v < 0 ? P.a : A.v > 0 ? P.b : P.pT });
      if(buf && !S.q){ var t1 = yOf(9) - (nar ? 12 : 16); c.lineCap = 'round'; c.lineWidth = nar ? 7 : 10; c.strokeStyle = P.ph; c.globalAlpha = 0.22; c.beginPath(); c.moveTo(G.sX, yOf(9)); c.lineTo(G.sX, yOf(4)); c.stroke(); c.globalAlpha = 1; txt(c, G.sX, t1 - (nar ? 13 : 17), 'pH you', { s: nar ? 11.5 : 15, w: 900, halo: false, fg: P.ph }); txt(c, G.sX, t1, 'need', { s: nar ? 11.5 : 15, w: 900, halo: false, fg: P.ph }); }
    }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, m = MOL[st.b], ch = X.chain(st); if(!q) cause.set(ch);
      cv.setAttribute('aria-label', 'A beaker of ' + (hide('name') ? 'buffer' : m.name) + ' on a stirrer with a pH meter, and a graph of pH. ' + (hide('ph') ? 'The pH is hidden.' : 'pH ' + X.ph(X.pHof(st)) + (hide('point') ? '' : ', ' + addText(st.v)) + '.') + (hide('mols') ? ' The forms are hidden.' : ' ' + X.counts(st).n.map(function(n, i){ return Math.round(n * 2.5) + '% ' + m.forms[i][0]; }).join(', ') + '.')); if(!q) say(cause.text()); else if(q.show) say('pH ' + X.ph(X.pHof(st)) + '.');
      refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function atK(){ return [xOf(S.st.v), G.kY - 16]; }
    var cue = K.cue(layer, { key: 'bch-bl-push', text: 'Drag to add acid or base', side: 'above', at: atK });
    var cue2 = K.cue(layer, { key: 'bch-bl-tit', text: 'Drag to add NaOH', side: 'above', at: atK });
    var tour = K.tour({ key: 'bch-bl', label: 'Show me how', steps: [
      { id: 'push', text: 'Drag left to add acid. Base form turns into acid form, and the pH drifts slowly until the base form runs out.', target: function(){ return knobEl(kx); } },
      { id: 'pick', text: 'Try another buffer with the same acid. The flattest curve holds the pH you need best.', target: function(){ return chips.querySelector('[data-b="acetate"]'); } },
      { id: 'tit', text: 'Titrate an acid: add NaOH and see where the curve is flat and where it is steep.', target: function(){ return S.st.kind === 'tit' ? knobEl(kx) : tabs.el.querySelector('[data-v="tit"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ need = 7.4; EX.buf = X.buffer('hepes', need); if(tab !== 'buf'){ tabs.value('buf'); setTab('buf'); cue.hide(false); } else show(EX.buf); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); (v === 'tit' ? cue2 : cue).show(); if(tour.active()) tour.place(); refHtml(); T.event('biochemistry-tool-mode', { tool: SLUG, mode: v }); }
    function show(st, keep){ // a new flask: the old picture fades out over the new one
      if(G && A.v != null && !K.reduced() && !keep){ var v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; v.getContext('2d').drawImage(cv, 0, 0); A.snap = v; A.sa = 1; }
      S.st = st; A.mols = []; A.free = []; A.slow = 0; A.v = st.v; snap0(); G = null; drawChips(); syncKnobs(); layout(true); words(); run();
    }
    function snap0(){ A.fly = []; A.drop = []; A.ring = []; A.now = null; }
    var ref = el('div', 'bl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, q = S.q, o = '', K1 = 'p<i>K</i><sub>a</sub>';
      if(!q){ var buf = st.kind === 'buf'; o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">' + (buf ? 'All five at pH ' + X.ph(need, 1) : 'Along this curve') + '</h3>' + (buf ? T.dataTable(['Buffer', K1, 'Base form', '2 mmol acid', '2 mmol base'], X.BUFS.map(function(b){ var z = X.buffer(b, need); return [MOL[b].name, X.ph(X.main(b)), M.fixed(X.pair(z, 0).base * 10, 0) + '%', X.ph(X.pHof(z, -2)), X.ph(X.pHof(z, 2))]; }), 'The pH after each, for 10 mmol of buffer') : T.dataTable(['NaOH for each molecule', 'pH'], [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5].filter(function(v){ return v <= st.max; }).map(function(v){ return [String(v), X.ph(X.pHof(st, v))]; }), { acetate: 'Acetic acid', glycine: 'Glycine', phosphate: 'Phosphoric acid' }[st.b])); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The equation</h3><p>pH = ' + K1 + ' + log(base form / acid form). It works while there is a good amount of both.</p><h3 class="ls-title-l">Choosing a buffer</h3><p>Take one whose ' + K1 + ' is within about 1 unit of the pH you need, and closer is better. If the pH will be pushed one way, lean a little: a reaction that makes acid needs plenty of base form.</p><p>Tris has a catch. Its ' + K1 + ' falls by about 0.028 for each degree of warming, so set its pH at the temperature you will use.</p>' +
        '<h3 class="ls-title-l">Reading a titration curve</h3><p>The green bands lie within 1 unit of a ' + K1 + '. A circle marks a halfway point: two forms are equal there. A square marks an equivalence point: one form has run out.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>The molecules drawn stand for all of them. An orange ball is an H<sup>+</sup> that can leave. The gray, red and blue balls are carbon, oxygen and nitrogen, yellow is sulfur, and the orange center of phosphate is phosphorus. The other hydrogens are not drawn. A loose H<sup>+</sup> or OH<sup>−</sup> stands for as many ions as one molecule stands for molecules, so none is drawn while there are few.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Choosing a buffer: 100 mL at 100 mM, and the acid or base is so concentrated that the volume stays the same. Titrating: 100 mL at 0.50 M with 5.0 M NaOH, and the added volume is counted. Everything is at 25 °C.</p><p>The ' + K1 + ' values are the ones in this course. Real ones shift with salt and concentration. HEPES can take up a second H<sup>+</sup> near pH 3, which is left out. In a real beaker H<sup>+</sup> hop between molecules all the time. Here each molecule keeps its own until the count changes.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'bl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function stateOf(p){ // the picture a question starts from
      if(p.type === 'choose') return X.buffer('hepes', p.set); if(p.type === 'share') return X.buffer(p.b, p.set); if(p.type === 'after') return X.mixture(p.b, p.B, p.A);
      if(p.type === 'place') return { kind: 'tit', b: p.unk, pk: p.pk, T: 50, v: 0, ml: p.ml, max: p.max }; var st = X.titration(p.b); if(p.type === 'charge') st.v = X.vOf(st, p.set); else st.T = p.T; return st;
    }
    function openQ(){
      var q = S.q, p = q.p; q.show = false; if(!q.st) q.st = stateOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'bl-form'), msg = el('div', 'bl-msg'), sol = el('ol', 'bl-sol'), act = el('div', 'bl-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.label){ num = el('label', 'bl-num', '<span class="bl-lab">' + p.label + '</span><span class="bl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"' + (p.sign ? '' : ' inputmode="decimal"') + '><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num);
        if(p.sign){ var sg = el('button', 'bl-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.bl-in').appendChild(sg); } }
      if(p.options){ var fs = el('fieldset', 'bl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'bl-op', '<input type="radio" name="bl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri bl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(p.type === 'place') return S.st.v; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(p.type === 'choose'){ q.show = true; play(X.buffer(answer(), p.set), 0, p.push); seeTop(); } // see what the wrong one does
      });
      function play(st, from, to){ st.v = from; show(st); st.v = to; if(!K.reduced()){ A.v = from; A.slow = Math.abs(to - from) / 1.5; } q.st = st; change(); }
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kt = p.type === 'share' ? M.fixed(p.key, 0) : p.type === 'equiv' ? M.fmt(p.key, 3) : (p.sign && p.key > 0 ? '+' : '') + X.ph(p.key); if(inp){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); var sb = num.querySelector('.bl-sg'); if(sb) sb.hidden = true; }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'choose' ? MOL[p.answer].name : p.type === 'place' ? 'The point is at ' + M.fixed(p.key * p.ml, 1) + ' mL' : kt + (p.unit === '%' ? '%' : p.unit ? ' ' + p.unit : '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(p.type !== 'place') act.appendChild(btn('Open this ' + (S.st.kind === 'buf' ? 'buffer' : 'acid') + ' in Explore', 'bl-quiet', function(){ if(S.st.kind === 'buf'){ need = clamp(Math.round(X.pHof(S.st, 0) * 10) / 10, 4, 9); EX.buf = X.buffer(S.st.b, need); tab = 'buf'; } else { EX.tit = X.titration(p.b); EX.tit.v = Math.round(S.st.v / 0.025) * 0.025; tab = 'tit'; } tabs.value(tab); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'bl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // now the picture plays the answer
        var st = S.st; if(p.type === 'choose') play(X.buffer(p.answer, p.set), 0, p.push); else if(p.type === 'after') play(st, 0, p.push); else if(p.type === 'equiv') play(st, 0, p.to); else play(st, st.v, p.type === 'place' ? p.key : st.v);
        q.place(); layout(true); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'tit' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'bl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.buf); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__bl = { S: S, A: A, G: function(){ return G; }, busy: function(){ return A.v !== S.st.v || A.sa > 0; }, q: function(){ return S.q; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
