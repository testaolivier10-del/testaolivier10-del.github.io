/* Protein Pairs Lab (nutrition/tools/protein-pairs-lab.html): docs/tools-v2-protein-pairs-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the indispensable amino acid in shortest supply sets the score, and a second food can fill that gap. A wooden barrel
   on a kitchen table, one stave per amino acid, the water held to the shortest one and spilling over it. Drag the share of the
   protein that comes from the second food: the staves rise and fall, the water follows, and the spill moves when the shortest
   stave changes hands.

   Everything drawn reads one state: the pair, the share and the pattern. Model: NtrMath.proteinPairsLab (real USDA profiles and
   the published FAO/WHO scoring patterns). Kit: LevlKit2. The tool never asks what the reader eats, and never says to pair foods. */
(function(){
  'use strict';
  var T = window.NtrTools, M = window.NtrMath, K = window.LevlKit2, X = M && M.proteinPairsLab, FX = window.LevlFx;
  if(!T || !X) return;
  var SLUG = 'protein-pairs-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#2B2118', LOW = '#B3351B', WATER = '#2E86AB', FULL = '#0A6B4A';    // one colour per idea: the shortest stave, the water, a stave that is tall enough

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null, pair: X.PAIRS[0], fb: 0, pat: 'child', hide: false }, EX = { pair: X.PAIRS[0], fb: 0, pat: 'child' };
    var G = null, dpr = 1, font = 'sans-serif', bg = null;
    function pat(){ return X.PATTERNS[S.pat]; }
    function prof(){ return S.q && S.q.p.rowsOf ? qProfile() : X.mix(S.pair.a, S.pair.b, A.fb); }
    function qProfile(){ var p = S.q.p; return p.food ? X.mg(p.food) : p.a ? X.mix(p.a, p.b, (p.share || 50) / 100) : X.mix(S.pair.a, S.pair.b, A.fb); }

    /* ---- the stage */
    var stage = el('div', 'pp-stage'), head = K.head({ purpose: 'The shortest stave sets the score', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'pp-scene', '<svg class="pp-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pp-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'pp-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the barrel shows' }), why = el('div', 'pp-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture: the pairs on top, the pattern quietly beside them, the share below */
    var bar = el('div', 'pp-bar'), foot = el('div', 'pp-foot'); layer.el.appendChild(bar); layer.el.appendChild(foot);
    function pickPair(p){ S.pair = p; S.fb = 0; A.fb = 0; keep(); first(); tour.did('pair'); if(share) share.value(0); G = null; layout(true); update(); T.event('nutrition-tool-use', { tool: SLUG, what: p.id }); }
    function keep(){ if(!S.q) EX = { pair: S.pair, fb: S.fb, pat: S.pat }; }
    function paintBar(){
      var L = X.PAIRS; bar.innerHTML = ''; bar.hidden = !!S.q; if(S.q) return;
      if(G && G.W < 900){ var e = el('select', 'pp-sel', L.map(function(k){ return '<option value="' + k.id + '"' + (k === S.pair ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Two foods'); e.addEventListener('change', function(){ pickPair(X.byId(e.value)); var n = bar.querySelector('select'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(e); return; }
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Two foods'); L.forEach(function(k){ var b = el('button', 'pp-chip', esc(G && G.W < 1180 ? k.short : k.tab)); b.type = 'button'; b.setAttribute('aria-label', k.tab); b.setAttribute('aria-pressed', String(k === S.pair)); b.addEventListener('click', function(){ pickPair(k); var n = bar.querySelector('[aria-pressed="true"]'); if(n) n.focus({ preventScroll: true }); }); bar.appendChild(b); });
    }
    function paintFoot(){
      foot.innerHTML = ''; foot.hidden = !!S.q; if(S.q) return;
      foot.setAttribute('role', 'group'); foot.setAttribute('aria-label', 'The pattern to compare with');
      foot.appendChild(el('span', 'pp-lab', 'Compare with'));
      [X.PATTERNS.child, X.PATTERNS.adult].forEach(function(p){
        var b = el('button', 'pp-pat', esc(G && G.ph ? (p.id === 'child' ? 'Child' : 'Adult') : p.tab)); b.type = 'button'; b.setAttribute('aria-label', p.tab + ' pattern, ' + p.note);
        b.setAttribute('aria-pressed', String(S.pat === p.id)); b.addEventListener('click', function(){ S.pat = p.id; keep(); first(); tour.did('pat'); update(); var n = foot.querySelector('[aria-pressed="true"]'); if(n) n.focus({ preventScroll: true }); T.event('nutrition-tool-use', { tool: SLUG, what: 'pattern-' + p.id }); });
        foot.appendChild(b);
      });
    }
    var share = null;
    function shareOn(){ return !S.q || S.q.p.type === 'least' && !S.q.done; }
    var dragOn = false;   // a pointer holds the knob: a new layout must not rebuild the control under it, or the drag dies
    function makeShare(){
      if(dragOn && share && shareOn() && G){  return; }
      if(share){ share.el.remove(); share = null; } if(!shareOn() || !G) return;
      var a = S.q && S.q.p.a ? S.q.p.a : S.pair.a, b = S.q && S.q.p.b ? S.q.p.b : S.pair.b;
      share = K.progress({ label: 'Share of the protein that comes from ' + X.FOODS[b].name, big: true, min: 0, max: 100, step: 1, value: Math.round(S.fb * 100),
        valuetext: function(v){ return v + '% ' + X.FOODS[b].name + ', ' + (100 - v) + '% ' + X.FOODS[a].name; },
        onInput: function(v){ S.fb = v / 100; A.fb = S.fb; keep(); first(); tour.did('share'); if(S.q && S.q.touched) S.q.touched(); words(); paint(); } });
      share.el.addEventListener('pointerdown', function(){ dragOn = true; });
      share.name(Math.round(S.fb * 100) + '% of the protein from ' + X.FOODS[b].name); stage.insertBefore(share.el, why);
    }
    ['pointerup', 'pointercancel'].forEach(function(e){ window.addEventListener(e, function(){ if(dragOn){ dragOn = false; layout(true); } }); });
    function first(){ cue.hide(true); }

    /* ================================================================ layout */
    function vis(){ return window.innerWidth || 1024; }
    function fitHeight(){
      var vw = vis(), vh = window.innerHeight || 800, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; }
      if(vh < 540 && vw > vh * 1.4 && vw >= 640){ scene.style.height = Math.max(300, vh - 160) + 'px'; return; }
      if(S.q){ scene.style.height = (ph ? 290 : 350) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.3) - (ph ? 196 : 206)), ph ? 370 : 400, ph ? 470 : 560) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var ph = W < 560, g = { W: W, H: H, ph: ph, q: !!S.q };
      /* The barrel is the picture, so it takes the width between the two foods and the height the row of names leaves.
         (It used to be tied to its height by a fixed 1.5 ratio, which left it on a third of a wide stage, with names
         and percents too small to read. The pattern control moved to the top row, which gave the staves 56 px more.) */
      g.bar = S.q ? 10 : 54; g.foot = S.q ? 0 : (ph ? 12 : 16);
      g.table = H - g.foot - (ph ? 26 : 34);                               // the top of the table the barrel stands on
      g.plateW = Math.min(ph ? 68 : 200, W * (ph ? 0.17 : 0.17));                        // the two foods, one at each side
      var x0 = g.plateW + (ph ? 4 : 14), x1 = W - g.plateW - (ph ? 4 : 14);
      var free = g.table - g.bar - (ph ? 36 : 50);                         // what is left between the top row and the names
      g.barrel = { x: (x0 + x1) / 2, w: clamp(x1 - x0, 120, free * (ph ? 1.5 : 1.9)), top: 0, h: 0 };
      g.barrel.h = clamp(free, 90, g.barrel.w / (ph ? 0.9 : 1.05));
      g.barrel.top = g.table - g.barrel.h;
      G = g; bg = null; paintBar(); paintFoot(); makeShare(); paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ what the picture shows now */
    var A = { fb: 0, drawn: 0, spill: 0 }, raf = 0, last = 0, now0 = 0, seen = true;
    function heights(){ var P = prof(), R = X.ratios(P, pat()), s = X.score(P, pat()); return { P: P, R: R, s: s }; }
    function run(){ if(!raf && seen && !document.hidden && !K.reduced()){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; paint(); if(seen && !document.hidden && !K.reduced()) raf = requestAnimationFrame(tick); }
    function update(){ if(!G){ layout(true); if(!G) return; } words(); paint(); run(); }

    /* ================================================================ painting */
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function width(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width + px * 1.2; }
    function chip(c, t, x, y, col, px, solid, al){ var w = width(c, t, px), h = px * 1.72, x0 = clamp(al === 'left' ? x : al === 'right' ? x - w : x - w / 2, 3, G.W - w - 3); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = solid ? 'rgba(255,255,255,.9)' : col; c.stroke(); c.fillStyle = solid ? '#fff' : col; c.font = '900 ' + px + 'px ' + font; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.6, y + 0.8); return w; }

    function drawBg(){ // a kitchen in daylight: a plastered wall with a shelf, and a wooden table
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, b = G.table, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      c.fillStyle = lin(c, 0, b, [[0, '#F3E7D2'], [1, '#E7D6BB']]); c.fillRect(0, 0, W, b + 2);
      for(i = 0; i < 70; i++){ c.fillStyle = 'rgba(190,165,125,.22)'; c.beginPath(); c.arc(rnd(i, 3) * W, rnd(i, 4) * b, 1 + rnd(i, 5) * 2, 0, 7); c.fill(); }
      // a shelf with jars high on the wall
      var sy = Math.min(b * 0.3, G.bar + 46);
      if(sy > G.bar + 24 && !G.ph){ c.fillStyle = '#B98A52'; rr(c, W * 0.08, sy, W * 0.84, 7, 3); c.fill(); c.fillStyle = 'rgba(120,80,35,.25)'; c.fillRect(W * 0.08, sy + 7, W * 0.84, 4);
        for(i = 0; i < 6; i++){ var jx = W * (0.13 + i * 0.13), jh = 20 + rnd(i, 6) * 16, jw = 15 + rnd(i, 7) * 9;
          c.fillStyle = ['#D9C7A1', '#C8D9C0', '#E3C9B4', '#CFD8E3', '#E7D7A8', '#D7C2CE'][i]; rr(c, jx, sy - jh, jw, jh, 3); c.fill();
          c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(jx + 2, sy - jh + 3, 3, jh - 8); c.fillStyle = '#9C7A4A'; rr(c, jx - 1.5, sy - jh - 5, jw + 3, 6, 2); c.fill(); }
      }
      // the table
      c.fillStyle = lin(c, b, H, [[0, '#C98F55'], [0.08, '#D9A868'], [1, '#B37C44']]); c.fillRect(0, b, W, H - b);
      c.fillStyle = 'rgba(255,245,220,.6)'; c.fillRect(0, b, W, 3);
      c.strokeStyle = 'rgba(120,70,22,.22)'; c.lineWidth = 1.3;
      for(i = 0; i < (H - b) / 9; i++){ var yy = b + 8 + i * 9 + rnd(i, 1) * 4; for(var xx = -rnd(i, 2) * 160; xx < W; xx += 130 + rnd(i, xx) * 180){ c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 40, yy + (rnd(i, xx + 1) - 0.5) * 5, xx + 70 + rnd(i, xx + 3) * 70, yy); c.stroke(); } }
      return v;
    }
    /* ---- a heap of one food on a wooden board, at one side of the table */
    function plate(c, x, food, part, lit){
      var g = G, w = g.plateW, y = g.table, r = w * 0.42, i;
      c.fillStyle = 'rgba(60,35,10,.25)'; c.beginPath(); c.ellipse(x + 3, y + 2, w * 0.46, Math.max(3, w * 0.09), 0, 0, 7); c.fill();
      c.fillStyle = lin(c, y - w * 0.1, y, [[0, '#E0BE8A'], [1, '#C79A5F']]); c.beginPath(); c.ellipse(x, y - w * 0.05, w * 0.46, Math.max(4, w * 0.12), 0, 0, 7); c.fill();
      c.lineWidth = 1.6; c.strokeStyle = 'rgba(120,80,35,.5)'; c.stroke();
      var n = Math.max(6, Math.round(10 + part * 26)), col = FOODCOL[food] || ['#D9B778', '#C09A55'];
      for(i = 0; i < n; i++){
        var a = rnd(i, 11) * 2 * PI, rad = Math.sqrt(rnd(i, 12)) * r * 0.86, px = x + Math.cos(a) * rad, py = y - w * 0.07 - Math.abs(Math.sin(a)) * r * 0.2 - rnd(i, 13) * r * 0.5 * part;
        c.save(); c.translate(px, py); c.rotate(rnd(i, 14) * 3);
        c.fillStyle = i % 3 ? col[0] : col[1];
        if(food === 'rice' || food === 'wheat'){ c.beginPath(); c.ellipse(0, 0, r * 0.17, r * 0.075, 0, 0, 7); c.fill(); }
        else if(food === 'gelatin'){ c.fillRect(-r * 0.1, -r * 0.06, r * 0.2, r * 0.12); }
        else if(food === 'corn'){ c.beginPath(); c.moveTo(0, -r * 0.13); c.quadraticCurveTo(r * 0.12, 0, 0, r * 0.13); c.quadraticCurveTo(-r * 0.12, 0, 0, -r * 0.13); c.fill(); }
        else { c.beginPath(); c.ellipse(0, 0, r * 0.14, r * 0.11, 0, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * 0.04, -r * 0.03, r * 0.04, r * 0.025, 0, 0, 7); c.fill(); c.restore();
      }
      var nm = X.FOODS[food].tab + ' ' + Math.round(part * 100) + '%';
      chip(c, nm, g.ph ? (x < g.W / 2 ? 4 : g.W - 4) : x, g.ph ? g.bar + 14 : y + 17, lit ? INK : '#6B5B3A', g.ph ? 10.5 : 12.5, lit, g.ph ? (x < g.W / 2 ? 'left' : 'right') : 'center');
    }
    var FOODCOL = { rice: ['#F7F2E4', '#E6DCC6'], lentil: ['#D08A4E', '#B5703A'], wheat: ['#E8D6A8', '#D4BE87'], peanut: ['#D9A866', '#B9843F'], soy: ['#E9DC9E', '#D2C274'], corn: ['#F2C84B', '#D9A92F'], bean: ['#4A3B38', '#2F2522'], gelatin: ['#E6E2D6', '#CFC9B6'] };

    /* ---- the barrel: one stave per amino acid, the water held to the shortest */
    function barrel(c){
      var g = G, B = g.barrel, h = heights(), R = h.R, s = h.s, P = pat(), n = X.AAS.length, i;
      var MAXP = 150, base = B.top + B.h, yOf = function(pct){ return base - clamp(pct, 0, MAXP) / MAXP * B.h; };
      var pitch = B.w / n, sw = pitch * 0.66, x0 = B.x - B.w / 2, lowPct = S.hide ? 100 : Math.min(s.pct, MAXP), waterY = yOf(lowPct);
      var hiPct = S.hide ? 100 : X.AAS.reduce(function(m, x2){ return Math.max(m, Math.min(MAXP, R[x2.id])); }, 0), inTop = yOf(hiPct) - 6;   // the barrel is as tall as its tallest stave
      c.fillStyle = 'rgba(60,35,10,.22)'; c.beginPath(); c.ellipse(B.x + 5, base + 5, B.w * 0.54, Math.max(4, B.w * 0.045), 0, 0, 7); c.fill();
      // the inside of the barrel, then the water in it: the staves are drawn over both, so the water shows between them
      c.fillStyle = lin(c, inTop, base, [[0, '#5B452C'], [1, '#6E5536']]); rr(c, x0, inTop, B.w, base - inTop + 4, 7); c.fill();
      if(!S.hide && lowPct > 1){
        c.save(); rr(c, x0, inTop, B.w, base - inTop + 4, 7); c.clip();
        c.fillStyle = lin(c, waterY, base, [[0, '#7FCDEC'], [1, '#2E86AB']]); c.fillRect(x0, waterY, B.w, base - waterY + 4);
        for(i = 0; i < 6; i++){ var t = K.reduced() ? 0.5 : (now0 * 0.3 + i / 6) % 1; c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0, waterY + 8 + i * (base - waterY) / 6 + Math.sin(now0 * 1.2 + i) * 1.6, B.w, 2); }
        c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(x0, waterY - 1.5, B.w, 3); c.restore();
      }
      /* The names under the staves and the percents over them, sized from the stave itself and never smaller than 11 px.
         Where a name is wider than the pitch, the row is staggered and each name carries a tick up to its stave. */
      var labF = clamp(Math.round(sw * 0.3), g.ph ? 11 : 12, 17), pctF = clamp(Math.round(sw * 0.27), g.ph ? 10.5 : 11.5, 15);
      var shortN = function(a){ return a.short.replace('Met+Cys', 'M+C').replace('Phe+Tyr', 'P+T'); };
      var labs = X.AAS.map(function(a){ return sw < 46 ? shortN(a) : a.short; }), wide = 0;
      labs.forEach(function(t){ c.font = '900 ' + labF + 'px ' + font; wide = Math.max(wide, c.measureText(t).width); });
      if(wide + 3 > pitch && labs[4] !== 'M+C'){ labs = X.AAS.map(shortN); wide = 0; labs.forEach(function(t){ c.font = '900 ' + labF + 'px ' + font; wide = Math.max(wide, c.measureText(t).width); }); }
      var stag = wide + 3 > pitch, chipY = Math.max(g.bar + 16, inTop - (g.ph ? 24 : 30));   // where the score chip sits, so no percent is drawn into it
      // the staves
      for(i = 0; i < n; i++){
        var aa = X.AAS[i], pct = S.hide ? 100 : R[aa.id], x = x0 + i * pitch + (pitch - sw) / 2, top = yOf(pct), isLow = !S.hide && aa.id === s.aa;
        var col = isLow ? ['#D08A5A', '#9A4A26'] : ['#C79A5F', '#8A6433'];
        c.fillStyle = lin(c, top, base, [[0, col[0]], [1, col[1]]]); rr(c, x, top, sw, base - top + 4, 3); c.fill();
        c.fillStyle = 'rgba(255,245,220,.28)'; c.fillRect(x + 2.5, top + 4, Math.max(2, sw * 0.14), base - top - 6);
        c.fillStyle = 'rgba(50,28,8,.25)'; c.fillRect(x + sw - 4.5, top + 4, 2.5, base - top - 6);
        c.lineWidth = 1.4; c.strokeStyle = 'rgba(70,42,14,.6)'; rr(c, x, top, sw, base - top + 4, 3); c.stroke();
        c.fillStyle = isLow ? '#B3451F' : '#A77C45'; rr(c, x - 1, top - 3, sw + 2, 5, 2.5); c.fill();   // the cut end of the stave
        if(isLow){ c.lineWidth = 2.6; c.strokeStyle = LOW; rr(c, x - 2, top - 5, sw + 4, base - top + 10, 4); c.stroke(); }
        var row = stag && i % 2 ? labF + 7 : 0, ly = base + (g.ph ? 12 : 15) + row;
        if(row){ c.strokeStyle = 'rgba(120,80,35,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + sw / 2, base + 5); c.lineTo(x + sw / 2, ly - labF * 0.6); c.stroke(); }
        text(c, labs[i], x + sw / 2, ly, labF, isLow ? LOW : '#6B5B3A', 'center', 900, 'rgba(255,245,225,.9)');
        if(!S.hide && (isLow || pitch > 34)){
          // over the stave where there is room, otherwise on the wood just below its cut end, so a tall stave never pushes its percent into the shelf
          var pTop = top - (g.ph ? 13 : 12);
          var inside = pTop < g.bar + 16 || (!S.hide && Math.abs(x + sw / 2 - B.x) < (g.ph ? 58 : 92) && Math.abs(pTop - chipY) < (g.ph ? 22 : 30));
          if(!inside && Math.abs(pTop - yOf(100)) < pctF * 0.9) pTop -= pctF * 0.9;   // never sitting on the pattern's dashed line
          text(c, Math.round(pct) + '%', x + sw / 2, inside ? top + pctF * 0.95 + 3 : pTop, pctF, inside ? '#FFF3DC' : isLow ? LOW : '#7A6540', 'center', 900, inside ? 'rgba(80,50,18,.75)' : 'rgba(255,245,225,.92)');
        }
      }
      // the two hoops, over the staves
      [0.22, 0.62].forEach(function(f){ var y = base - (base - inTop) * f, hh = Math.max(5, B.h * 0.028);
        c.fillStyle = lin(c, y, y + hh, [[0, '#9AA0A6'], [0.45, '#E3E7EA'], [1, '#848B91']]); c.fillRect(x0 - 4, y, B.w + 8, hh);
        c.fillStyle = 'rgba(40,25,8,.18)'; c.fillRect(x0 - 4, y + hh, B.w + 8, 2); });
      // the line of the pattern
      var py = yOf(100); c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = 'rgba(70,45,15,.8)'; c.beginPath(); c.moveTo(x0 - 10, py); c.lineTo(B.x + B.w / 2 + 10, py); c.stroke(); c.setLineDash([]);
      // beside the line where the table is free, otherwise just above its right end: the wider barrel reaches the foods
      var plf = g.ph ? 10.5 : 12.5, pl = 'the pattern', plw = width(c, pl, plf), pr = B.x + B.w / 2 + 12;
      if(pr + plw < g.W - g.plateW - 4) text(c, pl, pr, py, plf, '#6B5B3A', 'left', 900, 'rgba(247,231,210,.95)');
      else text(c, pl, B.x + B.w / 2 - 4, py - plf - 7, plf, '#6B5B3A', 'right', 900, 'rgba(247,231,210,.95)');
      // the water spilling over the shortest stave
      if(!S.hide && !K.reduced() && lowPct > 2 && lowPct < MAXP){
        var ix = X.AAS.map(function(x2){ return x2.id; }).indexOf(s.aa), sx = x0 + ix * pitch + pitch / 2, right = sx > B.x;
        for(i = 0; i < 5; i++){ var t2 = (now0 * 1.4 + i / 5) % 1, dx = (right ? 1 : -1) * (sw * 0.5 + 4 + t2 * 30), dy = waterY + t2 * t2 * 52;
          c.fillStyle = 'rgba(90,186,224,' + (0.9 * (1 - t2)).toFixed(2) + ')'; c.beginPath(); c.ellipse(sx + dx, dy, 3.4 - t2 * 1.2, 4.6 - t2 * 1.4, 0, 0, 7); c.fill(); }
      }
      G.score = { x: B.x, y: waterY };
      if(!S.hide) chip(c, 'Score ' + Math.round(s.pct) + '%', B.x, Math.max(g.bar + 16, inTop - (g.ph ? 24 : 30)), s.pct >= 100 ? FULL : LOW, g.ph ? 12 : 14.5, true);
    }
    function paint(){
      if(!G) return; var c = cx, g = G;
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var a = S.q && S.q.p.a ? S.q.p.a : S.pair.a, b = S.q && S.q.p.b ? S.q.p.b : S.pair.b, one = S.q && S.q.p.food;
      var fb = S.q && S.q.p.share != null ? S.q.p.share / 100 : A.fb;
      if(one) plate(c, g.plateW / 2 + (g.ph ? 4 : 10), one, 1, true);
      else { plate(c, g.plateW / 2 + (g.ph ? 4 : 10), a, 1 - fb, fb < 0.999); plate(c, g.W - g.plateW / 2 - (g.ph ? 4 : 10), b, fb, fb > 0.001); }
      barrel(c);
    }

    /* ---- words */
    function words(){
      var P = prof(), s = X.score(P, pat()), aa = X.aaOf(s.aa);
      if(S.q){ cv.setAttribute('aria-label', 'A barrel with one stave for each indispensable amino acid.'); return; }
      cause.say(X.says(S.pair, A.fb, pat()));
      var t = Math.round(A.fb * 100) + ' percent of the protein from ' + X.FOODS[S.pair.b].name + '. The shortest stave is ' + aa.name + ', at ' + Math.round(P[s.aa] / pat()[s.aa] * 100) + ' percent of the ' + pat().tab.toLowerCase() + ' pattern, so the amino acid score is ' + Math.round(s.pct) + ' percent.';
      cv.setAttribute('aria-label', t); say(t); if(share) share.name(Math.round(A.fb * 100) + '% of the protein from ' + X.FOODS[S.pair.b].name); refLater();
    }
    function narrow(){ return vis() < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    // over the water, just above the table: at the foot it covered the pattern buttons, and then the row of names
    var cue = K.cue(layer, { key: 'ntr-pp', text: 'Drag in the second food', side: 'above', at: function(){ return [G ? G.barrel.x : 40, G ? G.table + 2 : 40]; } });
    var tour = K.tour({ key: 'ntr-pp', label: 'Show me how', steps: [
      { id: 'share', text: 'Drag the share of the protein that comes from the second food. Watch the shortest stave.', target: function(){ return share ? share.el : scene; } },
      { id: 'pair', text: 'Try wheat and peanuts. Both are short of the same amino acid, so nothing is filled in.', target: function(){ return bar; } },
      { id: 'pat', text: 'The score is always a comparison. Change the pattern and the same food scores differently.', target: function(){ return foot; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'pp-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var P = prof(), p2 = pat(), rows = X.AAS.map(function(x){ return [x.short, X.num(P[x.id], 1), p2[x.id], Math.round(P[x.id] / p2[x.id] * 100) + '%']; });
      var a = X.FOODS[S.pair.a], b = X.FOODS[S.pair.b];
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>' +
        (S.q ? '' : T.dataTable(['Amino acid', 'mg per g protein', 'Pattern', 'Of the pattern'], rows, Math.round(A.fb * 100) + '% of the protein from ' + b.name + ', ' + p2.tab.toLowerCase() + ' pattern')) +
        '<h3 class="ls-title-l">The words</h3><p><b>Limiting amino acid:</b> the indispensable amino acid in shortest supply against the pattern. It sets the <b>amino acid score</b> = lowest ratio × 100.</p>' +
        '<p><b>Complementary proteins</b> make up for each other\'s weak points. Two foods short of the <i>same</i> amino acid do not: try wheat and peanuts.</p>' +
        '<p><b>PDCAAS</b> = amino acid score (cut at 1.00) × digestibility. Digestibility is not shown in the picture; the problems give it.</p>' +
        '<p>Nobody has to put two foods on one plate. Free amino acids stay around for hours, so for healthy adults variety over the day is enough.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The barrel shows nine indispensable amino acids as one gram of protein, so it says nothing about how much protein a food holds, how well it is digested, or anything else in the food. A mix is the protein weighted mean of the two profiles: that is how a mix is scored, and averaging the two <i>scores</i> instead is the classic mistake. Histidine is counted here, as both patterns do. Real foods vary from batch to batch, and cooking changes a little; one published profile is used for each food.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p><b>Foods:</b> USDA FoodData Central, SR Legacy, read 2026-12-30: ' + X.PAIRS.map(function(q){ return ''; }).join('') +
        Object.keys(X.FOODS).map(function(k){ var f = X.FOODS[k]; return '<a href="https://fdc.nal.usda.gov/food-details/' + f.fdc + '/nutrients" rel="nofollow">' + esc(f.full) + '</a> (' + f.fdc + ')'; }).join('; ') + '.</p>' +
        '<p><b>Patterns:</b> Millward, <i>Amino acid scoring patterns for protein quality assessment</i>, Br J Nutr (2012) 108 (Suppl 2) S31-S43, table 1: the 1985 preschool child pattern, which the 1991 consultation kept for everyone over two and which PDCAAS uses, and the FAO/WHO/UNU 2007 adult pattern.</p>' +
        '<p>One note on soybeans: reviews often name the sulphur amino acids as soy\'s first limiting. This USDA profile is high in methionine and cysteine, so valine or lysine comes out lowest instead. Profiles differ by variety and by laboratory.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'pp-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function fresh(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = fresh(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    var HIDE = { limit: 1, one: 1, mix: 1, pdcaas: 1, read: 1 };
    function look(q){ var p = q.p; if(p.pat) S.pat = p.pat; if(p.a && p.b){ S.pair = { id: 'q', tab: '', short: '', a: p.a, b: p.b }; S.fb = (p.share || 0) / 100; } if(p.type === 'least'){ S.fb = q.done ? p.key / 100 : 0; } A.fb = S.fb; S.hide = !q.done && !!HIDE[p.type]; }
    function openQ(){
      var q = S.q, p = q.p; look(q);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; G = null; bg = null; layout(true); update();
      var form = el('form', 'pp-form'), msg = el('div', 'pp-msg'), sol = el('ol', 'pp-sol'), act = el('div', 'pp-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.rowsOf) form.appendChild(tableOf(p));
      if(!p.options){ num = el('label', 'pp-num', '<span class="pp-l">' + p.lab + '</span><span class="pp-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'pp-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pp-op', '<input type="radio" name="pp-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri pp-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done; var h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(p.type === 'least' && !inp) return Math.round(S.fb * 100); if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.num(p.key, p.unit === '' ? 2 : p.key % 1 ? 1 : 0); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : X.num(p.key, p.unit === '' ? 2 : p.key % 1 ? 1 : 0) + (p.unit ? ' ' + p.unit : '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'pp-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('nutrition-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        look(q); q.place(); layout(true); update(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function tableOf(p){
      var P = p.food ? X.mg(p.food) : X.mix(p.a, p.b, (p.share || 50) / 100), P2 = p.a && p.type !== 'limit' ? [X.mg(p.a), X.mg(p.b)] : null, pt = X.PATTERNS[p.pat];
      var head = P2 ? ['', X.FOODS[p.a].tab, X.FOODS[p.b].tab, 'Pattern'] : ['', 'mg per g protein', 'Pattern'];
      var rows = p.rowsOf.map(function(id){ var x = X.aaOf(id); return P2 ? [x.short, X.num(X.mg(p.a)[id], 1), X.num(X.mg(p.b)[id], 1), pt[id]] : [x.short, X.num(P[id], 1), pt[id]]; });
      var capn = (P2 ? 'Milligrams in a gram of each food\'s protein' : 'Milligrams in a gram of protein') + ', against the ' + pt.tab.toLowerCase() + ' pattern';
      return el('div', 'pp-tab', '<table><caption>' + capn + '</caption><thead><tr>' + head.map(function(x){ return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function(r){ return '<tr><th scope="row">' + esc(r[0]) + '</th>' + r.slice(1).map(function(v){ return '<td>' + esc(String(v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; S.hide = false; S.pair = EX.pair; S.fb = EX.fb; S.pat = EX.pat; A.fb = S.fb; G = null; bg = null; layout(true); update(); cue.show(); }
      refHtml(); if(user) T.event('nutrition-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pp-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); update(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = fresh(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__pp = { S: S, A: A, G: function(){ return G; }, set: function(id, fb, pt){ pickPair(X.byId(id)); if(pt) S.pat = pt; S.fb = fb; A.fb = fb; if(share) share.value(Math.round(fb * 100)); update(); }, problem: function(n, t){ Z.type = t || ''; Z.cur = fresh(n || 4242); go('quiz', false); }, mode: function(m){ go(m, false); } };
  });
})();
