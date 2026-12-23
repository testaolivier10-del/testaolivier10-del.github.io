/* Buffer calculations, tools v2 (docs/tools-v2-chem-buffer-drills-brief.md; the standard: docs/tools-v2-standard.md).
   On the shared kit (assets/course/tool-kit2.js) through the course adapter ApChemTools.studioKit2 (chem-tools.js), as
   the Buffers tool (chem/assets/tools/buffer-drills.js, the why) beside which this is the how: every buffer number
   worked from what is drawn.

   THE ONE IDEA: a buffer's pH comes from the ratio of its two forms, so every buffer calculation is moles first, then
   the log of the ratio. Four screens, one idea each, on one lab bench:
   RATIO: a beaker of 22 particles (1.00 mmol each in 100.0 mL), each the acid form (with its H) or the base form; the
     knob slides along a ruler that is Henderson-Hasselbalch itself (log of the ratio on top, the pH under it), and each
     step turns one particle. The sheet writes pH = pKa + log(base / acid) with the counts drawn.
   MOLES FIRST: the same beaker with n mmol of each form; the knob adds 1.00 M HCl (left) or NaOH (right), 1.00 mL
     (1.00 mmol) a step. Each drop falls from its dropper, its ion meets the form that takes it and an H⁺ moves across;
     the sheet is the Before, Change, After table in mmol, then the new ratio and pH. Past capacity the ion stays, the
     table shows it left over and the pH comes from it in the total volume.
   HALFWAY: 25.0 mL of 0.100 M weak acid (or base) under a burette of 0.100 M NaOH (or HCl); the knob rides the curve,
     1.25 mL (one particle, 0.125 mmol) a step, and a lens shows the particles; at 12.50 mL the two forms are equal and
     pH = pKa.
   CHOOSE A BUFFER: six bottles stand on a shelf whose edge is the pH scale, each at its pKa with its useful range
     (pKa ± 1); the target pH knob picks the nearest, and two cylinders measure the 0.100 M solutions to mix.
   Every number shown comes from what is DRAWN at that frame: counts from the particles drawn in each form (a particle
   counts once its H is halfway moved), the table from the drops landed, the volumes from the liquid drawn. pH is the
   exam's method (ApChemMath.bufcalc.method: Henderson-Hasselbalch with pKa as written while both forms are there in a
   ratio from 1 : 10 to 10 : 1; a weak acid or base alone; the leftover strong acid or base), checked against the exact
   pH by the validator. Reduced motion: a short cross fade and the result at once.
   TEST YOURSELF: the drill (T.drill), five kinds generated without end (ApChemMath.bufcalc.generate): pH from the
   amounts, strong acid or base added, capacity, the half-equivalence point, choosing a buffer; ids
   "buffer-calculations:<pair>:<step>", ?seed= and #quiz open it. */
(function(){
  'use strict';
  var SLUG = 'buffer-calculations';
  var T = window.ApChemTools;
  if(!T) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function f1(v){ return (+v).toFixed(1); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function plain(h){ return String(h).replace(/<[^>]+>/g, ''); }
  var SUBD = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  // a formula in svg: subscript digits lowered and smaller (CH₃ -> CH<tspan>3</tspan>), charges as written
  function svgChem(t){ return esc(t).replace(/[₀-₉]+/g, function(m){ return '<tspan class="bc2-sub" dy="0.26em">' + m.split('').map(function(c){ return SUBD[c]; }).join('') + '</tspan><tspan dy="-0.26em">​</tspan>'; }); }
  function txt(x, y, cls, t, anchor, extra){ return '<text class="' + cls + '" x="' + f1(x) + '" y="' + f1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + t + '</text>'; }

  function boot(){
    var K = window.LevlKit2, M = window.ApChemMath, BC = M && M.bufcalc;
    if(!K || !BC) return;
    var F = function(x, d){ return T.F(x, d == null ? 2 : d); };

    T.mount(SLUG, function(app, data, ctx){
      var X = data.explore, CTX = {};
      data.contexts.forEach(function(c){ CTX[c.id] = c; });
      var BUFS = X.buffers.map(function(id){ return BC.pair(CTX[id]); });
      var SHELF = X.shelf.map(function(id){ return BC.pair(CTX[id]); });
      var TABS = [{ value: 'ratio', label: 'Ratio', short: 'Ratio' }, { value: 'moles', label: 'Moles first', short: 'Moles' }, { value: 'half', label: 'Halfway', short: 'Halfway' }, { value: 'choose', label: 'Choose', short: 'Choose' }];
      var PURPOSE = { ratio: 'See how the ratio of the two forms sets the pH.', moles: 'Add strong acid or base: moles first, then the ratio.', half: 'See why pH = pKa halfway to the equivalence point.', choose: 'Pick a buffer by its pKa, then mix it.' };
      var S = { tab: 'ratio', bi: 0, amt: X.add.amounts[0], mode: 'explore', took: {} };
      function P(){ return BUFS[S.bi]; }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'bc2';
      var top = document.createElement('div'); top.className = 'bc2-top';
      var tabs = K.tabs({ label: 'What to explore', value: 'ratio', items: TABS, onChange: function(v){ hideCue(true); setTab(v); } });
      top.appendChild(tabs.el);
      var chips = document.createElement('div'); chips.className = 'bc2-chips'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Buffer');
      chips.innerHTML = '<span class="bc2-chips-l" aria-hidden="true">Buffer</span>' + BUFS.map(function(p, i){ return '<button type="button" class="bc2-chip" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + esc(p.name + ' buffer') + '">' + esc(X.short[p.id] || p.name) + '</button>'; }).join('');
      chips.addEventListener('click', function(e){ var b = e.target.closest('.bc2-chip'); if(!b) return; hideCue(true); pickBuffer(+b.getAttribute('data-i')); });
      top.appendChild(chips);
      var amts = document.createElement('div'); amts.className = 'bc2-chips bc2-amts'; amts.setAttribute('role', 'group'); amts.setAttribute('aria-label', 'Amount of each form');
      amts.innerHTML = '<span class="bc2-chips-l" aria-hidden="true">Each form</span>' + X.add.amounts.map(function(n, i){ return '<button type="button" class="bc2-chip" data-n="' + n + '" aria-pressed="' + (i === 0) + '" aria-label="' + n + ' millimoles of each form">' + n + ' mmol</button>'; }).join('');
      amts.addEventListener('click', function(e){ var b = e.target.closest('.bc2-chip'); if(!b) return; hideCue(true); pickAmount(+b.getAttribute('data-n')); });
      top.appendChild(amts);
      stage.appendChild(top);
      var head = K.head({ purpose: PURPOSE.ratio, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sceneBox = document.createElement('div'); sceneBox.className = 'bc2-scene'; sceneBox.id = T.nid('bc2');
      sceneBox.innerHTML = '<svg class="bc2-back" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"></svg><svg class="bc2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"></svg><svg class="bc2-mov" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"></svg>';
      stage.appendChild(sceneBox);
      tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', sceneBox.id); });
      // three layers: the wall behind, the still picture (glass, liquid, sheet, ruler), the moving particles on their own
      // layer (composited apart, so a frame repaints only them) with the glass rim over them
      var back = sceneBox.querySelector('.bc2-back'), svg = sceneBox.querySelector('.bc2-svg'), mov = sceneBox.querySelector('.bc2-mov'), layer = K.layer(sceneBox);
      var lines = document.createElement('div'); lines.className = 'bc2-lines';
      var cause = K.cause({ label: 'Why' });
      var btns = document.createElement('div'); btns.className = 'bc2-btns';
      var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn bc2-again'; again.textContent = 'Start over'; again.hidden = true;
      again.addEventListener('click', function(){ hideCue(true); startOver(); });
      btns.appendChild(again); lines.appendChild(cause.el); lines.appendChild(btns); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      var sayT = null;
      function say(t){ svg.setAttribute('aria-label', PURPOSE[S.tab] + ' ' + t); clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

      /* ---------------------------------------------------- measuring and the geometry (px; the svg's viewBox is its size) */
      var MC = document.createElement('canvas').getContext('2d'), FAM = null;
      function measure(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(plain(t).replace(/[₀-₉]/g, 'x')).width; }
      function availH(phone){
        var sc = sceneBox.getBoundingClientRect(), lh = phone ? 128 : sc.width < 860 ? 118 : 66;
        if(phone) return Math.max(540, window.innerHeight - lh - 16);
        return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 470, 760);
      }
      var G = null;
      function geo(W){
        var phone = W <= 640, wide = W >= 860, H = availH(phone), g = { W: W, H: H, phone: phone, wide: wide, tab: S.tab };
        g.fs = wide ? { lab: 14, tick: 12.5, eq: 17, big: 30, tab: 13 } : phone ? { lab: 12.5, tick: 11.5, eq: 14.5, big: 24, tab: 12 } : { lab: 13, tick: 12, eq: 15.5, big: 26, tab: 12.5 };
        g.benchH = wide ? 40 : 26;
        if(S.tab === 'choose') return geoChoose(g);
        var rulerH = S.tab === 'half' ? 0 : wide ? 152 : 146;
        var sheetH = wide ? 0 : S.tab === 'half' ? clamp(Math.round(H * 0.42), 250, 330) : S.tab === 'moles' ? 196 : 122;
        g.rulerH = rulerH; g.sheetH = sheetH;
        g.benchY = H - rulerH - sheetH - g.benchH;
        // the vessel column: on wide screens the left part, the sheet on the right
        var colW = wide ? Math.round(W * (S.tab === 'half' ? 0.46 : 0.44)) : W;
        g.colW = colW;
        if(S.tab === 'half') geoHalf(g); else geoBeaker(g);
        // the sheet: right of the vessel (wide) or under the ruler (narrow)
        if(wide) g.sheet = { x: colW + 6, y: 16, w: W - colW - 22, h: g.benchY - 22 };
        else g.sheet = { x: 10, y: H - sheetH + 6, w: W - 20, h: sheetH - 12 };
        if(rulerH) g.ruler = { x0: wide ? 96 : 62, x1: W - (wide ? 46 : 30), y: g.benchY + g.benchH + 68 };
        if(S.tab === 'half') geoCurve(g);
        return g;
      }
      function geoBeaker(g){
        var avail = g.benchY - 24 - (S.tab === 'moles' ? 62 : 0), bw = clamp(Math.round(Math.min(g.colW * (g.wide ? 0.74 : 0.86), avail * (g.wide ? 0.92 : 1.05))), 190, 420), bh = clamp(Math.round(bw * 0.92), 170, avail);
        var cx = Math.round(g.colW / 2) + (S.tab === 'moles' && !g.wide ? 0 : 0);
        g.bk = { x0: cx - bw / 2, x1: cx + bw / 2, y1: g.benchY, y0: g.benchY - bh };
        // the liquid: 100.0 mL up to 82% of the glass, the added mL above it
        g.full = (g.bk.y1 - 8) - (g.bk.y1 - g.bk.y0) * 0.78;
        g.mlPx = ((g.bk.y1 - 8) - g.full) / 100;
        g.pool = { kind: 'rect', x0: g.bk.x0 + 12, x1: g.bk.x1 - 12, y0: g.full + 10, y1: g.bk.y1 - 14 };
        if(S.tab === 'moles'){
          var dy = g.bk.y0 - 54;
          g.drop = { acid: [g.bk.x0 + bw * 0.24, Math.max(20, dy)], base: [g.bk.x1 - bw * 0.24, Math.max(20, dy)] };
        }
      }
      function geoHalf(g){
        // the burette and flask on the left of the column, the lens (a look inside) on its right, clear of the flask;
        // the curve on the sheet
        var avail = g.benchY - 12, cw = g.colW, fw = clamp(Math.round(Math.min(cw * 0.36, avail * 0.5)), 96, 190), fh = Math.round(fw * 1.0);
        var fx = Math.round(Math.max(fw / 2 + 58, cw * 0.27));
        g.flask = { cx: fx, w: fw, h: fh, y1: g.benchY, y0: g.benchY - fh, neck: fw * 0.22 };
        g.burette = { x: fx, y0: 10, y1: g.flask.y0 - 30, w: g.wide ? 20 : 16 };
        var room = cw - (fx + fw / 2) - 22, lr = clamp(Math.round(Math.min(room / 2, (g.benchY - 64) / 2)), 64, 140);
        g.lens = { cx: Math.round(cw - 12 - lr), cy: Math.round(Math.max(lr + 30, g.benchY - lr - 44)), r: lr };
        g.pool = { kind: 'circle', cx: g.lens.cx, cy: g.lens.cy, r: lr - 9 };
      }
      function geoChoose(g){
        var W = g.W, H = g.H;
        g.mixH = g.wide ? 0 : clamp(Math.round(H * 0.4), 210, 280);
        g.shW = g.wide ? Math.round(W * 0.62) : W;
        g.ax = { x0: g.wide ? 40 : 26, x1: g.shW - (g.wide ? 24 : 20), lo: 2.5, hi: 11.5 };
        g.shelfY = [Math.round((H - g.mixH) * 0.32), Math.round((H - g.mixH) * 0.6)];
        g.axisY = H - g.mixH - (g.wide ? 70 : 62);
        g.mix = g.wide ? { x: g.shW + 8, y: 18, w: W - g.shW - 24, h: H - 36 } : { x: 10, y: H - g.mixH + 4, w: W - 20, h: g.mixH - 12 };
        return g;
      }
      function xOfPH(g, ph){ return g.ax.x0 + (ph - g.ax.lo) / (g.ax.hi - g.ax.lo) * (g.ax.x1 - g.ax.x0); }

      /* ---------------------------------------------------- particles: cells in the pool, one element each */
      var PT = [], CELLS = [], R = 10, EV = [], HIST = [], raf = 0, run = true;
      function cellsFor(pool, n){
        // the largest hex grid of cells in the pool that holds n, then a seeded shuffle so the forms mix
        var best = null;
        for(var d = 84; d >= 16; d -= 1){
          var out = [], rowH = d * 0.87, r0 = 0;
          if(pool.kind === 'rect'){
            for(var y = pool.y0 + d / 2; y <= pool.y1 - d / 2 + 0.01; y += rowH, r0++) for(var x = pool.x0 + d / 2 + (r0 % 2 ? d / 2 : 0); x <= pool.x1 - d / 2 + 0.01; x += d) out.push([x, y]);
          } else {
            for(var y2 = pool.cy - pool.r + d / 2; y2 <= pool.cy + pool.r - d / 2; y2 += rowH, r0++) for(var x2 = pool.cx - pool.r + d / 2 + (r0 % 2 ? d / 2 : 0); x2 <= pool.cx + pool.r - d / 2; x2 += d) if(Math.hypot(x2 - pool.cx, y2 - pool.cy) <= pool.r - d / 2) out.push([x2, y2]);
          }
          if(out.length >= n){
            // centre the grid in the pool
            var xs = out.map(function(c){ return c[0]; }), ys = out.map(function(c){ return c[1]; });
            if(pool.kind === 'rect'){ var ox = ((pool.x0 + pool.x1) - (Math.min.apply(null, xs) + Math.max.apply(null, xs))) / 2, oy = ((pool.y0 + pool.y1) - (Math.min.apply(null, ys) + Math.max.apply(null, ys))) / 2; out = out.map(function(c){ return [c[0] + ox, c[1] + oy]; }); }
            best = { d: d, cells: out }; break;
          }
        }
        if(!best) best = { d: 16, cells: [] };
        var rr = M.rng(7);
        for(var i = best.cells.length - 1; i > 0; i--){ var j = Math.floor(rr() * (i + 1)); var t = best.cells[i]; best.cells[i] = best.cells[j]; best.cells[j] = t; }
        return best;
      }
      var pg = null, ig = null, fx = null;
      function particleEl(p){
        var g = mk('g', 'bc2-p'), r = R;
        g.innerHTML = '<circle class="bc2-pa" r="' + f1(r) + '"/><circle class="bc2-pbb" r="' + f1(r) + '"/><circle class="bc2-pshine" cx="' + f1(-r * 0.32) + '" cy="' + f1(-r * 0.36) + '" r="' + f1(r * 0.3) + '"/>' +
          '<g class="bc2-ph" transform="translate(' + f1(r * 0.74) + ' ' + f1(-r * 0.7) + ')"><circle r="' + f1(r * 0.5) + '"/></g>' +
          '<g class="bc2-q"><circle cx="' + f1(-r * 0.78) + '" cy="' + f1(-r * 0.72) + '" r="' + f1(r * 0.42) + '"/><path d="M' + f1(-r * 0.98) + ' ' + f1(-r * 0.72) + 'h' + f1(r * 0.4) + (p.isB ? 'M' + f1(-r * 0.78) + ' ' + f1(-r * 0.92) + 'v' + f1(r * 0.4) : '') + '"/></g>';
        return g;
      }
      // f = 1: the acid form (with its H); 0: the base form. The badge is the charge of the form that has one.
      function paintP(q){
        var f = q.f, el = q.el;
        // only what changed (a frame touches the particles that move, never all of them)
        if(q._pf === f && q._ph === !!q.hold && q._px === q.x) return;
        q._pf = f; q._ph = !!q.hold; q._px = q.x;
        var isB = P().isB;
        el.setAttribute('transform', 'translate(' + f1(q.x) + ' ' + f1(q.y) + ')');
        el.querySelector('.bc2-pa').style.opacity = f;
        el.querySelector('.bc2-pbb').style.opacity = 1 - f;
        var h = el.querySelector('.bc2-ph'); h.style.opacity = clamp(f * 1.6 - 0.3, 0, 1); h.setAttribute('transform', 'translate(' + f1(R * (0.74 + (1 - f) * 0.5)) + ' ' + f1(-R * (0.7 + (1 - f) * 0.5)) + ') scale(' + (0.4 + 0.6 * f).toFixed(3) + ')');
        el.querySelector('.bc2-q').style.opacity = isB ? clamp(f * 1.6 - 0.3, 0, 1) : clamp((1 - f) * 1.6 - 0.3, 0, 1);
        q.held = !!q.hold; el.classList.toggle('is-held', !!q.hold);
      }
      function ionEl(kind){
        // OH⁻: an O with one H and a minus; H₃O⁺: an O with three H and a plus; H₂O: an O with two H (it fades)
        var g = mk('g', 'bc2-ion is-' + kind), r = R * 0.82, hs = kind === 'oh' ? [[0.8, 0.55]] : kind === 'h3o' ? [[0.85, 0.5], [-0.85, 0.5], [0, -0.98]] : [[0.8, 0.55], [-0.8, 0.55]];
        g.innerHTML = '<circle class="bc2-o" r="' + f1(r) + '"/>' + hs.map(function(h){ return '<circle class="bc2-ih" cx="' + f1(h[0] * r) + '" cy="' + f1(h[1] * r) + '" r="' + f1(r * 0.46) + '"/>'; }).join('') +
          (kind === 'water' ? '' : '<g class="bc2-iq"><circle cx="' + f1(-r * 0.95) + '" cy="' + f1(-r * 0.85) + '" r="' + f1(R * 0.4) + '"/><path d="M' + f1(-r * 0.95 - R * 0.2) + ' ' + f1(-r * 0.85) + 'h' + f1(R * 0.4) + (kind === 'h3o' ? 'M' + f1(-r * 0.95) + ' ' + f1(-r * 0.85 - R * 0.2) + 'v' + f1(R * 0.4) : '') + '"/></g>');
        return g;
      }

      /* ---------------------------------------------------- the per-tab state (numbers of the model) */
      var ST = {};
      function freshState(tab){
        if(tab === 'ratio') return { a: X.ratio.start, aim: X.ratio.start };
        if(tab === 'moles') return { k: 0, aim: 0 };
        if(tab === 'half') return { k: 0, aim: 0 };
        return { tg: X.choose.start, VA: null, VAd: null };
      }
      ['ratio', 'moles', 'half', 'choose'].forEach(function(t){ ST[t] = freshState(t); });
      // the counts drawn now: a particle in the acid form while f >= 0.5; an ion counts once landed (u past its landing)
      function drawn(){
        var c = { acid: 0, base: 0, oh: 0, h3o: 0, k: 0 };
        PT.forEach(function(q){ if(q.f >= 0.5) c.acid++; else c.base++; });
        if(S.tab === 'moles' || S.tab === 'half'){
          var st = ST[S.tab];
          c.k = HIST.reduce(function(s, e){ return s + (e.u >= e.count ? e.sign : 0); }, 0);
          HIST.forEach(function(e){ if(!e.partner && e.u >= e.land) c[e.ion]++; });
        }
        return c;
      }

      /* ---------------------------------------------------- laying out a tab: the still scene and the particles */
      var lastW = 0, ruler = null, knob = null, tgt = null, sheet = null;
      function layoutNow(force){
        var W = Math.round(sceneBox.getBoundingClientRect().width);
        if(!W || S.mode !== 'explore') return;
        if(!force && W === lastW && G && G.tab === S.tab && Math.abs(G.H - availH(W <= 640)) < 2) return;
        lastW = W;
        snapEvents();
        G = geo(W);
        sceneBox.style.height = G.H + 'px';
        [back, svg, mov].forEach(function(s){ s.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H); s.setAttribute('width', G.W); s.setAttribute('height', G.H); });
        back.innerHTML = backHtml();
        svg.innerHTML = ''; mov.innerHTML = '';
        if(S.tab === 'choose') buildChoose(); else buildVessel();
        buildControls();
        shown.key = ''; shown.lk = null;
        paintAll();
        if(cue.active()) cue.place();
      }
      function backHtml(){
        var g = G, h = [], gid = 'bc2g';
        h.push('<defs><linearGradient id="' + gid + '-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bc2s-wall0"/><stop offset="1" class="bc2s-wall1"/></linearGradient>' +
          '<linearGradient id="' + gid + '-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bc2s-bn0"/><stop offset="1" class="bc2s-bn1"/></linearGradient>' +
          '<linearGradient id="' + gid + '-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="bc2s-gl0"/><stop offset="0.5" class="bc2s-gl1"/><stop offset="1" class="bc2s-gl0"/></linearGradient>' +
          '<linearGradient id="' + gid + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="bc2s-wd0"/><stop offset="1" class="bc2s-wd1"/></linearGradient></defs>');
        var wallB = S.tab === 'choose' ? g.H - g.mixH : g.benchY + g.benchH;
        h.push('<rect class="bc2-wall" x="0" y="0" width="' + g.W + '" height="' + wallB + '"/>');
        for(var y = 34; y < wallB - 4; y += 34) h.push('<path class="bc2-grout" d="M0 ' + y + 'H' + g.W + '"/>');
        if(S.tab !== 'choose') h.push('<rect class="bc2-bench" x="0" y="' + g.benchY + '" width="' + (g.wide ? g.colW : g.W) + '" height="' + g.benchH + '"/><path class="bc2-benchedge" d="M0 ' + (g.benchY + 0.75) + 'H' + (g.wide ? g.colW : g.W) + '"/>');
        // the paper under the ruler and the sheet
        if(g.ruler) h.push('<rect class="bc2-paper" x="8" y="' + (g.benchY + g.benchH + 6) + '" width="' + (g.W - 16) + '" height="' + (g.rulerH - 12) + '" rx="10"/>');
        if(g.sheet) h.push('<rect class="bc2-sheetbg" x="' + g.sheet.x + '" y="' + g.sheet.y + '" width="' + g.sheet.w + '" height="' + g.sheet.h + '" rx="10"/>');
        if(S.tab === 'choose'){
          if(g.wide) h.push('<rect class="bc2-sheetbg" x="' + g.mix.x + '" y="' + g.mix.y + '" width="' + g.mix.w + '" height="' + g.mix.h + '" rx="10"/>');
          else h.push('<rect class="bc2-bench" x="0" y="' + (g.H - g.mixH) + '" width="' + g.W + '" height="' + g.mixH + '"/>');
        }
        return h.join('');
      }
      function glassBeaker(b, h){
        var lip = 8;
        h.push('<ellipse class="bc2-shadow" cx="' + f1((b.x0 + b.x1) / 2) + '" cy="' + f1(b.y1 + 2) + '" rx="' + f1((b.x1 - b.x0) * 0.56) + '" ry="5"/>');
        h.push('<path class="bc2-glassbody" d="M' + f1(b.x0) + ' ' + f1(b.y0) + 'V' + f1(b.y1 - 12) + 'Q' + f1(b.x0) + ' ' + f1(b.y1) + ' ' + f1(b.x0 + 12) + ' ' + f1(b.y1) + 'H' + f1(b.x1 - 12) + 'Q' + f1(b.x1) + ' ' + f1(b.y1) + ' ' + f1(b.x1) + ' ' + f1(b.y1 - 12) + 'V' + f1(b.y0) + 'Z"/>');
      }
      function glassRim(b){
        return '<path class="bc2-glassrim" d="M' + f1(b.x0 - 6) + ' ' + f1(b.y0 - 4) + 'Q' + f1(b.x0) + ' ' + f1(b.y0 - 2) + ' ' + f1(b.x0) + ' ' + f1(b.y0 + 6) + 'V' + f1(b.y1 - 12) + 'Q' + f1(b.x0) + ' ' + f1(b.y1) + ' ' + f1(b.x0 + 12) + ' ' + f1(b.y1) + 'H' + f1(b.x1 - 12) + 'Q' + f1(b.x1) + ' ' + f1(b.y1) + ' ' + f1(b.x1) + ' ' + f1(b.y1 - 12) + 'V' + f1(b.y0) + '"/>' +
          '<path class="bc2-shine" d="M' + f1(b.x0 + 12) + ' ' + f1(b.y0 + 18) + 'V' + f1(b.y1 - 26) + '"/>';
      }
      function buildVessel(){
        var g = G, h = [], p = P();
        if(g.bk){
          glassBeaker(g.bk, h);
          h.push('<rect class="bc2-liq" x="' + f1(g.bk.x0 + 2) + '" y="' + f1(g.full) + '" width="' + f1(g.bk.x1 - g.bk.x0 - 4) + '" height="' + f1(g.bk.y1 - 2 - g.full) + '" rx="10"/>');
          h.push('<path class="bc2-liqtop" d="M' + f1(g.bk.x0 + 2) + ' ' + f1(g.full) + 'H' + f1(g.bk.x1 - 2) + '"/>');
          if(S.tab === 'moles'){
            // two droppers over the beaker: HCl (left) and NaOH (right)
            ['acid', 'base'].forEach(function(k){ var d = g.drop[k]; h.push('<g class="bc2-dropper is-' + k + '"><rect class="bc2-bulb" x="' + f1(d[0] - 9) + '" y="' + f1(d[1] - 38) + '" width="18" height="22" rx="9"/><path class="bc2-pip" d="M' + f1(d[0] - 4) + ' ' + f1(d[1] - 18) + 'h8l-2.5 18h-3z"/></g>');
              var lab = k === 'acid' ? 'HCl' : 'NaOH', w = measure(lab, g.fs.lab, 800) + 14, lx = k === 'acid' ? d[0] - 14 - w : d[0] + 14;
              h.push('<g class="bc2-dlab is-' + k + '"><rect class="bc2-dlabr" x="' + f1(lx) + '" y="' + f1(d[1] - 36) + '" width="' + f1(w) + '" height="' + f1(g.fs.lab + 9) + '" rx="6"/>' + txt(lx + w / 2, d[1] - 36 + g.fs.lab + 1.5, 'bc2-dlabt', lab, 'middle') + '</g>'); });
          }
        } else {
          // burette, flask and the lens
          var bu = g.burette, fl = g.flask, ln = g.lens;
          h.push('<path class="bc2-post" d="M' + f1(bu.x - 46) + ' ' + f1(g.benchY - 4) + 'V' + f1(bu.y0 + 4) + '"/><rect class="bc2-standbase" x="' + f1(bu.x - 66) + '" y="' + f1(g.benchY - 8) + '" width="44" height="8" rx="3"/><path class="bc2-rod" d="M' + f1(bu.x - 46) + ' ' + f1(bu.y0 + 40) + 'H' + f1(bu.x) + '"/>');
          h.push('<rect class="bc2-tube" x="' + f1(bu.x - bu.w / 2) + '" y="' + f1(bu.y0) + '" width="' + bu.w + '" height="' + f1(bu.y1 - bu.y0) + '" rx="3"/><rect class="bc2-burliq is-' + (p.isB ? 'acid' : 'base') + '" x="' + f1(bu.x - bu.w / 2 + 2) + '" y="' + f1(bu.y0 + 4) + '" width="' + (bu.w - 4) + '" height="' + f1(bu.y1 - bu.y0 - 6) + '" rx="2"/>');
          h.push('<path class="bc2-tip" d="M' + f1(bu.x - 3) + ' ' + f1(bu.y1) + 'h6l-2 18h-2z"/><rect class="bc2-cock" x="' + f1(bu.x - 11) + '" y="' + f1(bu.y1 + 2) + '" width="22" height="6" rx="2"/>');
          var tl = p.isB ? 'HCl' : 'NaOH', tw = measure(tl, g.fs.lab, 800) + 14;
          h.push('<g class="bc2-dlab is-' + (p.isB ? 'acid' : 'base') + '"><rect class="bc2-dlabr" x="' + f1(bu.x + bu.w / 2 + 6) + '" y="' + f1(bu.y0 + 12) + '" width="' + f1(tw) + '" height="' + f1(g.fs.lab + 9) + '" rx="6"/>' + txt(bu.x + bu.w / 2 + 6 + tw / 2, bu.y0 + 12 + g.fs.lab + 1.5, 'bc2-dlabt', tl, 'middle') + '</g>');
          // the flask
          var nx0 = fl.cx - fl.neck / 2, nx1 = fl.cx + fl.neck / 2, ny = fl.y0, by = fl.y0 + fl.h * 0.34;
          var flaskD = 'M' + f1(nx0) + ' ' + f1(ny) + 'V' + f1(by) + 'L' + f1(fl.cx - fl.w / 2) + ' ' + f1(fl.y1 - 8) + 'Q' + f1(fl.cx - fl.w / 2) + ' ' + f1(fl.y1) + ' ' + f1(fl.cx - fl.w / 2 + 8) + ' ' + f1(fl.y1) + 'H' + f1(fl.cx + fl.w / 2 - 8) + 'Q' + f1(fl.cx + fl.w / 2) + ' ' + f1(fl.y1) + ' ' + f1(fl.cx + fl.w / 2) + ' ' + f1(fl.y1 - 8) + 'L' + f1(nx1) + ' ' + f1(by) + 'V' + f1(ny);
          g.flaskD = flaskD;
          h.push('<ellipse class="bc2-shadow" cx="' + f1(fl.cx) + '" cy="' + f1(fl.y1 + 2) + '" rx="' + f1(fl.w * 0.55) + '" ry="5"/><path class="bc2-glassbody" d="' + flaskD + 'Z"/>');
          h.push('<clipPath id="bc2-fclip"><path d="' + flaskD + 'Z"/></clipPath><rect class="bc2-liq bc2-fliq" clip-path="url(#bc2-fclip)" x="' + f1(fl.cx - fl.w / 2) + '" y="0" width="' + fl.w + '" height="' + f1(fl.y1) + '"/>');
          h.push('<path class="bc2-glassrim" d="' + flaskD + '"/>');
          // the lens: a look inside, tied to the flask by a line
          h.push('<path class="bc2-lensline" d="M' + f1(fl.cx + fl.w * 0.3) + ' ' + f1(fl.y1 - fl.h * 0.25) + 'L' + f1(ln.cx - ln.r * 0.9) + ' ' + f1(ln.cy + ln.r * 0.3) + '"/>');
          h.push('<circle class="bc2-lensbg" cx="' + ln.cx + '" cy="' + ln.cy + '" r="' + ln.r + '"/>');
        }
        svg.insertAdjacentHTML('beforeend', '<g class="bc2-vessel">' + h.join('') + '</g>');
        // the particles
        var n = particleCount();
        var cs = cellsFor(g.pool, n.cells);
        CELLS = cs.cells; R = Math.max(7, Math.min(G.wide ? 21 : 17, cs.d * 0.36));
        pg = mk('g', 'bc2-parts'); ig = mk('g', 'bc2-ions'); fx = mk('g', 'bc2-fx');
        mov.appendChild(pg); mov.appendChild(ig); mov.appendChild(fx);
        PT = []; HIST = []; EV = [];
        for(var i = 0; i < n.p; i++){ var c = CELLS[i], q = { i: i, x: c[0], y: c[1], cell: i, f: 0, el: null, rank: i }; q.el = particleEl(p); pg.appendChild(q.el); PT.push(q); }
        setForms(true);
        replayHistory();
        if(g.bk) mov.insertAdjacentHTML('beforeend', '<g class="bc2-rim">' + glassRim(g.bk) + '</g>');
        if(g.lens) mov.insertAdjacentHTML('beforeend', '<circle class="bc2-lensrim" cx="' + g.lens.cx + '" cy="' + g.lens.cy + '" r="' + g.lens.r + '"/>' + txt(g.lens.cx, g.lens.cy - g.lens.r - 9, 'bc2-lab', 'Inside the flask', 'middle'));
        // the key: one particle of each form, with its formula, under or beside the vessel
        svg.insertAdjacentHTML('beforeend', keyHtml());
        if(g.sheet) svg.insertAdjacentHTML('beforeend', '<g class="bc2-sheet"></g>');
        if(g.ruler) svg.insertAdjacentHTML('beforeend', rulerHtml());
        if(S.tab === 'half') svg.insertAdjacentHTML('beforeend', '<g class="bc2-curveg"></g>');
      }
      function particleCount(){
        if(S.tab === 'ratio') return { p: X.ratio.total, cells: X.ratio.total };
        if(S.tab === 'moles') return { p: 2 * S.amt, cells: 2 * S.amt + X.add.extra + 4 };
        return { p: X.titr.n, cells: X.titr.n + (X.titr.steps - X.titr.n) + 3 };
      }
      // the forms the model sets now (Ratio: the first a ranks are the base form; Moles and Halfway: from the history)
      function setForms(instant){
        var p = P();
        if(S.tab === 'ratio'){ var a = ST.ratio.aim; PT.forEach(function(q){ q.ft = q.rank < a ? 0 : 1; if(instant) q.f = q.ft; }); return; }
        if(S.tab === 'moles') PT.forEach(function(q){ q.ft = q.i < S.amt ? 1 : 0; q.f = q.ft; });
        else PT.forEach(function(q){ q.ft = p.isB ? 0 : 1; q.f = q.ft; });
      }
      // rebuild the drops already in (after a resize or a tab switch): every event at its end, no motion
      function replayHistory(){
        var st = ST[S.tab]; if(!(S.tab === 'moles' || S.tab === 'half')) return;
        var k = st.k; st.k = 0; HIST = []; EV = [];
        var dir = k > 0 ? 1 : -1;
        for(var i = 0; i < Math.abs(k); i++){ var e = newEvent(dir); if(!e) break; e.u = 1; e.t0 = -1; applyEvent(e, 1); finishEvent(e); st.k += dir; }
        st.aim = st.k;
      }
      function keyHtml(){
        var g = G, p = P(), x, y, rows = [['acid', p.HA], ['base', p.A]], h = ['<g class="bc2-key">'];
        if(g.bk){ x = g.bk.x0; y = g.bk.y0 - 16; if(S.tab === 'moles') y = g.bk.y0 - 16; }
        else { x = g.lens.cx - g.lens.r; y = g.lens.cy + g.lens.r + 22; }
        // laid out left to right, each a small particle and its formula
        var cx = x, fs = g.fs.lab, r = Math.min(R, 9), w0 = 0;
        rows.forEach(function(rw){ w0 += 2 * r + 6 + measure(rw[1], fs, 700) + 16; });
        if(g.bk) cx = (g.bk.x0 + g.bk.x1) / 2 - w0 / 2; else cx = g.lens.cx - w0 / 2;
        if(S.tab === 'moles' && g.bk) y = g.bk.y1 + g.benchH - 8;
        if(S.tab === 'ratio' && g.bk) y = g.bk.y1 + g.benchH - 8;
        if(S.tab === 'half') y = Math.min(g.benchY + g.benchH - 8, g.lens.cy + g.lens.r + 22);
        rows.forEach(function(rw){
          var f = rw[0] === 'acid' ? 1 : 0;
          h.push('<g class="bc2-kp" transform="translate(' + f1(cx + r) + ' ' + f1(y - fs * 0.35) + ') scale(' + (r / R).toFixed(3) + ')">' + particleEl(p).innerHTML.replace('class="bc2-pa"', 'class="bc2-pa" style="opacity:' + f + '"').replace('class="bc2-pbb"', 'class="bc2-pbb" style="opacity:' + (1 - f) + '"').replace('class="bc2-ph"', 'class="bc2-ph" style="opacity:' + f + '"').replace('class="bc2-q"', 'class="bc2-q" style="opacity:' + ((p.isB ? f : 1 - f)) + '"') + '</g>');
          h.push(txt(cx + 2 * r + 6, y, 'bc2-klab is-' + rw[0], svgChem(rw[1])));
          cx += 2 * r + 6 + measure(rw[1], fs, 700) + 16;
        });
        h.push('</g>');
        return h.join('');
      }

      /* ---------------------------------------------------- the ruler: log of the ratio on top, the pH under it */
      function rxOf(lr){ var r = G.ruler; return r.x0 + (lr + 1) / 2 * (r.x1 - r.x0); }
      function rulerHtml(){
        var g = G, r = g.ruler, p = P(), h = ['<g class="bc2-ruler">'], y = r.y;
        if(S.tab === 'moles'){
          // the amount added: HCl to the left, NaOH to the right, capacity ticks at ± n
          var n = S.amt, mx = n + X.add.extra, ax = function(k){ return r.x0 + (k + mx) / (2 * mx) * (r.x1 - r.x0); };
          h.push('<path class="bc2-track is-acid" d="M' + f1(r.x0) + ' ' + y + 'H' + f1(ax(0)) + '"/><path class="bc2-track is-base" d="M' + f1(ax(0)) + ' ' + y + 'H' + f1(r.x1) + '"/>');
          for(var k = -mx; k <= mx; k++) h.push('<path class="bc2-tick' + (k === 0 ? ' is-major' : '') + '" d="M' + f1(ax(k)) + ' ' + (y - (k === 0 ? 9 : 5)) + 'V' + (y + (k === 0 ? 9 : 5)) + '"/>');
          [-n, n].forEach(function(k){ h.push('<path class="bc2-cap" d="M' + f1(ax(k)) + ' ' + (y - 15) + 'V' + (y + 15) + '"/>' + txt(ax(k), y + 68, 'bc2-capt', 'capacity ' + n, 'middle')); });
          h.push(txt(ax(0), y + 68, 'bc2-tickt', '0', 'middle'));
          h.push(txt(r.x0, y - 30, 'bc2-rlab is-acid', 'HCl added (mmol)', 'start'), txt(r.x1, y - 30, 'bc2-rlab is-base', 'NaOH added (mmol)', 'end'));
          r.ax = ax; r.mx = mx;
        } else {
          var marks = g.phone ? [0.1, 0.2, 0.5, 1, 2, 5, 10] : [0.1, 0.2, 0.3, 0.5, 1, 2, 3, 5, 10];
          h.push('<path class="bc2-track" d="M' + f1(r.x0) + ' ' + y + 'H' + f1(r.x1) + '"/>');
          marks.forEach(function(m){ var x = rxOf(Math.log10(m)); h.push('<path class="bc2-tick' + (m === 1 ? ' is-major' : '') + '" d="M' + f1(x) + ' ' + (y - 8) + 'V' + y + '"/>' + txt(x, y - 22, 'bc2-tickt', String(m), 'middle')); });
          [-1, -0.5, 0, 0.5, 1].forEach(function(d){ var x = rxOf(d); h.push('<path class="bc2-tick is-ph' + (d === 0 ? ' is-major' : '') + '" d="M' + f1(x) + ' ' + y + 'V' + (y + 8) + '"/><path class="bc2-guide" d="M' + f1(x) + ' ' + (y + 10) + 'V' + (y + 52) + '"/>' + txt(x, y + 68, 'bc2-tickt is-ph' + (d === 0 ? ' is-pka' : ''), (d === 0 ? 'pKa ' : '') + F(p.pK2 + d, 2), 'middle')); });
          h.push(txt(14, y + 68, 'bc2-rlab is-ph', 'pH', 'start'));
          h.push(txt(r.x0, y - 50, 'bc2-rtitle', 'ratio ' + svgChem(p.A) + ' / ' + svgChem(p.HA) + ' (log scale)', 'start'));
        }
        h.push('</g>');
        return h.join('');
      }

      /* ---------------------------------------------------- the controls on the picture */
      function buildControls(){
        if(knob){ try{ knob.el.remove(); }catch(e){} knob = null; }
        if(tgt){ try{ tgt.el.remove(); }catch(e){} tgt = null; }
        var g = G, st = ST[S.tab];
        if(S.tab === 'ratio'){
          var r = g.ruler, T0 = X.ratio.total;
          knob = K.handle(layer, { key: 'apchem-bc-ratio', label: 'Ratio of the two forms (particles in the base form)', min: 2, max: T0 - 2, step: 1, value: st.aim,
            at: function(v){ return [rxOf(Math.log10(v / (T0 - v))), r.y]; },
            pick: function(x){ var lr = clamp((x - r.x0) / (r.x1 - r.x0) * 2 - 1, -1, 1), q = Math.pow(10, lr), a = Math.round(T0 * q / (1 + q)); return clamp(a, 2, T0 - 2); },
            dir: function(){ return 0; }, valuetext: function(v){ return v + ' of ' + T0 + ' particles in the base form, ratio ' + M.fmt(v / (T0 - v), 3); },
            onInput: function(v){ hideCue(true); tourDid('knob'); setRatio(v); }, hint: 'Drag', chip: true });
        } else if(S.tab === 'moles'){
          var rm = g.ruler;
          knob = K.handle(layer, { key: 'apchem-bc-moles', label: 'Strong acid or base added (mmol; left HCl, right NaOH)', min: -rm.mx, max: rm.mx, step: 1, value: st.aim,
            at: function(v){ return [rm.ax(v), rm.y]; }, pick: function(x){ return clamp(Math.round((x - rm.x0) / (rm.x1 - rm.x0) * 2 * rm.mx - rm.mx), -rm.mx, rm.mx); },
            dir: function(){ return 0; }, valuetext: function(v){ return v === 0 ? 'nothing added' : Math.abs(v) + ' millimoles of ' + (v < 0 ? 'HCl' : 'NaOH') + ' added'; },
            onInput: function(v){ hideCue(true); tourDid('knob'); setAim(v); }, hint: 'Drag', chip: !K.used('apchem-bc-ratio') });
        } else if(S.tab === 'half'){
          var cv = g.curve;
          knob = K.handle(layer, { key: 'apchem-bc-half', label: 'Titrant added (steps of 1.25 mL)', min: 0, max: X.titr.steps, step: 1, value: st.aim,
            at: function(v){ return curvePt(v); }, pick: function(x){ return clamp(Math.round((x - cv.x0) / (cv.x1 - cv.x0) * cv.vmax / stepML()), 0, X.titr.steps); },
            dir: function(v){ var a = curvePt(Math.max(0, v - 0.5)), b = curvePt(Math.min(X.titr.steps, v + 0.5)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
            valuetext: function(v){ return F(v * stepML(), 2) + ' millilitres of ' + titrantName() + ' added'; },
            onInput: function(v){ hideCue(true); tourDid('knob'); setAim(v); }, hint: 'Drag', chip: !K.used('apchem-bc-ratio') });
        } else {
          var ax = g.ax;
          tgt = K.handle(layer, { key: 'apchem-bc-target', label: 'Target pH', min: Math.round(X.choose.min / X.choose.step), max: Math.round(X.choose.max / X.choose.step), step: 1, value: Math.round(st.tg / X.choose.step),
            at: function(v){ return [xOfPH(G, v * X.choose.step), G.axisY]; }, pick: function(x){ var ph = G.ax.lo + (x - G.ax.x0) / (G.ax.x1 - G.ax.x0) * (G.ax.hi - G.ax.lo); return clamp(Math.round(ph / X.choose.step), Math.round(X.choose.min / X.choose.step), Math.round(X.choose.max / X.choose.step)); },
            dir: function(){ return 0; }, valuetext: function(v){ return 'target pH ' + F(v * X.choose.step, 2); },
            onInput: function(v){ hideCue(true); tourDid('knob'); setTarget(M.round(v * X.choose.step, 2)); }, hint: 'Drag', chip: !K.used('apchem-bc-ratio') });
        }
      }

      /* ---------------------------------------------------- Ratio: the knob turns particles one at a time */
      function setRatio(a){
        var st = ST.ratio; if(a === st.aim) return;
        var old = st.aim; st.aim = a; S.took.ratio = true;
        // the particles whose form changes, nearest the old count first, a little apart
        var lo = Math.min(old, a), hi = Math.max(old, a), t = now(), j = 0, red = K.reduced();
        PT.filter(function(q){ return q.rank >= lo && q.rank < hi; }).sort(function(p, q){ return a > old ? p.rank - q.rank : q.rank - p.rank; }).forEach(function(q){
          q.ft = q.rank < a ? 0 : 1;
          if(red) q.f = q.ft;
          else { q.from = q.f; q.t0 = t + j * 70; q.dur = 300; j++; }
        });
        if(red){ crossFade(); paintAll(); } else kick();
      }

      /* ---------------------------------------------------- Moles first and Halfway: drops, one event per step */
      function stepML(){ return X.titr.Ca * X.titr.Va / X.titr.n / X.titr.Ct; }
      function titrantName(){ return P().isB ? 'HCl' : 'NaOH'; }
      function freeCell(near){
        var used = {}; PT.forEach(function(q){ used[q.cell] = 1; }); HIST.forEach(function(e){ if(e.cell != null && (e.partner == null || e.u < 1)) used[e.cell] = 1; });
        var best = -1, bd = Infinity;
        CELLS.forEach(function(c, i){ if(used[i]) return; var d = near ? Math.hypot(c[0] - near[0], c[1] - near[1]) : c[1]; if(d < bd){ bd = d; best = i; } });
        return best;
      }
      // a new event: +1 base added (OH⁻ takes an H from the acid form), −1 acid added (H₃O⁺ gives its H to the base form)
      function newEvent(dir){
        var st = ST[S.tab], undo = (st.k > 0 && dir < 0) || (st.k < 0 && dir > 0);
        if(undo){
          // the last drop not already on its way back
          var e0 = null; for(var hi = HIST.length - 1; hi >= 0; hi--) if(HIST[hi].dir > 0){ e0 = HIST[hi]; break; }
          if(!e0) return null;
          // a finished reaction's water had faded: it comes back to give the H back (the run reversed)
          if(!e0.el){ e0.el = ionEl(e0.u >= e0.count && e0.partner ? 'water' : e0.ion); e0.isWater = e0.u >= e0.count && !!e0.partner; e0.el.style.opacity = 0; ig.appendChild(e0.el); }
          if(e0.partner) e0.partner.busy = true;
          e0.dir = -1; e0.t0 = now(); e0.from = e0.u; return e0;
        }
        var base = dir > 0, ion = base ? 'oh' : 'h3o', want = base ? 1 : 0;
        if(S.tab === 'half') { base = !P().isB; ion = base ? 'oh' : 'h3o'; want = base ? 1 : 0; }
        var cand = PT.filter(function(q){ return q.ft === want && !q.busy; });
        var src = S.tab === 'moles' ? G.drop[base ? 'base' : 'acid'] : [G.lens.cx, G.lens.cy - G.lens.r];
        var partner = cand.length ? cand.sort(function(a, b){ return a.i - b.i; })[0] : null;
        var cell = freeCell(partner ? [partner.x, partner.y] : null);
        if(cell < 0) return null;
        var e = { sign: S.tab === 'half' ? 1 : dir, base: base, ion: ion, partner: partner, cell: cell, src: src, u: 0, dir: 1, t0: now(), from: 0, dur: 760,
          land: 0.5, count: partner ? 0.68 : 0.5, el: ionEl(ion), hEl: null };
        if(partner){ partner.busy = true; partner.ft = 1 - want; }
        ig.appendChild(e.el);
        if(partner){ e.hEl = mk('circle', 'bc2-hop', { r: f1(R * 0.5) }); fx.appendChild(e.hEl); }
        HIST.push(e);
        return e;
      }
      // where everything of an event is drawn at timeline position u (0 to 1); counts change at e.count
      function applyEvent(e, u){
        e.u = u;
        var c = CELLS[e.cell], tx = c[0], ty = c[1], sx = e.src[0], sy = e.src[1];
        var fall = clamp(u / e.land, 0, 1), fe = ease(fall), x = lerp(sx, tx, fe), y = lerp(sy, ty, fe * fe);
        var fade = e.partner ? clamp((u - 0.82) / 0.18, 0, 1) : 0;
        e.el.setAttribute('transform', 'translate(' + f1(x) + ' ' + f1(y) + ')');
        e.el.style.opacity = fall <= 0 ? 0 : (1 - fade).toFixed(3);
        if(e.partner){
          var q = e.partner, hp = clamp((u - 0.55) / 0.26, 0, 1), he = ease(hp);
          // the H moves between the partner's H spot and the ion
          var qh = [q.x + R * 0.74, q.y - R * 0.7], ih = [tx + R * 0.7, ty + R * 0.45];
          var a = e.base ? qh : ih, b = e.base ? ih : qh;
          e.hEl.setAttribute('cx', f1(lerp(a[0], b[0], he))); e.hEl.setAttribute('cy', f1(lerp(a[1], b[1], he) - Math.sin(he * Math.PI) * R * 0.8));
          e.hEl.style.opacity = hp > 0 && hp < 1 ? 1 : 0;
          // the partner's form follows the H: halfway across, it has changed
          var gone = u >= e.count;
          q.f = e.base ? (gone ? 0 : 1) : (gone ? 1 : 0);
          q.hold = u > 0.45 && u < 0.86;
          // the ion becomes water as the H passes (OH⁻ + H; H₃O⁺ − H)
          var water = u >= e.count;
          if(e.isWater !== water){ e.isWater = water; var nel = ionEl(water ? 'water' : e.ion); nel.setAttribute('transform', e.el.getAttribute('transform')); nel.style.opacity = e.el.style.opacity; ig.replaceChild(nel, e.el); e.el = nel; }
          paintP(q);
          // free again only when a forward run has finished (a run going back stays busy until finishEvent)
          if(u >= 1 && e.dir > 0) q.busy = false;
        }
      }
      function setAim(v){
        var st = ST[S.tab]; if(v === st.aim) return;
        st.aim = v; S.took[S.tab] = true; kick();
      }
      function pump(t){
        // start the next unit step toward the aim when the last one is far enough along
        var st = ST[S.tab];
        if(!(S.tab === 'moles' || S.tab === 'half')) return;
        var last = EV[EV.length - 1];
        // a long run starts its drops closer together and quicker, so a drag across the whole scale takes about 2 s
        var left = Math.abs(st.aim - st.k), gap = Math.max(40, Math.min(200, 1600 / Math.max(1, left)));
        if(st.k !== st.aim && (!last || t - last.t0 > (K.reduced() ? 0 : gap))){
          var dir = st.aim > st.k ? 1 : -1, e = newEvent(dir);
          if(e){ e.t0 = t; e.dur = left > 6 ? 420 : 760; if(e.dir < 0) e.from = e.u; EV.push(e); st.k += dir; if(K.reduced()){ applyEvent(e, e.dir > 0 ? 1 : 0); finishEvent(e); crossFade(); } }
          else st.aim = st.k;
        }
      }
      function finishEvent(e){
        var i = EV.indexOf(e); if(i > -1) EV.splice(i, 1);
        if(e.dir < 0){
          // undone: the ion left, the partner back as it was
          if(e.partner){ e.partner.busy = false; e.partner.ft = e.base ? 1 : 0; e.partner.f = e.partner.ft; e.partner.hold = false; paintP(e.partner); }
          try{ e.el.remove(); if(e.hEl) e.hEl.remove(); }catch(x){}
          var h = HIST.indexOf(e); if(h > -1) HIST.splice(h, 1);
        } else if(e.partner){ e.partner.busy = false; e.partner.hold = false; paintP(e.partner); try{ e.el.remove(); }catch(x){} e.el = null; e.gone = true; }
      }
      // land everything at once: the drops on their way, then any steps the knob asked for that had not started
      function snapEvents(){
        EV.slice().forEach(function(e){ applyEvent(e, e.dir > 0 ? 1 : 0); finishEvent(e); });
        PT.forEach(function(q){ if(q.t0 != null){ q.f = q.ft; q.t0 = null; } });
        EV = [];
        var st = ST[S.tab];
        if(PT.length && (S.tab === 'moles' || S.tab === 'half')) for(var guard = 0; st.k !== st.aim && guard < 80; guard++){
          var dir = st.aim > st.k ? 1 : -1, e = newEvent(dir);
          if(!e){ st.aim = st.k; break; }
          applyEvent(e, e.dir > 0 ? 1 : 0); finishEvent(e); st.k += dir;
        }
      }

      /* ---------------------------------------------------- Choose */
      function setTarget(tg){
        var st = ST.choose; if(tg === st.tg) return;
        st.tg = tg; S.took.choose = true; paintChoose(true); kick();
      }
      function bestOf(tg){ var d = SHELF.map(function(q){ return Math.abs(q.pKa - tg); }), b = d.indexOf(Math.min.apply(null, d)); return { q: SHELF[b], i: b, d: d[b], ok: d[b] <= 1 + 1e-9 }; }
      function mixOf(tg){ var b = bestOf(tg); if(!b.ok) return null; var rat = Math.pow(10, tg - b.q.pK2), VA = M.round(X.choose.V * rat / (1 + rat), 1); return { b: b, rat: rat, VA: VA, VH: M.round(X.choose.V - VA, 1) }; }
      function buildChoose(){
        var g = G, h = ['<g class="bc2-shelfg">'];
        // two shelves (the bottles alternate so labels never meet), the pH scale along the bench edge
        g.shelfY.forEach(function(y){ h.push('<rect class="bc2-shelf" x="' + f1(g.ax.x0 - 14) + '" y="' + y + '" width="' + f1(g.ax.x1 - g.ax.x0 + 28) + '" height="9" rx="2"/><path class="bc2-shelfedge" d="M' + f1(g.ax.x0 - 14) + ' ' + (y + 9) + 'H' + f1(g.ax.x1 + 14) + '"/>'); });
        h.push('<path class="bc2-axis" d="M' + g.ax.x0 + ' ' + g.axisY + 'H' + g.ax.x1 + '"/>');
        for(var ph = Math.ceil(g.ax.lo); ph <= g.ax.hi; ph++){ var x = xOfPH(g, ph); h.push('<path class="bc2-tick" d="M' + f1(x) + ' ' + (g.axisY - 6) + 'V' + (g.axisY + 6) + '"/>' + (g.phone && ph % 2 ? '' : txt(x, g.axisY + 8 + g.fs.tick, 'bc2-tickt', String(ph), 'middle'))); }
        h.push(txt(g.ax.x0 - 8, g.axisY - 12, 'bc2-rlab is-ph', 'pH', 'start'));
        h.push('</g><g class="bc2-tline"></g><g class="bc2-bands"></g><g class="bc2-bottles"></g><g class="bc2-mix"></g>');
        svg.innerHTML += h.join('');
        var bg = svg.querySelector('.bc2-bottles'), bh = [];
        var bw = g.wide ? 30 : 24, bhh = g.wide ? 58 : 46;
        SHELF.forEach(function(q, i){
          var tier = i % 2, y = g.shelfY[tier], x = xOfPH(g, q.pKa);
          q.bx = x; q.by = y; q.tier = tier;
          bh.push('<g class="bc2-bottle is-' + (i % 3) + '" data-i="' + i + '"><path class="bc2-bglass" d="M' + f1(x - bw / 2) + ' ' + f1(y) + 'V' + f1(y - bhh + 14) + 'Q' + f1(x - bw / 2) + ' ' + f1(y - bhh + 6) + ' ' + f1(x - 5) + ' ' + f1(y - bhh + 4) + 'V' + f1(y - bhh - 4) + 'H' + f1(x + 5) + 'V' + f1(y - bhh + 4) + 'Q' + f1(x + bw / 2) + ' ' + f1(y - bhh + 6) + ' ' + f1(x + bw / 2) + ' ' + f1(y - bhh + 14) + 'V' + f1(y) + 'Z"/>' +
            '<rect class="bc2-bcap" x="' + f1(x - 6) + '" y="' + f1(y - bhh - 10) + '" width="12" height="7" rx="1.5"/><rect class="bc2-blabel" x="' + f1(x - bw / 2 + 3) + '" y="' + f1(y - bhh * 0.62) + '" width="' + (bw - 6) + '" height="' + f1(bhh * 0.36) + '" rx="2"/>' +
            txt(x, y + 9 + g.fs.tick + 6, 'bc2-bname', svgChem(q.HA), 'middle') + txt(x, y + 9 + Math.round(2.6 * g.fs.tick) + 12, 'bc2-bpka', 'pKa ' + F(q.pK2, 2), 'middle') + '</g>');
        });
        bg.innerHTML = bh.join('');
      }
      function paintChoose(animate){
        var g = G, st = ST.choose, tg = st.tg, m = mixOf(tg), b = bestOf(tg);
        // the useful ranges as bands under the axis: lit where they hold the target, the best one green
        var bands = SHELF.map(function(q, i){
          // on the front edge of its shelf: the tiers alternate, so no two bands of one shelf overlap
          var x0 = xOfPH(g, Math.max(g.ax.lo, q.pKa - 1)), x1 = xOfPH(g, Math.min(g.ax.hi, q.pKa + 1)), y = q.by + 2, lit = Math.abs(q.pKa - tg) <= 1;
          return '<rect class="bc2-band' + (lit ? ' is-lit' : '') + (m && m.b.i === i ? ' is-best' : '') + '" x="' + f1(x0) + '" y="' + y + '" width="' + f1(x1 - x0) + '" height="6" rx="3"/>';
        });
        svg.querySelector('.bc2-bands').innerHTML = bands.join('');
        svg.querySelectorAll('.bc2-bottle').forEach(function(el, i){ el.classList.toggle('is-best', !!(m && m.b.i === i)); el.classList.toggle('is-lit', Math.abs(SHELF[i].pKa - tg) <= 1); });
        var x = xOfPH(g, tg);
        var ty = g.shelfY[0] - (g.wide ? 86 : 70), tl = 'target pH ' + F(tg, 2), tw = measure(tl, g.fs.lab, 800), tx = clamp(x, g.ax.x0 - 10 + tw / 2, g.ax.x1 + 10 - tw / 2);
        svg.querySelector('.bc2-tline').innerHTML = '<path class="bc2-tl" d="M' + f1(x) + ' ' + f1(ty + 6) + 'V' + (g.axisY - 2) + '"/>' + txt(tx, ty, 'bc2-tgt', tl, 'middle');
        // the cylinders ease to the new volumes; the numbers read the drawn liquid
        st.VA = m ? m.VA : 0; if(st.VAd == null || !animate || K.reduced()) st.VAd = st.VA;
        paintMix();
      }
      function paintMix(){
        var g = G, st = ST.choose, m = mixOf(st.tg), mx = g.mix, fs = g.fs, h = [];
        var cw = g.wide ? 46 : 38, y1 = mx.y + mx.h - (g.wide ? 112 : 50), top = mx.y + 3 * Math.round(fs.eq * 2.0) + (g.wide ? 60 : 16), ch = clamp(Math.min(y1 - top, g.wide ? 240 : 200), 70, 240), y0 = y1 - ch;
        var cx = [mx.x + mx.w * 0.18, mx.x + mx.w * 0.42], VAd = st.VAd || 0, VHd = m ? X.choose.V - VAd : 0, vols = [VAd, VHd];
        var q = m ? m.b.q : null, names = q ? [q.A, q.HA] : ['', ''];
        cx.forEach(function(x, i){
          var lv = y1 - (vols[i] / 100) * (ch - 8);
          h.push('<rect class="bc2-cyl" x="' + f1(x - cw / 2) + '" y="' + f1(y0) + '" width="' + cw + '" height="' + ch + '" rx="4"/>');
          if(m) h.push('<rect class="bc2-cliq is-' + (i ? 'acid' : 'base') + '" x="' + f1(x - cw / 2 + 3) + '" y="' + f1(lv) + '" width="' + (cw - 6) + '" height="' + f1(Math.max(0, y1 - 3 - lv)) + '" rx="2"/>');
          for(var v = 20; v < 100; v += 20){ var yy = y1 - v / 100 * (ch - 8); h.push('<path class="bc2-grad" d="M' + f1(x - cw / 2) + ' ' + f1(yy) + 'h' + (cw * 0.3) + '"/>'); }
          h.push('<rect class="bc2-cylbase" x="' + f1(x - cw / 2 - 6) + '" y="' + f1(y1) + '" width="' + (cw + 12) + '" height="6" rx="2"/>');
          if(m){ h.push(txt(x, y1 + 6 + fs.lab + 6, 'bc2-cylv is-' + (i ? 'acid' : 'base'), F(vols[i], 1) + ' mL', 'middle')); h.push(txt(x, y1 + 6 + Math.round(2.6 * fs.lab) + 12, 'bc2-cyln', svgChem(names[i]), 'middle')); }
        });
        // the beaker the two go into
        var bx0 = mx.x + mx.w * 0.6, bx1 = mx.x + mx.w * 0.94, by0 = y1 - ch * 0.62;
        h.push('<path class="bc2-glassbody" d="M' + f1(bx0) + ' ' + f1(by0) + 'V' + f1(y1 - 8) + 'Q' + f1(bx0) + ' ' + f1(y1) + ' ' + f1(bx0 + 8) + ' ' + f1(y1) + 'H' + f1(bx1 - 8) + 'Q' + f1(bx1) + ' ' + f1(y1) + ' ' + f1(bx1) + ' ' + f1(y1 - 8) + 'V' + f1(by0) + 'Z"/>');
        if(m) h.push('<rect class="bc2-liq" x="' + f1(bx0 + 2) + '" y="' + f1(by0 + (y1 - by0) * 0.25) + '" width="' + f1(bx1 - bx0 - 4) + '" height="' + f1((y1 - by0) * 0.75 - 2) + '" rx="6"/>');
        h.push('<path class="bc2-glassrim" d="M' + f1(bx0) + ' ' + f1(by0) + 'V' + f1(y1 - 8) + 'Q' + f1(bx0) + ' ' + f1(y1) + ' ' + f1(bx0 + 8) + ' ' + f1(y1) + 'H' + f1(bx1 - 8) + 'Q' + f1(bx1) + ' ' + f1(y1) + ' ' + f1(bx1) + ' ' + f1(y1 - 8) + 'V' + f1(by0) + '"/>');
        h.push(txt((bx0 + bx1) / 2, y1 + 6 + fs.lab + 6, 'bc2-cylv', m ? '100.0 mL' : '', 'middle'));
        // the working, on the sheet above the glassware
        var ly = mx.y + fs.eq + 10, lx = mx.x + 14, wL = [];
        if(m){
          var pk = F(q.pK2, 2), d = F(st.tg - q.pK2, 2), rs = M.fmt(m.rat, 3);
          wL.push(['bc2-eq', svgChem(q.HA) + ' / ' + svgChem(q.A) + ': pKa ' + pk]);
          wL.push(['bc2-eq', 'ratio = 10<tspan class="bc2-sup" dy="-0.45em">(' + F(st.tg, 2) + ' − ' + pk + ')</tspan><tspan dy="0.45em"> = ' + rs + '</tspan>']);
          wL.push(['bc2-eq', 'V(' + svgChem(q.A) + ') = 100.0 × ' + rs + ' / ' + M.fmt(1 + m.rat, 3) + ' = ' + F(VAd, 1) + ' mL']);
        } else { wL.push(['bc2-eq is-warn', 'No pair within 1 of pH ' + F(st.tg, 2)]); wL.push(['bc2-eq', 'nearest pKa ' + F(bestOf(st.tg).q.pK2, 2) + ', ' + F(bestOf(st.tg).d, 2) + ' away']); }
        // fit the lines to the sheet's width
        var fsz = fs.eq, maxW = mx.w - 28;
        wL.forEach(function(l){ var w = measure(l[1], fsz, 700); if(w > maxW) fsz = Math.max(11, fsz * maxW / w); });
        wL.forEach(function(l, i){ h.push('<text class="' + l[0] + '" x="' + f1(lx) + '" y="' + f1(ly + i * Math.round(fsz * 2.0)) + '" style="font-size:' + fsz.toFixed(1) + 'px">' + l[1] + '</text>'); });
        svg.querySelector('.bc2-mix').innerHTML = h.join('');
      }

      /* ---------------------------------------------------- the sheets: the working, from the drawn counts */
      function causeRatio(c){
        var p = P(), q = c.base / c.acid, m = BC.method({ Ka: p.Ka, nHA: c.acid / 1000, nA: c.base / 1000, V: X.ratio.V / 1000 });
        return { m: m, q: q };
      }
      function sheetRatio(c){
        var g = G, p = P(), s = g.sheet, r = causeRatio(c), pk = F(p.pK2, 2), lg = Math.log10(r.q), h = [];
        var lines = [['pH = pKa + log(' + svgChem(p.A) + ' / ' + svgChem(p.HA) + ')', ''], ['= ' + pk + ' + log(' + c.base + ' / ' + c.acid + ')', ''], ['= ' + pk + ' ' + (lg < 0 ? '− ' : '+ ') + F(Math.abs(lg), 2) + ' = ' + F(r.m.pH, 2), 'is-res']];
        if(!g.wide) return eqLines(s, lines);
        // wide: the working large, the counts, and the result as the sheet's big number
        var fs = clamp(Math.round(s.w / 22), 17, 26), out = [], y = s.y + 34;
        out.push(txt(s.x + 18, y, 'bc2-shead', 'Count, then take the log of the ratio'));
        y += 18;
        var kfs = fs - 2, kp = [[c.base, p.A, 'base'], [c.acid, p.HA, 'acid']];
        kp.forEach(function(k){ y += Math.round(kfs * 1.8); out.push('<text class="bc2-count is-' + k[2] + '" x="' + f1(s.x + 18) + '" y="' + f1(y) + '" style="font-size:' + kfs + 'px">' + k[0] + ' ' + svgChem(k[1]) + (k[2] === 'base' ? ' (base form)' : ' (acid form)') + '</text>'); });
        y += 14;
        var l2 = lines.map(function(l){ return l; }), f2 = fs, maxW = s.w - 36;
        l2.forEach(function(l){ var w = measure(l[0], f2, 700); if(w > maxW) f2 = Math.max(12, f2 * maxW / w); });
        l2.forEach(function(l){ y += Math.round(f2 * 1.8); out.push('<text class="bc2-eq ' + l[1] + '" x="' + f1(s.x + 18) + '" y="' + f1(y) + '" style="font-size:' + f2.toFixed(1) + 'px">' + l[0] + '</text>'); });
        var by = Math.min(s.y + s.h - 26, y + 30 + fs * 2.4);
        out.push('<text class="bc2-big" x="' + f1(s.x + 18) + '" y="' + f1(by) + '" style="font-size:' + Math.round(fs * 2.2) + 'px">pH ' + F(r.m.pH, 2) + '</text>');
        return out.join('');
      }
      function eqLines(s, lines, big){
        var g = G, fs = g.fs.eq, maxW = s.w - 24, h = [];
        lines.forEach(function(l){ var w = measure(l[0], fs, 700); if(w > maxW) fs = Math.max(11.5, fs * maxW / w); });
        var lh = Math.round(fs * (g.wide ? 1.8 : 2.0)), y = s.y + (g.wide ? 30 : 10) + fs;
        lines.forEach(function(l, i){ h.push('<text class="bc2-eq ' + (l[1] || '') + '" x="' + f1(s.x + 12) + '" y="' + f1(y + i * lh) + '" style="font-size:' + fs.toFixed(1) + 'px">' + l[0] + '</text>'); });
        return h.join('');
      }
      function molesNumbers(c){
        // the table from the drops landed: Before, Change, After in mmol
        var p = P(), n = S.amt, k = c.k, base = k >= 0, used = Math.min(Math.abs(k), n), left = Math.abs(k) - used;
        var after = base ? { HA: n - used, A: n + used, ion: left } : { HA: n + used, A: n - used, ion: left };
        var V = X.add.V + Math.abs(k) / X.add.M;
        var m = BC.method({ Ka: p.Ka, nHA: after.HA / 1000, nA: after.A / 1000, exOH: base ? left / 1000 : 0, exH: base ? 0 : left / 1000, V: V / 1000 });
        return { n: n, k: k, base: base, used: used, left: left, after: after, V: V, m: m };
      }
      function sheetMoles(c){
        var g = G, s = g.sheet, p = P(), N = molesNumbers(c), h = [], fs = g.wide ? clamp(Math.round(s.w / 34), 14, 20) : g.fs.lab, st = ' style="font-size:' + fs + 'px"';
        var ion = N.k < 0 ? 'H₃O⁺' : 'OH⁻', cols = N.k < 0 ? [p.A, ion, p.HA] : [p.HA, ion, p.A];
        var before = N.k < 0 ? [N.n, Math.abs(N.k), N.n] : [N.n, Math.abs(N.k), N.n];
        var ch = N.k < 0 ? [-N.used, -N.used, N.used] : [-N.used, -N.used, N.used];
        var af = N.k < 0 ? [N.after.A, N.left, N.after.HA] : [N.after.HA, N.left, N.after.A];
        // the reaction above the table
        var rx = N.k < 0 ? svgChem(p.A) + ' + H₃O⁺ → ' + svgChem(p.HA) + ' + H₂O' : svgChem(p.HA) + ' + OH⁻ → ' + svgChem(p.A) + ' + H₂O';
        var lw = g.wide ? fs * 6 : 70, x0 = s.x + (g.wide ? 18 : 12), colW = (s.w - 24 - lw) / 3, rowH = g.wide ? fs + 18 : Math.round(fs * 1.75), y = s.y + (g.wide ? 26 : 6) + fs;
        var rfs = fs + (g.wide ? 1 : 0); if(measure(rx, rfs, 700) > s.w - 24) rfs = Math.max(11, rfs * (s.w - 24) / measure(rx, rfs, 700));
        h.push('<text class="bc2-rx" x="' + f1(x0) + '" y="' + f1(y) + '" style="font-size:' + rfs.toFixed(1) + 'px">' + rx + '</text>');
        y += rowH + 4;
        h.push(txt(x0, y, 'bc2-th', 'mmol', null, st));
        cols.forEach(function(cn, i){ h.push(txt(x0 + lw + colW * (i + 0.5), y, 'bc2-th is-' + (cn === p.HA ? 'acid' : cn === p.A ? 'base' : N.k < 0 ? 'acid' : 'base'), svgChem(cn), 'middle', st)); });
        [['Before', before, ''], ['Change', ch, 'is-ch'], ['After', af, 'is-after']].forEach(function(rw, j){
          y += rowH + (j ? 0 : 6);
          h.push('<path class="bc2-tline2" d="M' + f1(x0) + ' ' + f1(y - fs - 3) + 'H' + f1(s.x + s.w - 12) + '"/>');
          h.push(txt(x0, y, 'bc2-tr ' + rw[2], rw[0], null, st));
          rw[1].forEach(function(v, i){ var t = rw[0] === 'Change' ? (v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v)) : String(v);
            var cls = 'bc2-td ' + rw[2] + (rw[0] === 'After' && v === 0 && i !== 1 ? ' is-zero' : '') + (rw[0] === 'After' && i === 1 && v > 0 ? ' is-left' : '');
            h.push(txt(x0 + lw + colW * (i + 0.5), y, cls, t, 'middle', st)); });
        });
        // then the pH line
        y += rowH + 6;
        var pk = F(p.pK2, 2), ln;
        if(N.m.how === 'hh'){ var lg = Math.log10(N.after.A / N.after.HA); ln = 'pH = ' + pk + ' + log(' + N.after.A + ' / ' + N.after.HA + ') = ' + F(N.m.pH, 2); }
        else if(N.m.how === 'hh-edge') ln = 'ratio ' + N.after.A + ' : ' + N.after.HA + ' is past 10 : 1: exact pH ' + F(N.m.pH, 2);
        else if(N.m.how === 'weak-base') ln = 'only ' + svgChem(p.A) + ' left, a weak base: pH ' + F(N.m.pH, 2);
        else if(N.m.how === 'weak-acid') ln = 'only ' + svgChem(p.HA) + ' left, a weak acid: pH ' + F(N.m.pH, 2);
        else if(N.m.how === 'excess-base') ln = '[OH⁻] = ' + N.left + ' mmol / ' + F(N.V, 1) + ' mL → pH ' + F(N.m.pH, 2);
        else ln = '[H₃O⁺] = ' + N.left + ' mmol / ' + F(N.V, 1) + ' mL → pH ' + F(N.m.pH, 2);
        var pfs = g.wide ? Math.round(fs * 1.15) : g.fs.eq; if(measure(ln, pfs, 800) > s.w - 24) pfs = Math.max(11, pfs * (s.w - 24) / measure(ln, pfs, 800));
        h.push('<text class="bc2-eq is-res' + (N.left ? ' is-warn' : '') + '" x="' + f1(x0) + '" y="' + f1(y + pfs - fs) + '" style="font-size:' + pfs.toFixed(1) + 'px">' + ln + '</text>');
        if(g.wide){ var by = Math.min(s.y + s.h - 26, y + pfs + 30 + fs * 2.6); h.push('<text class="bc2-big' + (N.left ? ' is-warn' : '') + '" x="' + f1(x0) + '" y="' + f1(by) + '" style="font-size:' + Math.round(fs * 2.6) + 'px">pH ' + F(N.m.pH, 2) + '</text>'); }
        return h.join('');
      }
      function halfNumbers(c){
        var p = P(), t = X.titr, per = t.Ca * t.Va / t.n, k = c.k, conv = Math.min(k, t.n), left = Math.max(0, k - t.n);
        var acid = p.isB ? conv : t.n - conv, basef = p.isB ? t.n - conv : conv, V = t.Va + k * stepML();
        var m = BC.method({ Ka: p.Ka, nHA: acid * per / 1000, nA: basef * per / 1000, exOH: p.isB ? 0 : left * per / 1000, exH: p.isB ? left * per / 1000 : 0, V: V / 1000 });
        return { k: k, conv: conv, left: left, acid: acid, base: basef, V: V, vml: k * stepML(), m: m, half: k === t.n / 2, eq: k >= t.n };
      }
      function curvePt(v){ var cv = G.curve, ml = v * stepML(), ph = halfPH(v); return [cv.x0 + ml / cv.vmax * (cv.x1 - cv.x0), cv.y1 - clamp(ph, 0, 14) / 14 * (cv.y1 - cv.y0)]; }
      var PHC = {}, CURVE = {};
      function halfPH(v){ var key = P().id + ':' + v; if(PHC[key] == null){ var p = P(), t = X.titr, per = t.Ca * t.Va / t.n, k = v, conv = Math.min(k, t.n), left = Math.max(0, k - t.n);
        PHC[key] = BC.method({ Ka: p.Ka, nHA: (p.isB ? conv : t.n - conv) * per / 1000, nA: (p.isB ? t.n - conv : conv) * per / 1000, exOH: p.isB ? 0 : left * per / 1000, exH: p.isB ? left * per / 1000 : 0, V: (t.Va + k * stepML()) / 1000 }).pH; } return PHC[key]; }
      function geoCurve(g){
        var s = g.sheet, top = g.wide ? 84 : 80;
        g.curve = { x0: s.x + (g.wide ? 66 : 56), x1: s.x + s.w - 18, y0: s.y + top, y1: s.y + s.h - (g.wide ? 52 : 46), vmax: X.titr.steps * stepML() };
      }
      function sheetHalf(c){
        var g = G, s = g.sheet, p = P(), N = halfNumbers(c), cv = g.curve, h = [], fs = g.fs.tick, t = X.titr;
        // graph paper
        h.push('<rect class="bc2-graph" x="' + f1(cv.x0) + '" y="' + f1(cv.y0) + '" width="' + f1(cv.x1 - cv.x0) + '" height="' + f1(cv.y1 - cv.y0) + '"/>');
        for(var ph = 0; ph <= 14; ph += 2){ var y = cv.y1 - ph / 14 * (cv.y1 - cv.y0); h.push('<path class="bc2-gl" d="M' + f1(cv.x0) + ' ' + f1(y) + 'H' + f1(cv.x1) + '"/>' + (ph ? txt(cv.x0 - 6, y + fs * 0.35, 'bc2-tickt', String(ph), 'end') : '')); }
        for(var ml = 0; ml <= cv.vmax + 0.01; ml += 10){ var x = cv.x0 + ml / cv.vmax * (cv.x1 - cv.x0); h.push('<path class="bc2-gl" d="M' + f1(x) + ' ' + f1(cv.y0) + 'V' + f1(cv.y1) + '"/>' + txt(x, cv.y1 + fs + 5, 'bc2-tickt', String(ml), 'middle')); }
        h.push(txt(cv.x1, cv.y1 + 2 * fs + 22, 'bc2-rlab', 'mL ' + titrantName() + ' added', 'end'), txt(cv.x0 - 30, cv.y0 + 4, 'bc2-rlab is-ph', 'pH', 'end'));
        // the whole curve, faint, then the part already run, bold, to the dot
        // the exact curve (ApChemMath.titration, as the Titration curve reader draws it); the dots' pH is the method's,
        // within 0.03 of it (the validator), well under a pixel
        var all = [], ran = [], sys = BC.sysOf(p, t.Va, t.Ca, t.Ct), cx = function(ml){ return cv.x0 + ml / cv.vmax * (cv.x1 - cv.x0); }, cy = function(q){ return cv.y1 - clamp(q, 0, 14) / 14 * (cv.y1 - cv.y0); };
        if(!CURVE[p.id]) CURVE[p.id] = M.titration.curve(sys, cv.vmax, cv.vmax / 300);
        CURVE[p.id].forEach(function(q){ var s2 = f1(cx(q[0])) + ',' + f1(cy(q[1])); all.push(s2); if(q[0] < N.vml - 1e-9) ran.push(s2); });
        var dq = curvePt(N.k); ran.push(f1(dq[0]) + ',' + f1(dq[1]));
        h.push('<polyline class="bc2-curve0" points="' + all.join(' ') + '"/>');
        if(ran.length > 1) h.push('<polyline class="bc2-curve" points="' + ran.join(' ') + '"/>');
        // the half-equivalence and equivalence marks, once reached
        if(N.k >= t.n / 2){ var hp = curvePt(t.n / 2); h.push('<path class="bc2-hmark" d="M' + f1(hp[0]) + ' ' + f1(cv.y1) + 'V' + f1(hp[1]) + 'H' + f1(cv.x0) + '"/>'); h.push(txt(cv.x0 + 6, hp[1] - 26, 'bc2-hlab', 'pH = pKa ' + F(p.pK2, 2))); }
        if(N.k >= t.n){ var ep = curvePt(t.n); h.push('<path class="bc2-emark" d="M' + f1(ep[0]) + ' ' + f1(cv.y1) + 'V' + f1(cv.y0) + '"/>' + txt(ep[0] + 5, cv.y0 + fs + 4, 'bc2-elab', 'equivalence')); }
        var dp = curvePt(N.k); h.push('<circle class="bc2-dot" cx="' + f1(dp[0]) + '" cy="' + f1(dp[1]) + '" r="5.5"/>');
        // the working above the graph
        var l1 = F(N.vml, 2) + ' mL: ' + svgChem(p.HA) + ' ' + N.acid + ', ' + svgChem(p.A) + ' ' + N.base + (N.left ? ', ' + (p.isB ? 'H₃O⁺' : 'OH⁻') + ' ' + N.left : ''), l2;
        if(N.m.how === 'hh') l2 = 'pH = ' + F(p.pK2, 2) + ' + log(' + N.base + ' / ' + N.acid + ') = ' + F(N.m.pH, 2) + (N.half ? ' = pKa' : '');
        else if(N.m.how === 'hh-edge') l2 = 'ratio past 1 : 10: exact pH ' + F(N.m.pH, 2);
        else if(N.m.how === 'weak-acid') l2 = 'only ' + svgChem(p.HA) + ': a weak acid, pH ' + F(N.m.pH, 2);
        else if(N.m.how === 'weak-base') l2 = 'only ' + svgChem(p.A) + ': a weak base, pH ' + F(N.m.pH, 2);
        else l2 = (p.isB ? 'H₃O⁺' : 'OH⁻') + ' left over sets the pH: ' + F(N.m.pH, 2);
        var efs = g.fs.lab + 1, maxW = s.w - 24;
        [l1, l2].forEach(function(l){ var w = measure(l, efs, 700); if(w > maxW) efs = Math.max(11, efs * maxW / w); });
        h.push('<text class="bc2-eq" x="' + f1(s.x + 12) + '" y="' + f1(s.y + efs + 8) + '" style="font-size:' + efs.toFixed(1) + 'px">' + l1 + '</text>');
        h.push('<text class="bc2-eq is-res" x="' + f1(s.x + 12) + '" y="' + f1(s.y + Math.round(3.0 * efs) + 14) + '" style="font-size:' + efs.toFixed(1) + 'px">' + l2 + '</text>');
        return h.join('');
      }

      /* ---------------------------------------------------- painting a frame: numbers from the drawn state */
      var shown = { key: '' };
      function paintAll(){
        if(!G) return;
        if(S.tab === 'choose'){ paintChoose(false); causeChoose(); return; }
        PT.forEach(function(q){ if(!q.busy) paintP(q); });
        var c = drawn();
        var sh = svg.querySelector('.bc2-sheet');
        if(sh){ var html = S.tab === 'ratio' ? sheetRatio(c) : S.tab === 'moles' ? sheetMoles(c) : sheetHalf(c); var key = S.tab + ':' + JSON.stringify(c); if(key !== shown.key){ sh.innerHTML = html; shown.key = key; setCause(c); } }
        // the liquid rises by the millilitres added
        if(S.tab === 'moles' && shown.lk !== c.k){ shown.lk = c.k; var lv = G.full - Math.abs(c.k) / X.add.M * G.mlPx, lq = svg.querySelector('.bc2-liq'), lt = svg.querySelector('.bc2-liqtop'); if(lq){ lq.setAttribute('y', f1(lv)); lq.setAttribute('height', f1(G.bk.y1 - 2 - lv)); lt.setAttribute('d', 'M' + f1(G.bk.x0 + 2) + ' ' + f1(lv) + 'H' + f1(G.bk.x1 - 2)); } }
        if(S.tab === 'half' && shown.lk !== c.k){ shown.lk = c.k; var fl = G.flask, V = X.titr.Va + c.k * stepML(), frac = V / 100, ly = fl.y1 - 2 - frac * fl.h * 0.62; var fq = svg.querySelector('.bc2-fliq'); if(fq){ fq.setAttribute('y', f1(ly)); fq.setAttribute('height', f1(fl.y1 - ly)); } }
      }
      function setCause(c){
        var p = P(), HA = plain(p.HA), A = plain(p.A), parts, lead = '';
        if(S.tab === 'ratio'){
          var r = causeRatio(c);
          parts = [{ t: c.base + ' ' + A + ' : ' + c.acid + ' ' + HA, role: 'pair', say: c.base + ' ' + A + ' to ' + c.acid + ' ' + HA }, { t: 'ratio ' + M.fmt(r.q, 3), role: 'base' }, { t: 'log ' + F(Math.log10(r.q), 2), role: 'ink' }, { t: 'pH ' + F(r.m.pH, 2), role: 'ph' }];
          if(c.base === c.acid) parts = [{ t: c.base + ' ' + A + ' = ' + c.acid + ' ' + HA, role: 'pair' }, { t: 'ratio 1', role: 'base' }, { t: 'log 1 = 0', role: 'ink' }, { t: 'pH = pKa ' + F(p.pK2, 2), role: 'ph' }];
          cause.set(parts, lead);
          if(S.took.ratio && c.base === c.acid && !EV.length) takeLater('Equal amounts: log 1 = 0, so pH = pKa.');
          say(cause.text());
          return;
        }
        if(S.tab === 'moles'){
          var N = molesNumbers(c), ionT = N.k < 0 ? 'H₃O⁺' : 'OH⁻', who = N.k < 0 ? 'HCl' : 'NaOH';
          if(N.k === 0) parts = [{ t: 'Start: ' + N.n + ' ' + HA + ' = ' + N.n + ' ' + A, role: 'pair' }, { t: 'pH = pKa ' + F(p.pK2, 2), role: 'ph' }];
          else if(N.left) parts = [{ t: Math.abs(N.k) + ' mmol ' + who, role: N.k < 0 ? 'acid' : 'base' }, { t: 'all ' + (N.k < 0 ? A : HA) + ' used', role: 'pair' }, { t: N.left + ' ' + ionT + ' left', role: N.k < 0 ? 'acid' : 'base' }, { t: 'pH ' + F(N.m.pH, 2), role: 'ph' }];
          else parts = [{ t: Math.abs(N.k) + ' mmol ' + who, role: N.k < 0 ? 'acid' : 'base' }, { t: N.used + ' ' + (N.k < 0 ? A + ' → ' + HA : HA + ' → ' + A), role: 'pair' }, { t: N.after.A + ' : ' + N.after.HA, role: 'base' }, { t: 'pH ' + F(N.m.pH, 2), role: 'ph' }];
          cause.set(parts, lead);
          if(N.left === 1 && !EV.length) takeLater('Past capacity nothing takes the ' + ionT + ': the leftover sets the pH, and it jumps.');
          say(cause.text());
          return;
        }
        var H = halfNumbers(c), tn = titrantName();
        if(H.k === 0) parts = [{ t: 'Start: ' + X.titr.n + ' ' + (p.isB ? A : HA), role: 'pair' }, { t: 'pH ' + F(H.m.pH, 2), role: 'ph' }];
        else if(H.half) parts = [{ t: F(H.vml, 2) + ' mL ' + tn, role: p.isB ? 'acid' : 'base' }, { t: 'half converted', role: 'pair' }, { t: HA + ' = ' + A, role: 'base' }, { t: 'pH = pKa ' + F(p.pK2, 2), role: 'ph' }];
        else if(H.eq) parts = [{ t: F(H.vml, 2) + ' mL ' + tn, role: p.isB ? 'acid' : 'base' }, { t: H.left ? H.left + ' ' + (p.isB ? 'H₃O⁺' : 'OH⁻') + ' left' : 'all converted', role: 'pair' }, { t: 'pH ' + F(H.m.pH, 2), role: 'ph' }];
        else parts = [{ t: F(H.vml, 2) + ' mL ' + tn, role: p.isB ? 'acid' : 'base' }, { t: H.base + ' ' + A + ' : ' + H.acid + ' ' + HA, role: 'pair' }, { t: 'pH ' + F(H.m.pH, 2), role: 'ph' }];
        cause.set(parts, lead);
        if(H.half && S.took.half && !EV.length) takeLater('Halfway to equivalence the two forms are equal, so pH = pKa: read pKa off the curve there.');
        say(cause.text());
      }
      function causeChoose(){
        var st = ST.choose, m = mixOf(st.tg), parts;
        if(m) parts = [{ t: 'target ' + F(st.tg, 2), role: 'ph' }, { t: 'nearest pKa ' + F(m.b.q.pK2, 2), role: 'pair' }, { t: 'ratio ' + M.fmt(m.rat, 3), role: 'base' }, { t: F(st.VAd, 1) + ' + ' + F(X.choose.V - st.VAd, 1) + ' mL', role: 'ink' }];
        else parts = [{ t: 'target ' + F(st.tg, 2), role: 'ph' }, { t: 'no pKa within 1', role: 'acid' }];
        var key = 'choose:' + st.tg + ':' + F(st.VAd || 0, 1);
        if(key === shown.key) return; shown.key = key;
        cause.set(parts, '');
        if(m && Math.abs(st.VAd - m.VA) < 0.05 && S.took.choose) takeLater('The nearest pKa needs the ratio closest to 1, so the buffer holds both ways.');
        say(cause.text());
      }
      var takeT = null;
      function takeLater(t){ clearTimeout(takeT); takeT = setTimeout(function(){ if(S.mode === 'explore' && !EV.length) cause.take(t); }, 1100); }

      /* ---------------------------------------------------- the animation loop */
      function frame(){
        raf = 0; if(!G || S.mode !== 'explore') return;
        var t = now(), busy = false;
        if(S.tab === 'ratio'){
          PT.forEach(function(q){ if(q.t0 == null) return; var u = clamp((t - q.t0) / q.dur, 0, 1); if(t < q.t0){ busy = true; return; } var e = ease(u); q.f = lerp(q.from, q.ft, e); if(u >= 1){ q.f = q.ft; q.t0 = null; } else busy = true; paintP(q); });
        } else if(S.tab === 'moles' || S.tab === 'half'){
          pump(t);
          EV.slice().forEach(function(e){ var u0 = clamp((t - e.t0) / e.dur, 0, 1), u = e.dir > 0 ? Math.max(e.from, u0) : e.from * (1 - u0); applyEvent(e, e.dir > 0 ? Math.max(e.u, u) : Math.min(e.u, u)); if(u0 >= 1) finishEvent(e); else busy = true; });
          var st = ST[S.tab]; if(st.k !== st.aim) busy = true;
        } else if(S.tab === 'choose'){
          var st2 = ST.choose; if(Math.abs(st2.VAd - st2.VA) > 0.04){ st2.VAd = lerp(st2.VAd, st2.VA, 0.22); busy = true; } else st2.VAd = st2.VA;
          paintMix(); causeChoose();
        }
        if(S.tab !== 'choose') paintAll();
        again.hidden = !isMoved();
        if(busy && run) raf = requestAnimationFrame(frame);
      }
      function kick(){ again.hidden = !isMoved(); if(!raf && run) raf = requestAnimationFrame(frame); }
      function isMoved(){ var st = ST[S.tab]; if(S.tab === 'ratio') return st.aim !== X.ratio.start; if(S.tab === 'choose') return st.tg !== X.choose.start; return st.aim !== 0 || st.k !== 0; }
      function crossFade(){ if(!K.reduced()) return; sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add('is-swap'); }

      /* ---------------------------------------------------- switching */
      function setTab(v){
        snapEvents(); clearTimeout(takeT);
        S.tab = v; head.purpose(PURPOSE[v]); if(v !== 'ratio') cue.hide(false);
        chips.hidden = v === 'choose'; amts.hidden = v !== 'moles';
        stage.setAttribute('data-tab', v);
        shown.key = ''; G = null; lastW = 0; layoutNow(true); crossFadeAlways();
        again.hidden = !isMoved();
      }
      function crossFadeAlways(){ sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add('is-swap'); }
      function pickBuffer(i){
        if(i === S.bi) return;
        snapEvents(); S.bi = i; PHC = {}; CURVE = {};
        chips.querySelectorAll('.bc2-chip').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === i)); });
        shown.key = ''; layoutNow(true); crossFadeAlways();
      }
      function pickAmount(n){
        if(n === S.amt) return;
        snapEvents(); S.amt = n; ST.moles = freshState('moles');
        amts.querySelectorAll('.bc2-chip').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-n') === n)); });
        shown.key = ''; layoutNow(true); crossFadeAlways(); again.hidden = !isMoved();
      }
      function startOver(){
        snapEvents(); ST[S.tab] = freshState(S.tab); clearTimeout(takeT);
        shown.key = ''; layoutNow(true); crossFadeAlways(); again.hidden = true;
      }

      /* ---------------------------------------------------- cue, tour, "?" */
      var cue = K.cue(layer, { key: 'apchem-bc-ratio', text: window.innerWidth <= 640 ? 'Drag the knob' : 'Drag to change the ratio', side: window.innerWidth <= 640 ? 'left' : 'right', at: function(){ if(!G || !G.ruler || S.tab !== 'ratio') return [0, 0]; var a = ST.ratio.aim, x = rxOf(Math.log10(a / (X.ratio.total - a))); return [G.phone ? x - 14 : x + 30, G.ruler.y + 16]; } });
      function hideCue(used){ cue.hide(used); }
      var tour = K.tour({ key: 'apchem-bc', label: 'Show me how', steps: [
        { id: 'knob', text: 'Drag the knob. On Ratio it turns particles from one form to the other; on Moles first it adds acid or base; on Halfway it adds titrant.', target: function(){ return knob ? knob.knob || knob.el : tgt && (tgt.knob || tgt.el); } },
        { id: 'parts', text: 'Count the two forms: the one with its H is the acid form, the other the base form. Every number on the sheet comes from these counts.', target: function(){ return svg.querySelector('.bc2-key') || svg.querySelector('.bc2-bottles'); } },
        { id: 'sheet', text: 'The sheet does the calculation with what is drawn: moles first, then pH = pKa + log(base / acid).', target: function(){ return svg.querySelector('.bc2-sheet') || svg.querySelector('.bc2-mix'); } }] });
      function startTour(){ hideCue(true); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); tour.start(true); }
      function tourDid(id){ try{ tour.did(id); }catch(e){} }
      var ref = document.createElement('div'); ref.className = 'bc2-ref';
      function refHtml(){
        var p = P(), sh = SHELF.map(function(q){ return '<li>' + q.name + ' (' + q.HA + ' / ' + q.A + '): ' + q.kText + ', pK<sub>a</sub> ' + F(q.pK2, 2) + '</li>'; }).join('');
        ref.innerHTML = '<p><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
          '<h3 class="ls-title-l">What the four screens show</h3><ul class="bc2-list"><li><b>Ratio</b>: 22 particles, 1.00 mmol each, in 100.0 mL. The knob slides along a ruler that is Henderson-Hasselbalch: the ratio base / acid on top, on a log scale, and the pH under it. Each step turns one particle.</li>' +
          '<li><b>Moles first</b>: ' + X.add.amounts.join(' or ') + ' mmol of each form in 100.0 mL. Each step of the knob adds 1.00 mL of 1.00 M HCl or NaOH (1.00 mmol). The table is Before, Change, After in mmol; the pH uses the After row. The capacity ticks are where one form runs out.</li>' +
          '<li><b>Halfway</b>: 25.0 mL of 0.100 M weak acid (2.50 mmol) titrated with 0.100 M NaOH (for ammonia: 0.100 M NH₃ with 0.100 M HCl). The lens draws 20 particles, 0.125 mmol each; each step adds 1.25 mL, one particle. At 12.50 mL half has reacted, the two forms are equal and pH = pK<sub>a</sub>. The equivalence point is at 25.00 mL.</li>' +
          '<li><b>Choose a buffer</b>: each bottle stands at its pK<sub>a</sub>; its band is pK<sub>a</sub> ± 1, the ratio from 1 : 10 to 10 : 1, where a buffer works. The best pair has the pK<sub>a</sub> nearest the target. Mixing its two 0.100 M solutions, the volumes are in the ratio: V(base form) = 100.0 mL × ratio / (1 + ratio).</li></ul>' +
          '<h3 class="ls-title-l">Henderson-Hasselbalch</h3><p class="bt-eq">pH = pK<sub>a</sub> + log([A⁻] / [HA])</p><p>Both forms are in the same volume, so the ratio of moles is the ratio of concentrations: count the particles. Use log (base 10), never ln, and base over acid. For ammonia use pK<sub>a</sub> of NH₄⁺ = 14.00 − pK<sub>b</sub> of NH₃. Every calculation here uses pK<sub>a</sub> as written (two decimals, because K has two significant figures), so pH has two decimal places.</p>' +
          '<h3 class="ls-title-l">Moles first</h3><p>Strong acid or base reacts completely with the buffer before anything else: OH⁻ takes the H from the acid form, H₃O⁺ gives its H to the base form. Do this in moles (the Change row), then use the After row in the ratio; the volume cancels. When the form it needs runs out (capacity), the rest is left over: its moles over the total volume give [OH⁻] or [H₃O⁺], and the pH jumps. Exactly at capacity only one form is left, so the pH is that of a weak acid or base alone.</p>' +
          '<h3 class="ls-title-l">Where the formula stops</h3><p>Henderson-Hasselbalch is used while both forms are there in a ratio from 1 : 10 to 10 : 1. Outside it (on Halfway, one particle past the start or before equivalence) the pH shown is the exact one (charge balance with water), as the Buffers tool\'s meter does. The validator checks that every pH shown is within 0.03 of the exact pH.</p>' +
          '<h3 class="ls-title-l">What is not drawn</h3><p>Water molecules, Na⁺ and Cl⁻ are not drawn (100 mL is about 5,500 mmol of water; the spectator ions do nothing here). The water a neutralization makes fades into the liquid.</p>' +
          '<h3 class="ls-title-l">The shelf</h3><ul class="bc2-list">' + sh + '</ul><p class="bt-small">K values at 25 °C as Unit 8 uses them, two significant figures (the Buffers drill\'s values where both list a pair); K<sub>w</sub> = 1.0 × 10⁻¹⁴.</p>' +
          '<h3 class="ls-title-l">Test yourself</h3>' + data.intro + T.wrapTables(data.howItWorks) +
          '<p class="bt-small">Notes: <a href="../notes/henderson-hasselbalch.html">Henderson-Hasselbalch</a> · <a href="../notes/buffer-properties.html">Buffer properties</a> · <a href="../notes/buffer-limits.html">Buffer capacity</a> · <a href="../notes/acid-base-titrations.html">Acid-base titrations</a>. Why a buffer works at all: the <a href="buffer-drills.html">Buffers</a> tool.</p>';
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); setTimeout(startTour, 60); });

      /* ================================================== TEST YOURSELF */
      var qz = document.createElement('div'); qz.className = 'bt-pane bt-pane-quiz bc2-quiz';
      app.appendChild(qz);
      quiz(qz, data, M);
      var drillStage = ctx.studio ? ctx.studio.root.querySelector('.ls-drill-stage') : null, drillDock = ctx.studio ? ctx.studio.root.querySelector('.ls-drill') : qz.querySelector('.cd-problem');
      if(ctx.studio){ var dab = ctx.studio.root.querySelector('.bt-about'); if(dab) dab.remove(); }
      function stopAll(){ snapEvents(); if(raf){ cancelAnimationFrame(raf); raf = 0; } clearTimeout(takeT); }
      function shownMode(mode){
        S.mode = mode; tour.stop();
        stage.setAttribute('data-view', mode);
        if(mode !== 'explore'){ hideCue(false); stopAll(); return; }
        setTimeout(function(){ layoutNow(true); if(!tour.active() && S.tab === 'ratio') cue.show(); if(cue.active()) cue.place(); kick(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, onShow: shownMode,
        parts: [{ value: 'quiz', label: 'Problems', placed: true, stage: drillStage, dock: drillDock }],
        about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = '<p><b>Explore:</b> four screens of buffer math drawn: the ratio as particles on a Henderson-Hasselbalch ruler, strong acid or base added with a Before, Change, After table and capacity, the half-equivalence point on a titration curve, and choosing a buffer by pK<sub>a</sub>.</p><p><b>Test yourself:</b></p>' + data.intro; return d; })()],
        start: function(){ try{ if(/[?&#]seed=\d+/.test(location.search + location.hash) || /^#quiz\b/.test(location.hash)) return { mode: 'quiz', part: 'quiz' }; }catch(e){} return null; } };
      refHtml();
      chips.hidden = false; amts.hidden = true; stage.setAttribute('data-tab', 'ratio');
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shownMode('explore'); }
      if(window.IntersectionObserver) new IntersectionObserver(function(es){ es.forEach(function(en){ run = en.isIntersecting; if(run && S.mode === 'explore') kick(); }); }).observe(sceneBox);
      document.addEventListener('visibilitychange', function(){ if(document.hidden){ run = false; } else { run = true; kick(); } });
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(G) layoutNow(true); });
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      else window.addEventListener('resize', function(){ layoutNow(); });
      // for the sweep (scripts/tools-v2/chem-buffer-calculations-sweep.mjs): the drawn state
      window.__bc2 = {
        G: function(){ return G; }, busy: function(){ var st = ST[S.tab]; return !!EV.length || PT.some(function(q){ return q.t0 != null; }) || ((S.tab === 'moles' || S.tab === 'half') && st.k !== st.aim) || (S.tab === 'choose' && Math.abs((st.VAd || 0) - (st.VA || 0)) > 0.04); },
        tab: function(v){ tabs.value(v); setTab(v); }, buffer: pickBuffer, amount: pickAmount, startOver: startOver,
        set: function(v){ if(S.tab === 'ratio'){ knob.value(v); setRatio(v); } else if(S.tab === 'choose'){ tgt.value(Math.round(v / X.choose.step)); setTarget(M.round(v, 2)); } else { knob.value(v); setAim(v); } },
        state: function(){ return { tab: S.tab, bi: S.bi, amt: S.amt, st: JSON.parse(JSON.stringify(ST[S.tab])) }; },
        drawn: drawn, pair: P, moles: function(){ return molesNumbers(drawn()); }, half: function(){ return halfNumbers(drawn()); }, ratio: function(){ var c = drawn(); return causeRatio(c); }, mix: function(){ return mixOf(ST.choose.tg); },
        parts: function(){ return PT.map(function(q){ return { x: q.x, y: q.y, f: q.f, ft: q.ft, busy: !!q.busy, r: R }; }); }, hist: function(){ return HIST.map(function(e){ return { u: +e.u.toFixed(3), dir: e.dir, sign: e.sign, p: e.partner ? e.partner.i : null, inEV: EV.indexOf(e) > -1 }; }); }, R: function(){ return R; }, curvePt: curvePt, X: X, F: F, fmt: M.fmt
      };
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }

  /* ================================================== the drill (Test yourself): five kinds, figures on the stage */
  function quiz(app, data, M){
    var BC = M.bufcalc, F = function(x, d){ return T.F(x, d == null ? 2 : d); };
    var TITLE = { hh: 'pH from the amounts', add: 'Strong acid or base added', capacity: 'Capacity: held or exceeded', half: 'The half-equivalence point', choose: 'Choose a buffer' };
    T.drill(app, data, {
      slug: SLUG,
      generate: function(r, ctx, type){ return BC.generate(r, ctx, type, data.contexts); },
      types: [{ value: 'hh', label: 'pH from the amounts' }, { value: 'add', label: 'Strong acid or base added' }, { value: 'capacity', label: 'Capacity: held or exceeded' }, { value: 'half', label: 'Half-equivalence on a titration curve' }, { value: 'choose', label: 'Choose a buffer by pKa' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLE[p.type] || 'Practice problem'; },
      extra: function(host, p, api){
        var f = p.values.fig; api.fig = null;
        if(!f){ host.innerHTML = ''; return; }
        if(f.kind === 'table'){
          host.innerHTML = '<figure class="cd-fig bc2-qfig"><table class="bc2-qt"><caption>Before, Change, After (mol)</caption><thead><tr><th scope="col"></th><th scope="col">' + f.HA + '</th><th scope="col">' + f.ion + ' (' + f.who + ')</th><th scope="col">' + f.A + '</th></tr></thead><tbody>' +
            '<tr><th scope="row">Before</th><td>' + M.fmt(f.before[0], 3) + '</td><td data-k="n">' + (p.variant === 'solution' || p.type === 'capacity' ? '?' : M.fmt(f.before[1], 2)) + '</td><td>' + M.fmt(f.before[2], 3) + '</td></tr>' +
            '<tr><th scope="row">Change</th><td data-k="c0">?</td><td data-k="c1">?</td><td data-k="c2">?</td></tr><tr class="is-after"><th scope="row">After</th><td data-k="a0">?</td><td data-k="a1">?</td><td data-k="a2">?</td></tr></tbody></table>' +
            '<figcaption class="bt-small">' + (p.type === 'capacity' ? 'The table fills in as you answer. If more ' + f.ion + ' is added than the buffer can take, the rest is left over.' : 'The table fills in as you answer: the strong ' + (f.base ? 'base' : 'acid') + ' reacts completely first.') + '</figcaption></figure>';
          api.fig = f;
        } else if(f.kind === 'curve'){
          host.innerHTML = '<figure class="cd-fig bc2-qfig"><div class="bc2-qcurve"></div><figcaption class="bt-small">' + (f.rows ? 'The dots are the meter readings listed in the problem.' : 'The titration curve (exact pH at each volume).') + '</figcaption></figure>';
          var box = host.querySelector('.bc2-qcurve'), st = { half: false };
          var draw = function(){ var w = Math.round(Math.max(300, Math.min(720, box.clientWidth || 520))), hh = Math.round(Math.max(230, Math.min(420, w * 0.58))); box.innerHTML = curveSvg(f, w, hh, st.half); var sv = box.querySelector('svg'); if(sv){ sv.setAttribute('width', w); sv.setAttribute('height', hh); sv.style.maxWidth = '100%'; sv.style.height = 'auto'; } };
          T.watchBox(box, draw); draw(); api.fig = { f: f, st: st, draw: draw };
        } else if(f.kind === 'ruler'){
          host.innerHTML = '<figure class="cd-fig bc2-qfig"><div class="bc2-qruler"></div><figcaption class="bt-small">The target pH on the pH scale. Each pair\'s useful range (pK<sub>a</sub> ± 1) shows after you pick.</figcaption></figure>';
          var rb = host.querySelector('.bc2-qruler'), rs = { show: false };
          var drawR = function(){ var w = Math.round(Math.max(300, Math.min(720, rb.clientWidth || 520))); rb.innerHTML = rulerSvg(f, w, rs.show); var sv = rb.querySelector('svg'); if(sv){ sv.style.maxWidth = '100%'; sv.style.height = 'auto'; } };
          T.watchBox(rb, drawR); drawR(); api.fig = { f: f, st: rs, draw: drawR };
        } else host.innerHTML = '';
      },
      onStep: function(s, right, api){
        var F2 = api.fig; if(!F2) return;
        var p = api.problem, v = p.values;
        if(F2.kind === 'table'){
          var q = function(k){ return api.area.querySelector('.bc2-qt [data-k="' + k + '"]') || document.querySelector('.ls-drill-stage .bc2-qt [data-k="' + k + '"]'); };
          var set = function(k, t){ var e = q(k); if(e){ e.textContent = t; e.classList.add('is-in'); } };
          var used = F2.base ? Math.min(v.n, v.B.nH) : Math.min(v.n, v.B.nA);
          if(s.key === 'nAdd') set('n', M.fmt(v.n, 3));
          if(s.key === 'nA' || s.key === 'cap'){ set('n', M.fmt(v.n, 3)); set('c0', '−' + M.fmt(used, 3)); set('c1', '−' + M.fmt(used, 3)); set('c2', '+' + M.fmt(used, 3)); }
          if(s.key === 'nA') set('a2', M.fmt(F2.after[2], 3));
          if(s.key === 'nHA') { set('a0', M.fmt(F2.after[0], 3)); set('a1', '0'); }
          if(s.key === 'left'){ set('a0', F2.after[0] ? M.fmt(F2.after[0], 3) : '0'); set('a1', F2.after[1] ? M.fmt(F2.after[1], 3) : '0'); set('a2', F2.after[2] ? M.fmt(F2.after[2], 3) : '0'); }
        } else if(F2.f && F2.f.kind === 'curve' && s.key === 'vhalf'){ F2.st.half = true; F2.draw(); }
        else if(F2.f && F2.f.kind === 'ruler' && s.key === 'pick'){ F2.st.show = true; F2.draw(); }
      },
      textOnStage: true, studioCaption: 'Answer one step at a time.'
    });
    // the titration curve, drawn from the exact pH (ApChemMath.titration), with the readings as dots
    function curveSvg(f, W, H, half){
      var L = 46, Rm = 14, Tp = 16, B = 40, pw = W - L - Rm, ph = H - Tp - B;
      var X = function(v){ return L + v / f.vmax * pw; }, Y = function(p){ return Tp + (1 - Math.max(0, Math.min(14, p)) / 14) * ph; };
      var g = ['<svg class="chem-svg bc2-qsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Titration curve: pH against mL of ' + f.tit + ' added, 0 to ' + f.vmax + ' mL.' + (f.rows ? ' Readings: ' + f.rows.map(function(x){ return T.F(x[0], 2) + ' mL pH ' + T.F(x[1], 2); }).join('; ') + '.' : '')) + '">'];
      for(var p = 0; p <= 14; p += 2) g.push('<line class="grid" x1="' + L + '" x2="' + (W - Rm) + '" y1="' + f1(Y(p)) + '" y2="' + f1(Y(p)) + '"/><text class="tick" x="' + (L - 6) + '" y="' + f1(Y(p) + 4) + '" text-anchor="end">' + p + '</text>');
      var stp = f.vmax <= 40 ? 5 : 10;
      for(var v = 0; v <= f.vmax + 1e-9; v += stp) g.push('<line class="grid" x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="' + Tp + '" y2="' + (H - B) + '"/><text class="tick" x="' + f1(X(v)) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + v + '</text>');
      g.push('<line class="axis" x1="' + L + '" x2="' + L + '" y1="' + Tp + '" y2="' + (H - B) + '"/><line class="axis" x1="' + L + '" x2="' + (W - Rm) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/>');
      g.push('<text class="lbl" x="' + (L + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">mL of ' + f.tit + ' added</text><text class="lbl" x="12" y="' + (Tp + ph / 2) + '" text-anchor="middle" transform="rotate(-90 12 ' + f1(Tp + ph / 2) + ')">pH</text>');
      var pts = M.titration.curve(f.sys, f.vmax).map(function(q){ return f1(X(q[0])) + ',' + f1(Y(q[1])); });
      g.push('<polyline class="bc2-qcv" points="' + pts.join(' ') + '"/>');
      if(f.rows) f.rows.forEach(function(rw){ g.push('<circle class="bc2-qpt" cx="' + f1(X(rw[0])) + '" cy="' + f1(Y(rw[1])) + '" r="4"/>'); });
      if(half){ var hp = M.titration.pH(f.sys, f.half); g.push('<path class="bc2-qhalf" d="M' + f1(X(f.half)) + ' ' + (H - B) + 'V' + f1(Y(hp)) + 'H' + L + '"/><text class="bc2-qhl" x="' + f1(X(f.half) + 6) + '" y="' + f1(Y(hp) + 16) + '">half-equivalence</text>'); }
      g.push('</svg>');
      return g.join('');
    }
    // the pH scale with the target and, after the pick, each pair's pKa and useful range
    function rulerSvg(f, W, show){
      var L = 22, Rm = 22, lo = 2, hi = 12, rows = show ? f.cands.length : 0, H = 80 + rows * 22;
      var X = function(p){ return L + (p - lo) / (hi - lo) * (W - L - Rm); }, ay = 56 + rows * 22;
      var cs = f.cands.slice().sort(function(a, b){ return a.pKa - b.pKa; });
      var g = ['<svg class="chem-svg bc2-qsvg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc('pH scale from 2 to 12 with the target pH ' + T.F(f.target, 2) + (show ? '. Useful ranges: ' + cs.map(function(c){ return plain(c.HA) + ' pKa ' + T.F(c.pKa, 2); }).join(', ') + '.' : '.')) + '">'];
      if(show) cs.forEach(function(c, i){ var y = 40 + i * 22, x0 = X(Math.max(lo, c.pKa - 1)), x1 = X(Math.min(hi, c.pKa + 1)), lit = Math.abs(c.pKa - f.target) <= 1;
        g.push('<rect class="bc2-qband' + (lit ? ' is-lit' : '') + '" x="' + f1(x0) + '" y="' + (y - 6) + '" width="' + f1(x1 - x0) + '" height="8" rx="4"/><circle class="bc2-qpk" cx="' + f1(X(c.pKa)) + '" cy="' + (y - 2) + '" r="3.5"/>' + (x1 + 84 <= W - Rm ? '<text class="tick" x="' + f1(x1 + 6) + '" y="' + (y + 2) + '">' : '<text class="tick" x="' + f1(x0 - 6) + '" y="' + (y + 2) + '" text-anchor="end">') + esc(plain(c.HA)) + ' ' + T.F(c.pKa, 2) + '</text>'); });
      g.push('<line class="axis" x1="' + L + '" x2="' + (W - Rm) + '" y1="' + ay + '" y2="' + ay + '"/>');
      for(var p = lo; p <= hi; p++) g.push('<line class="axis" x1="' + f1(X(p)) + '" x2="' + f1(X(p)) + '" y1="' + (ay - 4) + '" y2="' + (ay + 4) + '"/><text class="tick" x="' + f1(X(p)) + '" y="' + (ay + 18) + '" text-anchor="middle">' + p + '</text>');
      var tx = X(f.target), right = tx > W - 140;
      g.push('<path class="bc2-qtg" d="M' + f1(tx) + ' 4V' + (ay + 2) + '"/><text class="lbl" x="' + f1(right ? tx - 7 : tx + 7) + '" y="15"' + (right ? ' text-anchor="end"' : '') + '>target pH ' + T.F(f.target, 2) + '</text>');
      g.push('</svg>');
      return g.join('');
    }
  }

  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApChemBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; document.head.appendChild(sc);
  }
})();
