/* Purification Lab (biochemistry/tools/purification-lab.html): docs/tools-v2-purification-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each step picks a property your enzyme has and the others lack, and trades yield for purity.

   Tab 1, Run a step: a bench with a column (or a beaker for the salt cut) on the left, and on the right the trace of what
   came off slice by slice. The student picks the step, runs it, drags a bracket over the slices to pool them, and keeps it.
   The purification table under the picture fills in a row at a time. Tab 2, Gel and table: the SDS-PAGE of every sample so
   far beside the finished table.

   S is what is set; A is what is drawn now (A.run walks the column, A.fill fills the tubes), so the picture, the labels and
   the cause line never disagree. Model: BchMath.purificationLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.purificationLab;
  if(!T || !X) return;
  var esc = T.esc, SLUG = 'purification-lab', N = X.N;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea: green is your enzyme everywhere, slate is every other protein, amber is what you pooled. */
  var C = {
    light: { w0: '#F4F7F7', w1: '#E0E8E8', t0: '#D9B98A', t1: '#B98F5A', lab: '#0B1B33', halo: 'rgba(255,255,255,.94)', panel: '#FFFFFF', pS: '#5B6B78', pT: '#0B1B33', grid: '#E3E9EC', ax: '#5B6B78',
      you: '#17794E', youF: '#DFF1E6', rest: '#64748B', restF: '#E4E9EE', pool: '#B06A09', poolF: 'rgba(240,176,60,.26)', glass: '#F7FBFC', glass2: '#DCE9EE', liq: '#CFE6F0', bead: '#C9B78F', bead2: '#9C8757',
      gel0: '#F2F8FA', gel1: '#D9E8EE', band: '#1F3242', mut: '#55636D' },
    dark: { w0: '#23323A', w1: '#1A262D', t0: '#7D6240', t1: '#5F4828', lab: '#F6F3EA', halo: 'rgba(16,26,33,.92)', panel: '#16232C', pS: '#8FA3B1', pT: '#F4F7F8', grid: '#27363F', ax: '#9FB0BB',
      you: '#67D39B', youF: '#17352A', rest: '#9FB0BB', restF: '#243239', pool: '#F0B43C', poolF: 'rgba(240,176,60,.22)', glass: '#223139', glass2: '#1A272E', liq: '#2B4654', bead: '#6E6244', bead2: '#4A4130',
      gel0: '#24343D', gel1: '#1B2930', band: '#DCE6EC', mut: '#B4C1CA' }
  }, P;
  var HUE = ['#4C7FB5', '#9A5BA8', '#B8743A', '#4E8E90', '#8A6FB0', '#A05A5A'];

  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var tab = 'run', S = { mode: 'explore', q: null, mixId: X.MIXES[0].id, st: X.start(X.MIXES[0].id), step: null, lo: 6, hi: 11, ran: false },
      G = null, dpr = 1, font = 'sans-serif';

    /* ---- the stage */
    var stage = el('div', 'pl-stage'), WHY = { run: 'Each step keeps a property your enzyme has and the others lack', gel: 'One faint band among many becomes the only band' };
    var head = K.head({ purpose: WHY.run, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'run', items: [{ value: 'run', label: 'Run a step', short: 'Run a step' }, { value: 'gel', label: 'Gel and table', short: 'Gel' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'pl-row'), chips = el('div', 'pl-chips'); chips.setAttribute('role', 'group'); row.appendChild(chips);
    var bK = el('button', 'pl-b pl-keep', K.icon('check') + '<span>Keep this step</span>'); bK.type = 'button'; bK.addEventListener('click', function(){ keep(); }); row.appendChild(bK);
    var bR = el('button', 'pl-b', K.icon('again') + '<span>Start over</span>'); bR.type = 'button'; bR.setAttribute('aria-label', 'Start over'); bR.addEventListener('click', function(){ reset(true); }); row.appendChild(bR);
    var scene = el('div', 'pl-scene', '<svg class="pl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), hit = el('div', 'pl-hit'); layer.el.appendChild(hit);
    var below = el('div', 'pl-below'), tbl = el('div', 'pl-tbl');
    var cause = K.cause({ label: 'What this step did' }), why = el('div', 'pl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, why, tbl, below, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- the step being set up */
    function newStep(v){
      var o = {}, src = X.stepOf(v); Object.keys(src).forEach(function(k){ o[k] = src[k]; });
      if(v === 'iex'){ o.resin = (S.step && S.step.resin) || 'anion'; o.pH = (S.step && S.step.pH != null) ? S.step.pH : 7; }
      return o;
    }
    function setStep(v){ S.step = newStep(v); S.ran = false; recut(true); T.event('biochemistry-tool-set', { tool: SLUG, what: v }); }
    function recut(fresh){
      S.sl = S.step ? X.slices(S.st, S.step) : null;
      if(S.sl && fresh){ var p = S.sl.peak[S.st.mix.target]; if(p == null) p = 10; S.lo = clamp(Math.round(p) - 2, 0, N - 1); S.hi = clamp(Math.round(p) + 2, S.lo, N - 1); }
      S.lo = clamp(S.lo, 0, N - 1); S.hi = clamp(S.hi, S.lo, N - 1);
      A.run = 0; A.fill = 0; kLo.value(S.lo); kHi.value(S.hi); syncKnobs(); words(); drawChips(); run();
    }
    function canKeep(){ return !!(S.sl && S.st.rows.length < 4 && poolMg() > 0.001); }
    function poolMg(){ return S.sl ? X.totalMg(X.pool(S.sl, S.lo, S.hi)) : 0; }
    function keep(){
      if(!canKeep()) return;
      S.st = X.after(S.st, S.step, S.lo, S.hi); S.step = null; S.sl = null; S.ran = false;
      drawChips(); syncKnobs(); words(); layout(true); run(); cue2.hide(true); tour.did('keep');
      T.event('biochemistry-tool-mode', { tool: SLUG, mode: 'kept' });
    }
    function reset(user){ S.st = X.start(S.mixId); S.step = null; S.sl = null; S.ran = false; drawChips(); syncKnobs(); words(); layout(true); run(); if(user) say('Back to the crude extract.'); }

    function chipBtn(html, on, fn, cls){ var e = el('button', 'pl-chip' + (cls ? ' ' + cls : ''), html); e.type = 'button'; if(on != null) e.setAttribute('aria-pressed', String(on)); e.addEventListener('click', fn); chips.appendChild(e); return e; }
    function drawChips(){
      chips.innerHTML = ''; var quiz = !!S.q;
      bK.hidden = tab !== 'run' || quiz; bR.hidden = quiz; bK.disabled = !canKeep();
      if(tab === 'gel' || quiz){
        chips.setAttribute('aria-label', 'Extract');
        X.MIXES.forEach(function(m){ var e = chipBtn('<b class="pl-l">' + m.name + '</b><b class="pl-s">' + m.short + '</b><small>' + X.nameOf(m.target) + '</small>', S.mixId === m.id, function(){ if(S.mixId === m.id) return; S.mixId = m.id; reset(); }); e.dataset.m = m.id; });
        if(quiz) chips.innerHTML = '';
        return;
      }
      if(S.st.rows.length >= 4){ chips.setAttribute('aria-label', 'Four steps done'); chipBtn('<b>Four steps done. Start over to try another route.</b>', null, function(){ reset(true); }, 'pl-note'); return; }
      chips.setAttribute('aria-label', 'Next step');
      X.STEPS.forEach(function(st){ var on = !!S.step && S.step.value === st.value, e = chipBtn('<b>' + st.label + '</b><small><span class="pl-l">' + st.uses + '</span><span class="pl-s">' + st.brief + '</span></small>', on, function(){ if(on) return; setStep(st.value); tour.did('step'); cue.hide(true); }); e.dataset.v = st.value; });
      if(S.step && S.step.value === 'iex'){
        var sub = el('div', 'pl-sub'); chips.appendChild(sub);
        [['cation', 'Negative beads', 'hold positive proteins', 'hold + proteins'], ['anion', 'Positive beads', 'hold negative proteins', 'hold \u2212 proteins']].forEach(function(q){
          var e = el('button', 'pl-chip pl-r', '<b>' + q[1] + '</b><small><span class="pl-l">' + q[2] + '</span><span class="pl-s">' + q[3] + '</span></small>'); e.type = 'button'; e.setAttribute('aria-pressed', String(S.step.resin === q[0]));
          e.addEventListener('click', function(){ if(S.step.resin === q[0]) return; S.step.resin = q[0]; recut(true); }); sub.appendChild(e);
        });
      }
    }

    /* the pH of an ion exchanger, and the two ends of the pool, all live on the picture */
    var kPh = K.drag(layer, { key: 'bch-pl-ph', label: 'Buffer pH', min: 4, max: 10, step: 0.5, value: 7, track: [0, 0, 1, 0], chip: false, quiet: true, valuetext: function(v){ return 'Buffer pH ' + M.fixed(v, 1); }, onInput: function(v){ if(!S.step || S.step.value !== 'iex') return; S.step.pH = Math.round(v * 2) / 2; recut(true); } });
    var kLo = K.handle(layer, { key: 'bch-pl-lo', label: 'First slice pooled', min: 0, max: N - 1, step: 1, value: 6, chip: true, at: function(v){ return railAt(v); }, pick: function(x, y, v){ return railPick(x); }, valuetext: function(v){ return 'Pool starts at ' + lab(v); }, onInput: function(v){ S.lo = clamp(Math.round(v), 0, S.hi); if(S.lo !== v) kLo.value(S.lo); afterDrag(); } });
    var kHi = K.handle(layer, { key: 'bch-pl-hi', label: 'Last slice pooled', min: 0, max: N - 1, step: 1, value: 11, chip: false, at: function(v){ return railAt(v); }, pick: function(x, y, v){ return railPick(x); }, valuetext: function(v){ return 'Pool ends at ' + lab(v); }, onInput: function(v){ S.hi = clamp(Math.round(v), S.lo, N - 1); if(S.hi !== v) kHi.value(S.hi); afterDrag(); } });
    function afterDrag(){ bK.disabled = !canKeep(); words(); first(); if(S.q) S.q.touched && S.q.touched(); tour.did('pool'); paint(); }
    function lab(i){ return S.sl ? S.sl.label(i) : 'slice ' + (i + 1); }
    function shortLab(i){ return S.step && S.step.value === 'as' ? (i * X.AS_STEP) + '%' : String(i + 1); }
    function railAt(v){ if(!G || !G.plot || G.sw == null) return [0, 0]; return [xOf(v), G.kY]; }
    function railPick(x){ if(!G || !G.plot || G.sw == null) return null; var t = (x - G.x0) / (G.x1 - G.x0) * (N - 1); return clamp(Math.round(t), 0, N - 1); }
    function knobsOn(){ return tab === 'run' && !!S.sl && (!S.q || (S.q.p.type === 'pool' && !S.q.done)); }
    function syncKnobs(){
      var on = knobsOn(), iex = on && S.step && S.step.value === 'iex' && !S.q;
      kLo.hide(!on); kHi.hide(!on); kPh.hide(!iex); hit.hidden = !on;
      if(iex) kPh.value(S.step.pH); kLo.value(S.lo); kHi.value(S.hi); place();
    }
    function first(){ cue.hide(true); cue2.hide(true); }
    var hp = null;
    hit.addEventListener('pointerdown', function(e){ if(e.pointerType === 'mouse' && e.button) return; hp = e.pointerId; try{ hit.setPointerCapture(hp); }catch(x){} grab(e); if(e.pointerType === 'mouse') e.preventDefault(); });
    hit.addEventListener('pointermove', function(e){ if(e.pointerId === hp) grab(e, true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ hit.addEventListener(n, function(){ hp = null; pulled = null; }); });
    var pulled = null;
    function grab(e, moving){ // a press on the trace moves the nearer end of the bracket there
      if(!G || !G.plot) return; var k = layer.scale ? layer.scale() || 1 : 1, r = hit.getBoundingClientRect(), v = railPick(G.x0 - 6 + (e.clientX - r.left) / k);
      if(v == null) return; if(!moving || !pulled) pulled = Math.abs(v - S.lo) <= Math.abs(v - S.hi) ? 'lo' : 'hi';
      if(pulled === 'lo'){ S.lo = Math.min(v, S.hi); kLo.value(S.lo); } else { S.hi = Math.max(v, S.lo); kHi.value(S.hi); }
      afterDrag();
    }

    /* ================================================================ layout */
    function flat(){ return window.innerWidth < 1000 && window.innerHeight <= 540 && window.innerWidth > window.innerHeight; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      /* A phone on its side. The picture took vh - 16, so on a 390 px screen it was 374 px tall and the pooling
         bracket and the cause line both started below the fold (review, must fix). It now leaves room for the
         purpose line and the cause line, and the chips stand beside it (the landscape rule in the CSS). */
      if(flat()){ scene.style.height = clamp(vh - 190, 160, 240) + 'px'; return; }
      var ph = vw < 600; scene.style.height = (S.q ? (ph ? (S.q.p.type === 'pool' ? 440 : 360) : 560) : ph ? 470 : 600) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H && G.tab === tab) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var fl = flat(), nar = W < 620 || fl, stk = W < 880 && !fl, fig = !!S.q && S.q.p.type !== 'pool',
        g = { W: W, H: H, nar: nar, stk: stk, tab: tab, fig: fig, plot: tab === 'run' && !fig }, pad = nar ? 5 : 12;
      g.pad = pad;
      if(tab === 'gel' || fig){ g.lx = pad; g.ly = pad; g.lw = W - 2 * pad; g.lh = H - 2 * pad; G = g; place(); paint(); return; }
      if(stk){ g.gh = Math.round(clamp(H * (nar ? 0.58 : 0.52), nar ? 240 : 250, 380)); g.gy = H - g.gh - pad; g.gx = pad; g.gw = W - 2 * pad; g.fw = W; g.fh = g.gy - (nar ? 4 : 8); }
      else { g.gw = Math.round(fl ? W * 0.52 : clamp(W * 0.56, 420, 760)); g.gx = W - g.gw - pad; g.gy = pad; g.gh = H - 2 * pad; g.fw = g.gx - 6; g.fh = H; }
      g.x0 = g.gx + (nar ? 34 : 50); g.x1 = g.gx + g.gw - (nar ? 12 : 20); g.y0 = g.gy + (nar ? 40 : 54);
      g.kY = g.gy + g.gh - (nar ? 34 : 42); g.y1 = g.kY - (nar ? 32 : 38);
      // the bench on the left: the column stands on it, the tubes sit under the tip
      g.bench = nar ? 22 : clamp(g.fh * 0.09, 30, 46); g.by = g.fh - g.bench;
      // 36, not 26: "pH 4" is drawn to the left of the track and ran off the picture on a phone (review fix)
      g.phY = nar ? 15 : 19; g.lx0 = nar ? 36 : 44; g.lx1 = g.fw - (nar ? 26 : 44);
      G = g; place(); paint();
    }
    function xOf(i){ return mix(G.x0 + G.sw / 2, G.x1 - G.sw / 2, (N - 1) ? i / (N - 1) : 0); }
    function place(){
      if(!G) return;
      G.sw = G.plot ? (G.x1 - G.x0) / N : 0;
      if(G.plot && S.step && S.step.value === 'iex') kPh.place([G.lx0, G.phY, G.lx1, G.phY]);
      [kLo, kHi].forEach(function(h){ if(h.place) h.place(); });
      var k = layer.scale ? layer.scale() || 1 : 1;
      if(G.plot){ hit.style.left = (G.x0 - 6) * k + 'px'; hit.style.width = (G.x1 - G.x0 + 12) * k + 'px'; hit.style.top = (G.y0 - 10) * k + 'px'; hit.style.height = (G.kY - G.y0 + 20) * k + 'px'; }
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ what moves */
    var A = { run: 0, fill: 0, t: 0 }, raf = 0, last = 0, seen = true;
    function run(){ if(K.reduced()){ A.run = 1; A.fill = 1; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; A.t += dt;
      if(S.sl && A.run < 1) A.run = Math.min(1, A.run + dt / 2.2);
      if(A.run >= 1 && A.fill < 1) A.fill = Math.min(1, A.fill + dt / 0.5);
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = o.hw || 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, s, w){ c.font = (w || 900) + ' ' + s + 'px ' + font; return c.measureText(t).width; }
    function pill(c, x, y, w, h, fill, edge){ rr(c, x - w / 2, y - h / 2, w, h, h / 2.6); c.fillStyle = fill; c.fill(); c.lineWidth = 1.6; c.strokeStyle = edge; c.stroke(); }
    function colOf(id, i){ return id === S.st.mix.target ? P.you : HUE[i % HUE.length]; }

    function wall(c){
      var W = G.W, by = tab === 'gel' || G.fig ? G.H : G.by, g = c.createLinearGradient(0, 0, 0, Math.max(1, by)); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1);
      c.fillStyle = g; c.fillRect(0, 0, W, G.H);
      c.strokeStyle = P.pS; c.globalAlpha = 0.09; c.lineWidth = 1; var t = G.nar ? 34 : 56, x, y;
      for(x = t / 2; x < W; x += t){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, by); c.stroke(); }
      for(y = by - t; y > 0; y -= t){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.globalAlpha = 1;
      if(tab === 'gel' || G.fig) return;
      var e = G.nar ? 4 : 8; g = c.createLinearGradient(0, by, 0, by + 60); g.addColorStop(0, P.t0); g.addColorStop(1, P.t1);
      c.fillStyle = g; c.fillRect(0, by - e, G.fw, G.fh - by + e); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, by - e, G.fw, 2);
    }

    /* the apparatus: a glass column over a row of tubes, or a beaker and a spun tube for the salt cut */
    function apparatus(c){
      var nar = G.nar, fw = G.fw, by = G.by, top = nar ? 40 : 48, botTubes = nar ? 30 : 42, cxm = fw * 0.54;
      var hx = nar ? 20 : 34, colW = clamp(fw * (nar ? 0.22 : 0.32), nar ? 44 : 70, 140), colTop = top + (nar ? 10 : 16), colBot = by - botTubes;
      if(!S.step){ // nothing chosen yet: the crude extract in a beaker, every protein in it drawn
        var n0 = S.st.rows.length;
        flask(c, fw * 0.5, by, clamp(fw * 0.42, nar ? 96 : 140, 230), n0 ? 'After ' + n0 + ' step' + (n0 > 1 ? 's' : '') : 'Crude extract');
        txt(c, fw / 2, by + G.bench / 2, n0 ? 'What is left in the tube' : 'Thousands of molecules, one of them yours', { s: nar ? 11.5 : 14, w: 900, halo: false, fg: P.pT });
        return;
      }
      if(S.step.value === 'as'){ saltCut(c, cxm, colTop, by - (nar ? 4 : 6), by); return; }
      bottle(c, nar ? 22 : 36, colTop + (nar ? 24 : 40), cxm - colW / 2, nar ? 30 : 48);
      if(S.step.value === 'iex'){ c.strokeStyle = P.pS; c.globalAlpha = 0.4; c.lineWidth = nar ? 3 : 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(G.lx0, G.phY); c.lineTo(G.lx1, G.phY); c.stroke(); c.globalAlpha = 1;
        txt(c, G.lx0 - (nar ? 4 : 6), G.phY, 'pH 4', { al: 'right', s: nar ? 10.5 : 12.5, w: 800, halo: false, fg: P.mut });
        txt(c, G.lx1 + (nar ? 4 : 6), G.phY, '10', { al: 'left', s: nar ? 10.5 : 12.5, w: 800, halo: false, fg: P.mut });
        }
      column(c, cxm, colW, colTop, colBot, by);
    }
    function hash(i){ var v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); }
    function bottle(c, x, y, toX, w){ // the buffer that feeds the column, and the line it runs down
      var nar = G.nar, h = w * 1.25;
      rr(c, x, y, w, h, w * 0.14); c.fillStyle = P.glass; c.fill();
      c.save(); rr(c, x, y, w, h, w * 0.14); c.clip(); c.fillStyle = P.liq; c.fillRect(x, y + h * 0.26, w, h); c.restore();
      rr(c, x, y, w, h, w * 0.14); c.lineWidth = nar ? 1.8 : 2.4; c.strokeStyle = P.pS; c.stroke();
      rr(c, x + w * 0.3, y - (nar ? 6 : 9), w * 0.4, nar ? 7 : 10, 2); c.fillStyle = P.pS; c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1;
      c.strokeStyle = P.pS; c.lineWidth = nar ? 2 : 3; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x + w / 2, y - (nar ? 5 : 8)); c.bezierCurveTo(x + w / 2, y - (nar ? 26 : 40), toX - (nar ? 6 : 10), y - (nar ? 30 : 46), toX, y - (nar ? 16 : 24)); c.stroke();
      txt(c, x + w / 2, y + h + (nar ? 9 : 12), 'Buffer', { s: nar ? 10.5 : 12.5, w: 900, halo: false, fg: P.mut });
    }
    function flask(c, x, by, w, name){ // a conical flask of crude extract, with the proteins in it drawn
      var nar = G.nar, h = Math.min(w * 1.1, G.by - (nar ? 34 : 48) - 8), y = by - h, wob = K.reduced() ? 0 : 1,
        path = function(){ c.beginPath(); c.moveTo(x - w * 0.15, y); c.lineTo(x - w * 0.15, y + h * 0.28); c.lineTo(x - w / 2, by); c.lineTo(x + w / 2, by); c.lineTo(x + w * 0.15, y + h * 0.28); c.lineTo(x + w * 0.15, y); c.closePath(); };
      path(); c.fillStyle = P.glass; c.fill();
      c.save(); path(); c.clip(); c.fillStyle = P.liq; c.fillRect(x - w, y + h * 0.3, 2 * w, h);
      var ids = X.listOf(S.st.mix), tot = X.totalMg(S.st.mg), i = 0;
      ids.forEach(function(id, k){
        var n = Math.max(1, Math.round(26 * S.st.mg[id] / tot)), j;
        for(j = 0; j < n; j++, i++){
          var u1 = hash(i * 3 + 1), u2 = hash(i * 3 + 2), ry = y + h * (0.38 + 0.56 * u2) + Math.cos(A.t * 0.42 + i * 1.7) * 2 * wob,
            half = w * (0.15 + 0.35 * (ry - y) / h) * 0.86, rx = x + (u1 - 0.5) * 2 * half + Math.sin(A.t * 0.5 + i) * 2 * wob,
            rr2 = (id === S.st.mix.target ? 1.4 : 1) * (nar ? 3.2 : 4.4);
          c.beginPath(); c.arc(rx, ry, rr2, 0, 7); c.fillStyle = colOf(id, k); c.globalAlpha = id === S.st.mix.target ? 1 : 0.6; c.fill(); c.globalAlpha = 1;
        }
      });
      c.restore();
      path(); c.lineWidth = nar ? 2 : 3; c.strokeStyle = P.pS; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - w * 0.09, y + h * 0.36, Math.max(1.5, w * 0.022), h * 0.46);
      if(name) txt(c, x, y - (nar ? 10 : 13), name, { s: nar ? 12 : 14.5, w: 900, fg: P.pT });
      txt(c, x, by - (nar ? 9 : 12), X.pc(X.purity(S.st)) + ' is your enzyme', { s: nar ? 11 : 13, w: 900, fg: P.you, hw: 5 });
    }
    function column(c, x, w, y0, y1, by){
      var nar = G.nar, h = y1 - y0, bedTop = y0 + h * 0.3, bedBot = y1 - h * 0.08, g;
      // the stand
      c.fillStyle = P.pS; c.globalAlpha = 0.55; c.fillRect(x + w / 2 + (nar ? 10 : 18), y0 - 4, nar ? 5 : 7, by - y0 + 4); c.fillRect(x + w / 2 - 4, y0 + h * 0.22, nar ? 24 : 36, nar ? 4 : 6); c.globalAlpha = 1;
      // glass
      g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, P.glass2); g.addColorStop(0.35, P.glass); g.addColorStop(1, P.glass2);
      rr(c, x - w / 2, y0, w, h, w * 0.18); c.fillStyle = g; c.fill();
      // buffer above the bed
      c.save(); rr(c, x - w / 2, y0, w, h, w * 0.18); c.clip();
      c.fillStyle = P.liq; c.fillRect(x - w / 2, y0 + h * 0.08, w, bedTop - y0 - h * 0.08);
      // the bed of beads
      g = c.createLinearGradient(0, bedTop, 0, bedBot); g.addColorStop(0, P.bead); g.addColorStop(1, P.bead2);
      c.fillStyle = g; c.fillRect(x - w / 2, bedTop, w, bedBot - bedTop);
      var i, j, bx, byy, rr1 = Math.max(1.6, w * 0.055);
      c.globalAlpha = 0.5; c.fillStyle = P.glass;
      for(j = 0; j * rr1 * 2.6 < bedBot - bedTop; j++) for(i = 0; i * rr1 * 2.6 < w; i++){ bx = x - w / 2 + rr1 + i * rr1 * 2.6 + (j % 2 ? rr1 : 0); byy = bedTop + rr1 + j * rr1 * 2.6; if(bx < x + w / 2 - rr1 * 0.4){ c.beginPath(); c.arc(bx, byy, rr1 * 0.75, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
      // the bands: every protein is a colored band walking down the bed as the run goes on
      var ids = X.listOf(S.st.mix), tgt = S.st.mix.target;
      ids.forEach(function(id, k){
        if(!S.sl || !S.sl.amt[id]) return;
        var pk = S.sl.peak[id] == null ? 0 : S.sl.peak[id], u = (A.run * (N + 6) - pk) / 6,
          yb = bedTop + clamp(u, 0, 1.08) * (bedBot - bedTop + h * 0.1), al = S.st.mg[id] / X.totalMg(S.st.mg);
        c.globalAlpha = clamp(0.35 + al * 2.2, 0.3, 0.92) * (u > 1.05 || u < -0.25 ? 0 : 1);
        c.fillStyle = colOf(id, k); c.fillRect(x - w / 2, yb - (nar ? 4 : 6), w, nar ? 7 : 10);
        c.globalAlpha = 1;
      });
      c.restore();
      rr(c, x - w / 2, y0, w, h, w * 0.18); c.lineWidth = nar ? 2 : 3; c.strokeStyle = P.pS; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x - w / 2 + w * 0.14, y0 + h * 0.1, Math.max(1.5, w * 0.08), h * 0.78);
      // the tip and a drip
      c.strokeStyle = P.pS; c.lineWidth = nar ? 2 : 3; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y1 + (nar ? 7 : 10)); c.stroke();
      if(A.run > 0.02 && A.run < 1 && !K.reduced()){ var d = ((A.t * 1.8) % 1); c.beginPath(); c.arc(x, y1 + (nar ? 9 : 13) + d * (by - y1 - 16), nar ? 2.4 : 3.2, 0, 7); c.fillStyle = P.liq; c.fill(); }
      tubes(c, by, nar);
      var nm = S.step.value === 'sec' ? 'Size-exclusion column' : S.step.value === 'aff' ? 'Nickel column' : (S.step.resin === 'cation' ? 'Negative beads' : 'Positive beads') + ', pH ' + M.fixed(S.step.pH, 1),
        ns = nar ? 11.5 : 14, nw = wid(c, nm, ns) + 18, nx = clamp(x, G.pad + nw / 2, G.fw - G.pad - nw / 2);
      pill(c, nx, y0 - (nar ? 11 : 14), nw, ns * 1.65, P.panel, P.pS);
      txt(c, nx, y0 - (nar ? 10.5 : 13.5), nm, { s: ns, w: 900, halo: false, fg: P.pT });
      if(S.step.value === 'iex') txt(c, x, y0 + h * 0.17, 'then more salt →', { s: nar ? 10.5 : 12.5, w: 800, fg: P.mut });
    }
    function tubes(c, by, nar){ // the collected slices, under the tip; the pooled ones are amber
      var n = 12, w = (G.fw - (nar ? 14 : 26)) / n, x0 = nar ? 7 : 13, h = nar ? 24 : 34, i;
      for(i = 0; i < n; i++){
        var lo = Math.floor(i * N / n), hi2 = Math.floor((i + 1) * N / n) - 1, inPool = S.sl && hi2 >= S.lo && lo <= S.hi,
          got = S.sl ? (A.run * N >= lo + 1 ? 1 : 0) * A.fill : 0, x = x0 + i * w;
        rr(c, x + 1.5, by - h, w - 3, h, 3); c.fillStyle = P.glass; c.fill(); c.lineWidth = 1.3; c.strokeStyle = P.pS; c.stroke();
        if(got > 0.02){ var fh = (h - 5) * 0.7 * got; c.save(); rr(c, x + 1.5, by - h, w - 3, h, 3); c.clip(); c.fillStyle = inPool ? P.poolF : P.liq; c.fillRect(x + 1.5, by - 2 - fh, w - 3, fh); c.restore(); }
        if(inPool && got > 0.02){ rr(c, x + 1.5, by - h, w - 3, h, 3); c.lineWidth = 2.2; c.strokeStyle = P.pool; c.stroke(); }
      }
      if(S.sl) txt(c, G.fw / 2, by + G.bench / 2, A.run < 1 ? 'Running…' : 'Collected in slices', { s: nar ? 11.5 : 13.5, w: 900, halo: false, fg: P.pT });
    }
    function saltCut(c, x, y0, y1, by){ // a beaker going cloudy beside the spun tube with the pellet in it
      var nar = G.nar, w = clamp(G.fw * 0.26, 56, 130), bx = G.fw * 0.3, tx = G.fw * 0.74, i;
      var h = Math.min(by - y0 - (nar ? 16 : 22), (y1 - y0) * 1.05), top = by - h, lip = w * 0.06;
      function beaker(){ c.beginPath(); c.moveTo(bx - w / 2 - lip, top); c.lineTo(bx - w / 2, top + h * 0.07); c.lineTo(bx - w * 0.47, by - w * 0.08);
        c.quadraticCurveTo(bx - w * 0.47, by, bx - w * 0.39, by); c.lineTo(bx + w * 0.39, by); c.quadraticCurveTo(bx + w * 0.47, by, bx + w * 0.47, by - w * 0.08);
        c.lineTo(bx + w / 2, top + h * 0.07); c.lineTo(bx + w / 2 + lip, top); c.closePath(); }
      beaker(); c.fillStyle = P.glass; c.fill();
      c.save(); beaker(); c.clip(); c.fillStyle = P.liq; c.fillRect(bx - w, top + h * 0.16, 2 * w, h);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(bx - w, top + h * 0.16, 2 * w, 1.6);
      var cl = clamp(A.run * 1.3, 0, 1); c.fillStyle = P.restF; c.globalAlpha = 0.8 * cl;
      for(i = 0; i < 46; i++){ var u1 = hash(i * 5 + 3), u2 = hash(i * 5 + 4),
        rx = bx + (u1 - 0.5) * w * 0.82 + (K.reduced() ? 0 : Math.sin(A.t * 0.6 + i) * 2),
        ry = top + h * (0.22 + 0.72 * u2) + (K.reduced() ? 0 : Math.cos(A.t * 0.5 + i * 1.3) * 2);
        c.beginPath(); c.arc(rx, ry, 1.4 + 2.2 * hash(i), 0, 7); c.fill(); }
      c.globalAlpha = 1;
      c.strokeStyle = P.pS; c.globalAlpha = 0.3; c.lineWidth = 1; // graduations
      for(i = 1; i <= 3; i++){ var gy2 = by - h * 0.18 * i - h * 0.1; c.beginPath(); c.moveTo(bx + w * 0.16, gy2); c.lineTo(bx + w * 0.42, gy2); c.stroke(); }
      c.globalAlpha = 1; c.restore();
      beaker(); c.lineWidth = nar ? 2 : 2.6; c.strokeStyle = P.pS; c.stroke();
      txt(c, bx, top - (nar ? 10 : 13), 'Ammonium sulfate in', { s: nar ? 11.5 : 14, w: 900, fg: P.pT });
      // the spun tube
      var th = h * 0.92, tt = by - th, tw = w * 0.52, cone = tw * 0.95;
      function tube(){ c.beginPath(); c.moveTo(tx - tw / 2, tt); c.lineTo(tx - tw / 2, by - cone); c.lineTo(tx, by); c.lineTo(tx + tw / 2, by - cone); c.lineTo(tx + tw / 2, tt); c.closePath(); }
      tube(); c.fillStyle = P.glass; c.fill();
      c.save(); tube(); c.clip(); c.fillStyle = P.liq; c.fillRect(tx - tw, tt + th * 0.1, 2 * tw, th);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(tx - tw, tt + th * 0.1, 2 * tw, 1.6);
      var pm = S.sl ? X.totalMg(X.pool(S.sl, S.lo, S.hi)) : 0, all = S.sl ? X.totalMg(X.pool(S.sl, 0, N - 1)) : 1,
        ph = clamp(pm / Math.max(1, all), 0, 1) * th * 0.34 * A.fill;
      c.fillStyle = P.poolF; c.fillRect(tx - tw, by - cone - ph, 2 * tw, cone + ph); c.restore();
      tube(); c.lineWidth = nar ? 2 : 2.6; c.strokeStyle = P.pS; c.stroke();
      rr(c, tx - tw / 2 - 2, tt - (nar ? 5 : 7), tw + 4, nar ? 6 : 8, 2); c.fillStyle = P.pS; c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
      txt(c, tx, tt - (nar ? 13 : 17), 'The pellet you keep', { s: nar ? 11.5 : 14, w: 900, fg: P.pool });
      txt(c, G.fw / 2, by + G.bench / 2, 'More salt takes more proteins out of solution', { s: nar ? 11 : 13.5, w: 900, halo: false, fg: P.pT });
    }

    /* the trace: how many mg of each protein came off in each slice */
    function trace(c){
      var nar = G.nar, g;
      c.save(); c.shadowColor = 'rgba(8,24,40,.26)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, G.gx, G.gy, G.gw, G.gh, nar ? 13 : 18); c.fillStyle = P.panel; c.fill(); c.restore();
      rr(c, G.gx, G.gy, G.gw, G.gh, nar ? 13 : 18); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      var ttl = S.sl ? 'What came off' : S.st.rows.length ? 'Where you are now' : 'Nothing run yet';
      txt(c, G.gx + (nar ? 10 : 15), G.gy + (nar ? 13 : 19), ttl, { al: 'left', s: nar ? 12.5 : 16, w: 900, halo: false, fg: P.pT });
      if(!S.sl){ crudeBar(c); return; }
      var ids = X.listOf(S.st.mix), top = 0, i, k;
      S.sl.tot.forEach(function(v){ top = Math.max(top, v); }); top = Math.max(top, 0.0001);
      var yOf = function(v){ return mix(G.y1, G.y0, clamp(v / top, 0, 1)); }, shown = Math.max(0, Math.min(N, A.run * (N + 1)));
      // the pooled band behind everything
      if(G.sw){ var pl = xOf(S.lo) - G.sw / 2, pr = xOf(S.hi) + G.sw / 2; c.fillStyle = P.poolF; c.fillRect(pl, G.y0 - 4, pr - pl, G.y1 - G.y0 + 4);
        c.strokeStyle = P.pool; c.lineWidth = 2; c.beginPath(); c.moveTo(pl, G.y0 - 4); c.lineTo(pl, G.y1); c.moveTo(pr, G.y0 - 4); c.lineTo(pr, G.y1); c.stroke(); }
      // the axis
      c.strokeStyle = P.ax; c.lineWidth = 1.8; c.beginPath(); c.moveTo(G.x0, G.y0 - 6); c.lineTo(G.x0, G.y1); c.lineTo(G.x1, G.y1); c.stroke();
      for(i = 0; i < N; i += 4){ txt(c, xOf(i), G.y1 + (nar ? 11 : 14), S.step.value === 'as' ? String(i * X.AS_STEP) : String(i + 1), { s: nar ? 10.5 : 12.5, w: 700, halo: false, fg: P.mut }); }
      txt(c, G.gx + (nar ? 10 : 15), G.y0 - (nar ? 13 : 16), 'mg in each ' + (S.step.value === 'as' ? '4% of saturation' : 'fraction'), { al: 'left', s: nar ? 10.5 : 12.5, w: 800, halo: false, fg: P.mut });
      txt(c, G.x0 - (nar ? 5 : 8), G.y0, X.sig(top), { al: 'right', s: nar ? 10 : 12, w: 700, halo: false, fg: P.mut });
      txt(c, G.x0 - (nar ? 5 : 8), G.y1, '0', { al: 'right', s: nar ? 10 : 12, w: 700, halo: false, fg: P.mut });
      // everything that is not your enzyme, as one gray heap, then each other protein as a thin line
      function area(vals, fill, edge, w2){
        c.beginPath(); c.moveTo(xOf(0), G.y1);
        for(i = 0; i < N; i++){ var f = clamp(shown - i, 0, 1); if(f <= 0) break; c.lineTo(xOf(i), mix(G.y1, yOf(vals[i]), f)); }
        var lastI = Math.min(N - 1, Math.max(0, Math.ceil(shown) - 1));
        c.lineTo(xOf(lastI), G.y1); c.closePath(); if(fill){ c.fillStyle = fill; c.fill(); }
        if(edge){ c.beginPath(); for(i = 0; i < N; i++){ var f2 = clamp(shown - i, 0, 1); if(f2 <= 0) break; var yy = mix(G.y1, yOf(vals[i]), f2); if(i) c.lineTo(xOf(i), yy); else c.moveTo(xOf(i), yy); } c.lineWidth = w2 || 2.4; c.strokeStyle = edge; c.lineJoin = 'round'; c.stroke(); }
      }
      c.save(); c.beginPath(); c.rect(G.x0, G.y0 - 8, G.x1 - G.x0, G.y1 - G.y0 + 8); c.clip();
      area(S.sl.tot, P.restF, P.rest, nar ? 2 : 2.6);
      ids.forEach(function(id, k2){ if(id === S.st.mix.target) return; var a = S.sl.amt[id]; c.globalAlpha = 0.6; area(a, null, colOf(id, k2), nar ? 1.4 : 1.8); c.globalAlpha = 1; });
      area(S.sl.tgt, P.youF, P.you, nar ? 2.6 : 3.4);
      c.restore();
      // name the two peaks that matter: yours, and the nearest other one
      var pk = S.sl.peak[S.st.mix.target]; if(pk != null && A.run > 0.6){
        var px = xOf(clamp(Math.round(pk), 0, N - 1)), py = yOf(S.sl.tgt[clamp(Math.round(pk), 0, N - 1)]), t1 = X.nameOf(S.st.mix.target), w1 = wid(c, t1, nar ? 11.5 : 14);
        txt(c, clamp(px, G.x0 + w1 / 2 + 2, G.x1 - w1 / 2 - 2), Math.max(G.y0 + 8, py - (nar ? 11 : 14)), t1, { s: nar ? 11.5 : 14, w: 900, fg: P.you, hw: 5 });
      }
      // the rail the two ends of the pool sit on
      c.strokeStyle = P.pool; c.globalAlpha = 0.35; c.lineWidth = nar ? 3 : 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(G.x0 + G.sw / 2, G.kY); c.lineTo(G.x1 - G.sw / 2, G.kY); c.stroke(); c.globalAlpha = 1;
      var pm = X.pool(S.sl, S.lo, S.hi), tot = X.totalMg(pm), you = pm[S.st.mix.target], kept = S.st.mg[S.st.mix.target] > 0 ? you / S.st.mg[S.st.mix.target] : 0;
      if(A.fill > 0.4){
        var rng = S.step.value === 'as' ? (S.lo * X.AS_STEP) + '\u2013' + ((S.hi + 1) * X.AS_STEP) + '%' : (S.lo + 1) + '\u2013' + (S.hi + 1),
          t2 = (nar ? '' : (S.step.value === 'as' ? 'Kept ' : 'Pooled ') + rng + ': ') + X.pc(kept) + ' of the enzyme, ' + X.pc(tot > 0 ? you / tot : 0) + ' pure',
          s2 = nar ? 11.5 : 14, w2 = wid(c, t2, s2) + 20, cx2 = G.gx + G.gw - w2 / 2 - (nar ? 10 : 15);
        pill(c, cx2, G.gy + (nar ? 13 : 19), w2, s2 * 1.7, P.poolF, P.pool);
        txt(c, cx2, G.gy + (nar ? 13.5 : 19.5), t2, { s: s2, w: 900, halo: false, fg: P.pool });
      }
    }

    function crudeBar(c){ // every protein in the sample now, as a share of the protein there is
      var nar = G.nar, ids = X.listOf(S.st.mix), tot = X.totalMg(S.st.mg), tb = X.table(S.st).slice(-1)[0],
        bx = G.x0 - (nar ? 24 : 34), bw = G.x1 - bx, by2 = G.gy + (nar ? 52 : 66), bh = nar ? 30 : 42, at = bx, k;
      txt(c, G.gx + (nar ? 10 : 15), G.gy + (nar ? 34 : 44), 'What is in it now, by weight', { al: 'left', s: nar ? 11 : 13, w: 800, halo: false, fg: P.mut });
      ids.forEach(function(id, i){
        var wv = bw * S.st.mg[id] / tot, me = id === S.st.mix.target;
        c.fillStyle = me ? P.you : colOf(id, i); c.globalAlpha = me ? 1 : 0.55; c.fillRect(at, by2, wv, bh); c.globalAlpha = 1;
        c.strokeStyle = P.panel; c.lineWidth = 1.5; c.strokeRect(at, by2, wv, bh);
        at += wv;
      });
      // name them under the bar, in the order they sit in it
      at = bx; var rowY = by2 + bh + (nar ? 13 : 17), col2 = 0;
      ids.forEach(function(id, i){
        var wv = bw * S.st.mg[id] / tot, me = id === S.st.mix.target, t = X.nameOf(id) + ' ' + X.pc(S.st.mg[id] / tot);
        if(!me && S.st.mg[id] / tot >= 0.005){ var lx = at + wv / 2, tw = wid(c, t, nar ? 10 : 12, 700);
          if(wv > tw + 6) txt(c, lx, by2 + bh / 2, t, { s: nar ? 10 : 12, w: 700, fg: P.pT, hw: 4 });
          else { txt(c, bx + (col2 % 2) * bw / 2, rowY + Math.floor(col2 / 2) * (nar ? 15 : 18), t, { al: 'left', s: nar ? 10 : 12, w: 700, halo: false, fg: P.mut }); col2++; }
        }
        at += wv;
      });
      var yt = X.nameOf(S.st.mix.target) + ' ' + X.pc(S.st.mg[S.st.mix.target] / tot), yw = wid(c, yt, nar ? 11 : 13.5) + 18,
        yx = clamp(bx + bw * (S.st.mg[S.st.mix.target] / tot) / 2, G.gx + yw / 2 + 6, G.gx + G.gw - yw / 2 - 6);
      pill(c, yx, by2 - (nar ? 14 : 18), yw, (nar ? 11 : 13.5) * 1.6, P.youF, P.you);
      txt(c, yx, by2 - (nar ? 13.5 : 17.5), yt, { s: nar ? 11 : 13.5, w: 900, halo: false, fg: P.you });
      c.strokeStyle = P.you; c.lineWidth = 2; c.beginPath(); c.moveTo(yx, by2 - (nar ? 6 : 8)); c.lineTo(bx + bw * (S.st.mg[S.st.mix.target] / tot) / 2, by2); c.stroke();
      var line = M.fixed(tb.mg, tb.mg >= 100 ? 0 : 1) + ' mg of protein, ' + M.fixed(tb.units, 0) + ' units, ' + X.sig(tb.sa) + ' units/mg',
        fy = clamp(rowY + Math.ceil(col2 / 2) * (nar ? 15 : 18) + (nar ? 16 : 24), G.gy + G.gh * 0.5, G.y1 - (nar ? 30 : 40));
      txt(c, (G.x0 + G.x1) / 2, fy, line, { s: nar ? 11.5 : 14, w: 900, halo: false, fg: P.pT });
      txt(c, (G.x0 + G.x1) / 2, fy + (nar ? 19 : 24), S.st.rows.length ? 'Pick a step that uses a property you have not used yet' : 'Pick a step that uses something only your enzyme has', { s: nar ? 11 : 13, w: 800, halo: false, fg: P.mut });
    }

    /* ---- the gel tab: one lane for every sample so far */
    var LADDER = [97, 66, 45, 30, 20.1, 14.4];
    function gelTab(c){
      var nar = G.nar, x = G.lx, y = G.ly, w = G.lw, h = G.lh, pad = nar ? 10 : 18;
      var st = X.start(S.st.mix.id), samples = [st.mg], names = ['Crude'];
      S.st.rows.forEach(function(r){ st = X.after(st, stepFrom(r.cfg), r.lo, r.hi); samples.push(st.mg); names.push(r.label); });
      var n = samples.length + 1, head = nar ? 50 : 66, foot = nar ? 28 : 36,
        slabY = y + head - (nar ? 10 : 14), slabH = h - head - foot + (nar ? 16 : 24),
        top = slabY + (nar ? 24 : 34), bot = slabY + slabH - (nar ? 14 : 20),
        keyW = nar ? 0 : clamp(w * 0.3, 150, 260), lanes = w - 2 * pad - keyW,
        lw = clamp(lanes / Math.max(n, nar ? 4 : 5), 34, nar ? 62 : 112), x0 = x + pad + (nar ? Math.max(0, (lanes - n * lw) / 2) : 10);
      c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rr(c, x, slabY, w, slabH, nar ? 8 : 12); c.fillStyle = P.gel1; c.fill(); c.restore();
      var g = c.createLinearGradient(0, slabY, 0, slabY + slabH); g.addColorStop(0, P.gel0); g.addColorStop(1, P.gel1);
      rr(c, x, slabY, w, slabH, nar ? 8 : 12); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = P.pS; c.stroke();
      var mmOf = function(kDa){ return mix(top, bot, (Math.log10(150) - Math.log10(kDa)) / (Math.log10(150) - Math.log10(10))); };
      function band(lx, ly, bw, alpha, col){ c.globalAlpha = clamp(alpha, 0.08, 1); c.fillStyle = col; rr(c, lx, ly - (nar ? 2.4 : 3.2), bw, nar ? 4.8 : 6.4, 2); c.fill(); c.globalAlpha = 1; }
      for(var j2 = 0; j2 < n; j2++){ rr(c, x0 + j2 * lw + lw * 0.12, slabY + (nar ? 7 : 10), lw * 0.76, nar ? 4 : 6, 2); c.fillStyle = P.pS; c.globalAlpha = 0.4; c.fill(); c.globalAlpha = 1; }
      LADDER.forEach(function(k){ band(x0 + lw * 0.12, mmOf(k), lw * 0.76, 0.8, P.band); txt(c, x0 + lw * 0.1 - 4, mmOf(k), String(k), { al: 'right', s: nar ? 9 : 11, w: 800, fg: P.mut, hw: 3 }); });
      txt(c, x0 + lw * 0.5, y + (nar ? 34 : 44), 'kDa', { s: nar ? 9.5 : 11.5, w: 900, halo: false, fg: P.mut });
      var ids = X.listOf(S.st.mix), last = X.totalMg(samples[samples.length - 1]);
      samples.forEach(function(mg, j){
        var sx = x0 + (j + 1) * lw + lw * 0.12, tot = X.totalMg(mg);
        ids.forEach(function(id){ var share = tot > 0 ? mg[id] / tot : 0; if(share < 0.004) return;
          band(sx, mmOf(X.PROT[id].kDa), lw * 0.76, id === S.st.mix.target ? Math.max(0.45, 0.3 + share * 1.1) : 0.12 + share * 1.3, id === S.st.mix.target ? P.you : P.band); });
        var nm = names[j], ts = nar ? 9 : 11.5, tw = wid(c, nm, ts, 800);
        c.save(); c.translate(sx + lw * 0.38, y + (nar ? 34 : 44));
        if(tw > lw * 0.98){ c.rotate(-0.62); txt(c, 0, 0, nm, { al: 'left', s: ts, w: 800, halo: false, fg: j ? P.pT : P.mut }); }
        else txt(c, 0, 0, nm, { s: ts, w: 800, halo: false, fg: j ? P.pT : P.mut });
        c.restore();
      });
      if(keyW){ // every band named, at the mass it runs to, in the color it has in the trace
        var kx = x + w - keyW + (nar ? 0 : 6), used = [];
        ids.forEach(function(id, k){
          var p = X.PROT[id], yy = mmOf(p.kDa), i; for(i = 0; i < used.length; i++) if(Math.abs(used[i] - yy) < 15) yy = used[i] + 15;
          used.push(yy);
          c.strokeStyle = id === S.st.mix.target ? P.you : P.rest; c.globalAlpha = 0.6; c.lineWidth = 1.3; c.setLineDash([2, 3]);
          c.beginPath(); c.moveTo(x0 + n * lw + 4, mmOf(p.kDa)); c.lineTo(kx - 6, yy); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          txt(c, kx, yy, p.name + '  ' + M.fixed(p.kDa, 1), { al: 'left', s: 11.5, w: id === S.st.mix.target ? 900 : 700, halo: false, fg: id === S.st.mix.target ? P.you : P.mut });
        });
      } else txt(c, x + w - pad, y + (nar ? 11 : 14), X.nameOf(S.st.mix.target) + ' is green', { al: 'right', s: 10, w: 800, halo: false, fg: P.you });
      txt(c, x + w / 2, y + h - (nar ? 8 : 11), 'Same mass of protein in every lane. Small chains run farthest.', { s: nar ? 10 : 12.5, w: 800, halo: false, fg: P.mut });
      txt(c, x + pad, y + (nar ? 11 : 14), 'SDS-PAGE', { al: 'left', s: nar ? 13 : 17, w: 900, halo: false, fg: P.pT });
    }

    /* ================================================================ the figure a question needs */
    function panelCard(c, x, y, w, h, title){
      var nar = G.nar;
      c.save(); c.shadowColor = 'rgba(8,24,40,.24)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, x, y, w, h, nar ? 12 : 16); c.fillStyle = P.panel; c.fill(); c.restore();
      rr(c, x, y, w, h, nar ? 12 : 16); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      if(title) txt(c, x + (nar ? 11 : 16), y + (nar ? 14 : 19), title, { al: 'left', s: nar ? 12.5 : 16, w: 900, halo: false, fg: P.pT });
    }
    function qFigure(c){
      var p = S.q.p, nar = G.nar, x = G.lx, y = G.ly, w = G.lw, h = G.lh;
      if(p.type === 'table' || p.type === 'read') return qTable(c, x, y, w, h, p);
      if(p.type === 'sec') return qCal(c, x, y, w, h, { kind: 'col', m1: p.m1, v1: p.v1, m2: p.m2, v2: p.v2, v: p.v, unit: 'mL' });
      if(p.type === 'gel' && p.ask === 'mass') return qCal(c, x, y, w, h, { kind: 'gel', m1: p.k1, v1: p.d1, m2: p.k2, v2: p.d2, v: p.d, unit: 'mm' });
      if(p.type === 'gel') return qBuild(c, x, y, w, h, p);
      if(p.type === 'beads') return qCharge(c, x, y, w, h, p);
      if(p.type === 'units') return qAssay(c, x, y, w, h, p);
      return qRoute(c, x, y, w, h, p);
    }
    function qTable(c, x, y, w, h, p){ // the table itself, big, with the cell in question marked
      var nar = G.nar, SHORT = { 'Protein (mg)': 'mg', 'Units/mg': 'U/mg' }, cols = p.cols.map(function(t){ return nar && SHORT[t] ? SHORT[t] : t; }), rows = p.body, n = cols.length, tw = Math.min(w - (nar ? 10 : 24), nar ? 380 : 760),
        tx = x + (w - tw) / 2, head = nar ? 40 : 52, foot = nar ? 28 : 36,
        rowH = clamp((h - head - foot) / (rows.length + 1.4), nar ? 28 : 34, nar ? 40 : 48),
        blockH = (rows.length + 1) * rowH, hy = y + head + clamp((h - head - foot - blockH) / 2, 0, nar ? 14 : 40) + rowH * 0.5,
        ty = hy + rowH, cw = [], i, j;
      panelCard(c, x, y, w, h, p.type === 'read' ? 'The two rows' : 'Purification table');
      cw[0] = tw * (nar ? 0.32 : 0.26); for(i = 1; i < n; i++) cw[i] = (tw - cw[0]) / (n - 1);
      var at = tx;
      for(i = 0; i < n; i++){ txt(c, at + (i ? cw[i] / 2 : 8), hy, cols[i], { al: i ? 'center' : 'left', s: nar ? 11 : 13.5, w: 900, halo: false, fg: P.mut }); at += cw[i]; }
      c.strokeStyle = P.grid; c.lineWidth = 1.4; c.beginPath(); c.moveTo(tx, hy + rowH * 0.38); c.lineTo(tx + tw, hy + rowH * 0.38); c.stroke();
      for(j = 0; j < rows.length; j++){
        at = tx; var ry = ty + rowH * j;
        if(j % 2){ c.fillStyle = P.restF; c.globalAlpha = 0.5; c.fillRect(tx, ry - rowH * 0.42, tw, rowH * 0.9); c.globalAlpha = 1; }
        for(i = 0; i < n; i++){
          var v = String(rows[j][i]).replace(/<[^>]*>/g, ''), ask = v === '?';
          if(ask){ var pw = Math.min(cw[i] - 10, nar ? 58 : 76); rr(c, at + cw[i] / 2 - pw / 2, ry - rowH * 0.3, pw, rowH * 0.62, 6); c.fillStyle = P.poolF; c.fill(); c.lineWidth = 2; c.strokeStyle = P.pool; c.stroke(); }
          txt(c, at + (i ? cw[i] / 2 : 8), ry, v, { al: i ? 'center' : 'left', s: nar ? 11.5 : 14.5, w: i ? 800 : 900, halo: false, fg: ask ? P.pool : P.pT });
          at += cw[i];
        }
      }
      txt(c, x + w / 2, y + h - (nar ? 14 : 19), p.type === 'read' ? 'Compare total protein with total units' : 'Specific activity is units \u00f7 mg. Yield and fold compare with the crude extract.', { s: nar ? 10.5 : 13, w: 800, halo: false, fg: P.mut });
    }
    function qCal(c, x, y, w, h, o){ // two markers and an unknown, on a column or a gel, beside the log(mass) line
      var nar = G.nar, half = nar ? w : w * 0.44, lx = x + (nar ? 0 : 6), gx = nar ? x : x + half + (nar ? 0 : 10), gw = nar ? w : w - half - (nar ? 0 : 16);
      panelCard(c, x, y, w, h, o.kind === 'gel' ? 'The gel' : 'The column');
      var top = y + (nar ? 48 : 66), bot = y + h - (nar ? 34 : 46),
        v0 = Math.min(o.v1, o.v2, o.v), v9 = Math.max(o.v1, o.v2, o.v), sp = Math.max(1, v9 - v0),
        near = v0 - sp * 0.22, far = v9 + sp * 0.22,
        at = function(v){ return mix(top, bot, (v - near) / (far - near)); };
      // left: the lane or the column, drawn to scale
      var cxm = nar ? x + w * 0.16 : lx + half * 0.34, cw2 = nar ? 42 : clamp(half * 0.3, 54, 96);
      var g = c.createLinearGradient(cxm - cw2 / 2, 0, cxm + cw2 / 2, 0); g.addColorStop(0, P.gel1); g.addColorStop(0.4, P.gel0); g.addColorStop(1, P.gel1);
      rr(c, cxm - cw2 / 2, top - (nar ? 8 : 12), cw2, bot - top + (nar ? 16 : 24), 6); c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.pS; c.stroke();
      [[o.m1, o.v1, P.rest], [o.m2, o.v2, P.rest], [null, o.v, P.you]].forEach(function(q){
        var yy = at(q[1]); c.fillStyle = q[2]; c.globalAlpha = q[0] == null ? 1 : 0.8;
        rr(c, cxm - cw2 * 0.38, yy - (nar ? 3 : 4), cw2 * 0.76, nar ? 6 : 8, 2); c.fill(); c.globalAlpha = 1;
        txt(c, cxm + cw2 * 0.5 + 9, yy, (q[0] == null ? 'yours' : q[0] + ' kDa') + '  ' + q[1] + ' ' + o.unit, { al: 'left', s: nar ? 10.5 : 12.5, w: q[0] == null ? 900 : 700, halo: false, fg: q[0] == null ? P.you : P.mut });
      });
      txt(c, cxm, bot + (nar ? 16 : 22), o.kind === 'gel' ? 'how far it moved' : 'volume it came off at', { s: nar ? 10 : 12, w: 800, halo: false, fg: P.mut });
      if(nar) return;
      // right: log(mass) against the same scale, with the two markers joined
      var px0 = gx + 44, px1 = gx + gw - 14, py0 = top, py1 = bot,
        lo = Math.log10(Math.min(o.m1, o.m2)) - 0.12, hi = Math.log10(Math.max(o.m1, o.m2)) + 0.12,
        X2 = function(v){ return mix(px0, px1, (v - near) / (far - near)); }, Y2 = function(m){ return mix(py1, py0, (Math.log10(m) - lo) / (hi - lo)); };
      c.strokeStyle = P.ax; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px0, py0 - 6); c.lineTo(px0, py1); c.lineTo(px1, py1); c.stroke();
      c.strokeStyle = P.rest; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X2(o.v1), Y2(o.m1)); c.lineTo(X2(o.v2), Y2(o.m2)); c.stroke();
      [[o.m1, o.v1], [o.m2, o.v2]].forEach(function(q){ c.beginPath(); c.arc(X2(q[1]), Y2(q[0]), 5, 0, 7); c.fillStyle = P.panel; c.fill(); c.lineWidth = 3; c.strokeStyle = P.rest; c.stroke();
        txt(c, X2(q[1]), Y2(q[0]) + (q[0] === Math.max(o.m1, o.m2) ? -15 : 17), q[0] + ' kDa', { s: 12, w: 800, fg: P.mut, hw: 4 }); });
      c.setLineDash([3, 4]); c.strokeStyle = P.you; c.lineWidth = 2; c.beginPath(); c.moveTo(X2(o.v), py1); c.lineTo(X2(o.v), py0); c.stroke(); c.setLineDash([]);
      txt(c, X2(o.v), py1 + 15, o.v + ' ' + o.unit, { s: 12.5, w: 900, halo: false, fg: P.you });
      txt(c, gx + 8, py0 - 16, 'log(mass)', { al: 'left', s: 12, w: 800, halo: false, fg: P.mut });
      txt(c, px0 - 8, py0, M.fixed(Math.max(o.m1, o.m2), 0), { al: 'right', s: 11.5, w: 700, halo: false, fg: P.mut });
      txt(c, px0 - 8, py1, M.fixed(Math.min(o.m1, o.m2), 0), { al: 'right', s: 11.5, w: 700, halo: false, fg: P.mut });
      txt(c, (px0 + px1) / 2, y + h - (nar ? 14 : 19), 'log(mass) falls in a straight line', { s: 12.5, w: 800, halo: false, fg: P.mut });
    }
    function qBuild(c, x, y, w, h, p){ // the three measurements, side by side
      var nar = G.nar, whole = p.n * (p.a + p.z), pair = p.a + p.z, cols = [
        { t: 'Whole protein', sub: 'from the size column', bands: [whole] },
        { t: 'SDS gel', sub: 'S\u2013S bonds kept', bands: [pair] },
        { t: 'SDS gel', sub: 'S\u2013S bonds cut', bands: [p.a, p.z] }], i;
      panelCard(c, x, y, w, h, 'Three measurements of the same protein');
      var top = y + (nar ? 66 : 92), bot = y + h - (nar ? 38 : 50), lw = (w - (nar ? 20 : 44)) / 3, x0 = x + (nar ? 10 : 22),
        mmOf = function(k){ return mix(top, bot, (Math.log10(whole * 1.4) - Math.log10(k)) / (Math.log10(whole * 1.4) - Math.log10(Math.min(p.z, 12) * 0.7))); };
      cols.forEach(function(q, j){
        var sx = x0 + j * lw + lw * 0.1, bw = lw * 0.62;
        var g = c.createLinearGradient(sx, 0, sx + bw, 0); g.addColorStop(0, P.gel1); g.addColorStop(0.4, P.gel0); g.addColorStop(1, P.gel1);
        rr(c, sx, top - (nar ? 8 : 12), bw, bot - top + (nar ? 14 : 20), 6); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = P.pS; c.stroke();
        q.bands.forEach(function(k){ var yy = mmOf(k); c.fillStyle = P.band; c.globalAlpha = 0.8; rr(c, sx + bw * 0.1, yy - (nar ? 3 : 4), bw * 0.8, nar ? 6 : 8, 2); c.fill(); c.globalAlpha = 1;
          txt(c, sx + bw + 5, yy, k + ' kDa', { al: 'left', s: nar ? 10.5 : 12.5, w: 900, halo: false, fg: P.pT }); });
        txt(c, sx + bw / 2, y + (nar ? 40 : 54), q.t, { s: nar ? 11 : 13.5, w: 900, halo: false, fg: P.pT });
        txt(c, sx + bw / 2, y + (nar ? 53 : 70), q.sub, { s: nar ? 9.5 : 11.5, w: 700, halo: false, fg: P.mut });
      });
      txt(c, x + w / 2, y + h - (nar ? 14 : 19), 'Single chains first, then the disulfide bonds, then the noncovalent contacts', { s: nar ? 10 : 12.5, w: 800, halo: false, fg: P.mut });
    }
    function qCharge(c, x, y, w, h, p){ // net charge against pH for the two proteins, with the pH on offer marked
      var nar = G.nar, t = X.PROT[p.tgt], o = X.PROT[p.con];
      panelCard(c, x, y, w, h, 'Charge against pH');
      var px0 = x + (nar ? 42 : 60), px1 = x + w - (nar ? 16 : 26), py0 = y + (nar ? 44 : 60), py1 = y + h - (nar ? 40 : 52), mid = (py0 + py1) / 2,
        X2 = function(v){ return mix(px0, px1, (v - 2) / 12); }, i;
      c.strokeStyle = P.ax; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px0, py0); c.lineTo(px0, py1); c.stroke();
      c.lineWidth = 1.6; c.beginPath(); c.moveTo(px0, mid); c.lineTo(px1, mid); c.stroke();
      for(i = 2; i <= 14; i += 2){ c.strokeStyle = P.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X2(i), py0); c.lineTo(X2(i), py1); c.stroke();
        txt(c, X2(i), py1 + (nar ? 13 : 16), String(i), { s: nar ? 10.5 : 12.5, w: 700, halo: false, fg: P.mut }); }
      txt(c, (px0 + px1) / 2, py1 + (nar ? 28 : 34), 'pH', { s: nar ? 11 : 13, w: 800, halo: false, fg: P.mut });
      txt(c, px0 - 7, py0 + (nar ? 8 : 11), '+', { al: 'right', s: nar ? 15 : 19, w: 900, halo: false, fg: P.rest });
      txt(c, px0 - 7, py1 - (nar ? 8 : 11), '\u2212', { al: 'right', s: nar ? 15 : 19, w: 900, halo: false, fg: P.rest });
      [[t, P.you, 'your enzyme'], [o, HUE[1], 'the contaminant']].forEach(function(q){
        var pr = q[0]; c.strokeStyle = q[1]; c.lineWidth = nar ? 2.6 : 3.4; c.lineJoin = 'round'; c.beginPath();
        for(i = 0; i <= 120; i++){ var ph = 2 + i / 10, v = Math.tanh((pr.pI - ph) * 0.55), yy = mid - v * (mid - py0) * 0.88; if(i) c.lineTo(X2(ph), yy); else c.moveTo(X2(ph), yy); }
        c.stroke();
        c.beginPath(); c.arc(X2(pr.pI), mid, nar ? 4.5 : 6, 0, 7); c.fillStyle = P.panel; c.fill(); c.lineWidth = 3; c.strokeStyle = q[1]; c.stroke();
        txt(c, X2(pr.pI), mid + (q[0] === t ? (nar ? 18 : 22) : (nar ? -18 : -22)), 'pI ' + M.fixed(pr.pI, 2).replace(/0$/, ''), { s: nar ? 11 : 13, w: 900, fg: q[1], hw: 5 });
        txt(c, px1 - 4, q[0] === t ? py0 + (nar ? 10 : 13) : py0 + (nar ? 26 : 32), q[2], { al: 'right', s: nar ? 11 : 13.5, w: 900, halo: false, fg: q[1] });
      });
      c.setLineDash([4, 4]); c.strokeStyle = P.pool; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X2(p.pH), py0); c.lineTo(X2(p.pH), py1); c.stroke(); c.setLineDash([]);
      var lt = 'pH ' + M.fixed(p.pH, 1), lw2 = wid(c, lt, nar ? 11.5 : 14) + 18, lx2 = clamp(X2(p.pH), x + lw2 / 2 + 8, x + w - lw2 / 2 - 8);
      pill(c, lx2, py0 - (nar ? 9 : 11), lw2, (nar ? 11.5 : 14) * 1.65, P.poolF, P.pool);
      txt(c, lx2, py0 - (nar ? 8.5 : 10.5), lt, { s: nar ? 11.5 : 14, w: 900, halo: false, fg: P.pool });
    }
    function qAssay(c, x, y, w, h, p){ // a cuvette in the beam, and the absorbance climbing
      var nar = G.nar;
      panelCard(c, x, y, w, h, 'The activity assay');
      var half = nar ? 0 : clamp(w * 0.34, 180, 320), bx = x + (nar ? w / 2 : half / 2), top = y + (nar ? 52 : 70), bot = y + h - (nar ? 42 : 54);
      if(!nar){ // the cuvette with light going through it
        var cw2 = clamp(half * 0.3, 44, 80), ch = Math.min(bot - top - 30, 150), cy0 = top + (bot - top - ch) / 2;
        c.strokeStyle = '#E0A91C'; c.lineWidth = 7; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(bx - half * 0.42, cy0 + ch * 0.45); c.lineTo(bx + half * 0.42, cy0 + ch * 0.45); c.stroke(); c.globalAlpha = 1;
        rr(c, bx - cw2 / 2, cy0, cw2, ch, 4); c.fillStyle = P.glass; c.fill();
        c.save(); rr(c, bx - cw2 / 2, cy0, cw2, ch, 4); c.clip(); c.fillStyle = P.youF; c.fillRect(bx - cw2, cy0 + ch * 0.2, 2 * cw2, ch); c.restore();
        rr(c, bx - cw2 / 2, cy0, cw2, ch, 4); c.lineWidth = 2.4; c.strokeStyle = P.pS; c.stroke();
        txt(c, bx, cy0 - 12, M.fixed(p.vol, 1) + ' mL reaction', { s: 12.5, w: 900, halo: false, fg: P.pT });
        txt(c, bx, bot + 16, '1 cm across, ' + p.samp + ' \u00b5L of enzyme in it', { s: 12, w: 800, halo: false, fg: P.mut });
      }
      var px0 = x + half + (nar ? 44 : 56), px1 = x + w - (nar ? 16 : 26), py0 = top, py1 = bot,
        mx = p.dA * 3.4, X2 = function(t){ return mix(px0, px1, t / 3); }, Y2 = function(a){ return mix(py1, py0, a / mx); };
      c.strokeStyle = P.ax; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px0, py0 - 4); c.lineTo(px0, py1); c.lineTo(px1, py1); c.stroke();
      c.strokeStyle = P.you; c.lineWidth = nar ? 2.6 : 3.4; c.lineJoin = 'round'; c.beginPath();
      // the curve starts at exactly the rate the question gives, then bends as the starting compound runs down
      for(var i = 0; i <= 90; i++){ var t2 = i / 30, a2 = mx * (1 - Math.exp(-p.dA * t2 / mx)); if(i) c.lineTo(X2(t2), Y2(a2)); else c.moveTo(X2(t2), Y2(a2)); }
      c.stroke();
      c.setLineDash([4, 4]); c.strokeStyle = P.pool; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px0, py1); c.lineTo(X2(2.2), Y2(p.dA * 2.2)); c.stroke(); c.setLineDash([]);
      txt(c, X2(2.25), Y2(p.dA * 2.2) + (nar ? 11 : 14), '+' + M.fixed(p.dA, 2) + ' a minute', { al: 'left', s: nar ? 11 : 13.5, w: 900, fg: P.pool, hw: 5 });
      txt(c, px0 - 8, py0 - (nar ? 10 : 13), 'A', { al: 'right', s: nar ? 12 : 14, w: 900, halo: false, fg: P.mut });
      txt(c, px0 - 8, py0, M.fixed(mx, 2), { al: 'right', s: nar ? 10.5 : 12, w: 700, halo: false, fg: P.mut });
      txt(c, px0 - 8, py1, '0', { al: 'right', s: nar ? 10.5 : 12, w: 700, halo: false, fg: P.mut });
      for(var k2 = 1; k2 <= 3; k2++) txt(c, X2(k2), py1 + (nar ? 14 : 17), String(k2), { s: nar ? 10 : 11.5, w: 700, halo: false, fg: P.mut });
      txt(c, (px0 + px1) / 2, py1 + (nar ? 28 : 33), 'minutes', { s: nar ? 10.5 : 12.5, w: 800, halo: false, fg: P.mut });
      txt(c, x + w / 2, y + h - (nar ? 13 : 17), '\u03b5 = ' + M.fixed(p.eps, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' M\u207b\u00b9cm\u207b\u00b9, so A \u00f7 \u03b5 is the concentration made each minute', { s: nar ? 10 : 12.5, w: 800, halo: false, fg: P.mut });
    }
    function qRoute(c, x, y, w, h, p){ // the steps of a plan, with the enzyme that is left drawn beside them
      var nar = G.nar, chain = p.ask === 'chain', n = chain ? p.n : 2;
      panelCard(c, x, y, w, h, chain ? 'The route' : 'What is left to sort on');
      var top = y + (nar ? 48 : 64), bot = y + h - (nar ? 36 : 48), cy = (top + bot) / 2, barW = nar ? 22 : 34,
        endW = chain ? barW + (nar ? 24 : 40) : 0, inner = w - (nar ? 20 : 44) - 2 * endW,
        bw = Math.min(nar ? 84 : 160, inner / n - (nar ? 8 : 16)), gap = n > 1 ? (inner - n * bw) / (n - 1) : 0,
        x0 = x + (nar ? 10 : 22) + endW, bh = nar ? 56 : 76, i;
      function stack(bx, frac, label, open){ // the enzyme left, as a column of it
        var hh = (bot - top) * 0.72, by2 = cy + hh / 2, fh = hh * clamp(frac, 0, 1);
        rr(c, bx - barW / 2, by2 - hh, barW, hh, 5); c.fillStyle = P.restF; c.fill();
        c.lineWidth = 2; c.strokeStyle = P.rest; if(open) c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]);
        if(!open){ rr(c, bx - barW / 2, by2 - fh, barW, fh, 5); c.fillStyle = P.youF; c.fill(); c.lineWidth = 2; c.strokeStyle = P.you; c.stroke(); }
        else txt(c, bx, cy, '?', { s: nar ? 22 : 30, w: 900, halo: false, fg: P.pool });
        txt(c, bx, by2 + (nar ? 13 : 17), label, { s: nar ? 10 : 12, w: 900, halo: false, fg: open ? P.pool : P.you });
      }
      if(chain) stack(x + (nar ? 10 : 22) + barW / 2, 1, 'all of it', false);
      for(i = 0; i < n; i++){
        var bx = x0 + i * (bw + gap), last = !chain && i === 1;
        rr(c, bx, cy - bh / 2, bw, bh, 10); c.fillStyle = last ? P.poolF : P.restF; c.fill();
        c.lineWidth = 2; c.strokeStyle = last ? P.pool : P.rest; if(last) c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]);
        var nm = chain ? 'Step ' + (i + 1) : i ? '?' : p.first, sub = chain ? 'keeps ' + X.pc(p.each) : i ? 'your second step' : 'your first step';
        txt(c, bx + bw / 2, cy - (nar ? 8 : 10), nm, { s: nar ? 11 : (nm.length > 16 ? 12 : 14.5), w: 900, halo: false, fg: last ? P.pool : P.pT });
        txt(c, bx + bw / 2, cy + (nar ? 12 : 15), sub, { s: nar ? 9.5 : 11.5, w: 700, halo: false, fg: P.mut });
        var ax = bx + bw + 4, bx2 = i < n - 1 ? bx + bw + gap - 4 : bx + bw + (nar ? 16 : 28);
        c.strokeStyle = P.rest; c.lineWidth = nar ? 2.4 : 3; c.lineCap = 'round'; c.lineJoin = 'round';
        if(i < n - 1 || chain){ c.beginPath(); c.moveTo(ax, cy); c.lineTo(bx2, cy); c.moveTo(bx2 - 7, cy - 5); c.lineTo(bx2, cy); c.lineTo(bx2 - 7, cy + 5); c.stroke(); }
      }
      if(chain) stack(x + w - (nar ? 10 : 22) - barW / 2, 0, 'how much?', true);
      txt(c, x + w / 2, y + h - (nar ? 16 : 22), chain ? 'Each step keeps its share of what the one before handed over' : 'Two steps that sort on the same property add little', { s: nar ? 10.5 : 13, w: 800, halo: false, fg: P.mut });
    }

    function paint(){
      if(!G) return; var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
      wall(c);
      if(G.fig){ qFigure(c); return; }
      if(tab === 'gel'){ gelTab(c); return; }
      apparatus(c); trace(c);
    }

    /* ---- the purification table under the picture */
    function tableHtml(){
      var tr = X.table(S.st), nar = window.innerWidth < 620;
      var cols = nar ? ['Step', 'mg', 'Units/mg', 'Yield'] : ['Step', 'Protein (mg)', 'Units', 'Units/mg', 'Yield', 'Fold'];
      var rows = tr.map(function(r){
        var mg = X.sig(r.mg), u = M.fixed(r.units, 0), sa = X.sig(r.sa), y = X.pc(r.keep), f = X.sig(r.fold);
        return nar ? [r.name, mg, sa, y] : [r.name + (r.set ? ' <small>' + esc(r.set) + '</small>' : ''), mg, u, sa, y, f];
      });
      return T.dataTable(cols, rows, 'Purification table');
    }
    /* The enzyme keeps all of its activity here, so yield is only the share of it that was kept. Saying so under
       the table stops a student leaving with "yield is just recovery" (review, should fix); "?" has the long form. */
    function drawTable(){ tbl.innerHTML = S.q ? '' : tableHtml() + '<p class="pl-tnote">Here the enzyme never unfolds, so yield is just the share of it you kept. A real step also loses units while the protein stays.</p>'; }

    /* ---- words */
    function words(){
      var st = S.st, tgt = st.mix.target;
      if(!S.q){
        if(S.sl) cause.set(X.cause(st, S.step, S.sl, S.lo, S.hi));
        else if(st.rows.length) cause.take('So far: ' + X.sig(X.table(st).slice(-1)[0].fold) + '-fold, ' + X.pc(X.table(st).slice(-1)[0].keep) + ' of the enzyme kept. Another step on a property you have not used yet gains the most.');
        else cause.take('The crude extract is ' + X.pc(X.purity(st)) + ' ' + X.nameOf(tgt).toLowerCase() + '. Pick a step that uses something it has and the others do not.');
      }
      drawTable();
      if(S.q && S.q.p.type !== 'pool'){ var qp = S.q.p;
        cv.setAttribute('aria-label', qp.type === 'table' || qp.type === 'read' ? 'The table in the question, with the missing cell marked.'
          : qp.type === 'sec' ? 'A size-exclusion column with the two markers and your protein marked, beside a plot of log(mass) against volume.'
          : qp.type === 'gel' && qp.ask === 'mass' ? 'An SDS gel with the two markers and your band marked, beside a plot of log(mass) against distance.'
          : qp.type === 'gel' ? 'Three lanes: the folded protein, the gel with its disulfide bonds kept, and the reducing gel.'
          : qp.type === 'beads' ? 'Net charge against pH for your enzyme and the contaminant, with the pH on offer marked.'
          : qp.type === 'units' ? 'A cuvette in the light beam and the absorbance climbing with time.'
          : 'The steps of the plan as boxes.');
        refLater(); return; }
      var lab2 = tab === 'gel' ? 'An SDS-PAGE gel with a ladder and one lane for the crude extract and each step kept.'
        : (S.sl ? 'A ' + (S.step.value === 'as' ? 'beaker of extract with ammonium sulfate going in and the spun tube beside it' : 'column running into a row of tubes') + ', and a graph of how many mg of each protein came off in each slice.' : 'A lab bench with the crude extract on it, and an empty graph.');
      cv.setAttribute('aria-label', lab2 + ' ' + X.pc(X.purity(st)) + ' of the protein is ' + X.nameOf(tgt).toLowerCase() + '.' + (S.sl ? ' Pooling ' + lab(S.lo) + ' to ' + lab(S.hi) + ' keeps ' + X.pc(poolKeep()) + ' of it at ' + X.pc(poolPure()) + ' pure.' : ''));
      if(!S.q) say(cause.text()); else if(S.q.p.type === 'pool') say(X.pc(poolKeep()) + ' kept, ' + X.pc(poolPure()) + ' pure.');
      refLater();
    }
    function poolKeep(){ if(!S.sl) return 0; var m = X.pool(S.sl, S.lo, S.hi), t = S.st.mix.target; return S.st.mg[t] > 0 ? m[t] / S.st.mg[t] : 0; }
    function poolPure(){ if(!S.sl) return 0; var m = X.pool(S.sl, S.lo, S.hi), t = S.st.mix.target, tot = X.totalMg(m); return tot > 0 ? m[t] / tot : 0; }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'bch-pl-step', text: 'Pick a first step above', side: 'below', at: function(){ return G ? [(G.fw || G.W) / 2, 6] : [0, 0]; } });
    var cue2 = K.cue(layer, { key: 'bch-pl-pool', text: 'Drag the two ends to pool', side: 'above', at: function(){ return G && G.plot ? [(xOf(S.lo) + xOf(S.hi)) / 2, G.kY - 16] : [0, 0]; } });
    var tour = K.tour({ key: 'bch-pl', label: 'Show me how', steps: [
      { id: 'step', text: 'Pick a step. Each one sorts the mixture on a different property, so each one picks out different proteins.', target: function(){ return chips.querySelector('[data-v="sec"]') || chips; } },
      { id: 'pool', text: 'Drag the two ends of the amber bracket. Wide keeps the enzyme and the junk beside it; narrow is purer and throws enzyme away.', target: function(){ return kLo.knob || scene; } },
      { id: 'keep', text: 'Keep the step: the table below gains a row. Then pick a step that uses a property you have not used yet.', target: function(){ return bK; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ if(tab !== 'run'){ tabs.value('run'); setTab('run'); } reset(); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); head.purpose(WHY[v]); drawChips(); syncKnobs(); layout(true); words(); run(); if(v === 'run' && !S.step) cue.show(); T.event('biochemistry-tool-mode', { tool: SLUG, mode: v }); }

    var ref = el('div', 'pl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>';
      var mixRows = X.listOf(S.st.mix).map(function(id){ var p = X.PROT[id]; return [p.name + (id === S.st.mix.target ? ' <b>(your enzyme)</b>' : ''), p.from, M.fixed(p.kDa, 1), M.fixed(p.native, 0), M.fixed(p.pI, p.pI % 1 === 0 ? 1 : 2).replace(/0$/, '')]; });
      o += '<h3 class="ls-title-l">' + esc(S.st.mix.name) + '</h3>' + T.dataTable(['Protein', 'From', 'Chain (kDa)', 'Folded (kDa)', 'pI'], mixRows, 'What is in the extract') +
        '<p>Each extract starts with 800 mg of protein and 2,400 units of activity, so the crude extract is 3.0 units/mg. That is the row every yield and fold is measured against.</p>' +
        '<h3 class="ls-title-l">The three numbers</h3><p>Specific activity = units ÷ mg. Yield = units now ÷ units at the start. Fold purification = specific activity now ÷ specific activity at the start. Yield follows the units, never the protein: you <i>want</i> to lose protein.</p>' +
        '<h3 class="ls-title-l">What each step sorts on</h3>' + T.dataTable(['Step', 'Uses', 'What comes off first', 'Comes off the column'], [
          ['Salt cut', 'how easily it falls out of solution', 'the ones that stay dissolved longest are left behind', '90%'],
          ['Ion exchange', 'net charge at the buffer pH', 'anything with the wrong sign washes straight through', '92%'],
          ['Size exclusion', 'the size of the folded protein', 'the largest, which cannot get into the beads', '95%'],
          ['Affinity', 'a His tag binding nickel', 'everything without a tag', '85%']], 'The four steps') +
        '<p>An ion exchanger is named after the ions it holds: a cation exchanger has <b>negative</b> beads and holds positive proteins. Above its pI a protein is negative; below it, positive.</p>' +
        '<h3 class="ls-title-l">Where the numbers come from</h3><p>' + esc(X.SRC) + '</p>' +
        '<p>Two things here are chosen for the tool, not taken from a source. The saturation at which each protein falls out of solution: real values move with buffer, temperature and how much protein is there, and are not tabulated. And the share of each protein that leaves the column at all (the last column above): it stands for the protein left on the beads and in the tubing.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The enzyme keeps all of its activity here: units follow its protein exactly, so yield and the share of the enzyme kept are the same number. A real step also loses activity to unfolding, which shows up as units falling while protein does not.</p>' +
        '<p>Each peak is drawn as one smooth hump. A real column gives tails, and two proteins of almost the same charge or size overlap more than this. The gel loads the same mass of protein in every lane, so a band fades as its share of the sample falls.</p>';
      ref.innerHTML = o;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'pl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function setUpPool(p){ // put the stage into the state the question asks about
      S.mixId = p.mix; S.st = X.start(p.mix);
      if(p.before){ var b1 = stepFrom(p.before); S.st = X.after(S.st, b1, p.before.lo, p.before.hi); }
      S.step = stepFrom({ value: p.sv, resin: p.resin, pH: p.pH }); S.sl = X.slices(S.st, S.step);
      var pk = S.sl.peak[S.st.mix.target]; pk = pk == null ? 10 : pk;
      S.lo = clamp(Math.round(pk) - 1, 0, N - 1); S.hi = clamp(Math.round(pk) + 1, S.lo, N - 1);
      A.run = K.reduced() ? 1 : 0; A.fill = K.reduced() ? 1 : 0;
    }
    function stepFrom(o){ var st = {}, src = X.stepOf(o.value); Object.keys(src).forEach(function(k){ st[k] = src[k]; }); if(o.resin) st.resin = o.resin; if(o.pH != null) st.pH = o.pH; return st; }
    function openQ(){
      var q = S.q, p = q.p;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; tbl.innerHTML = '';
      if(p.type === 'pool'){ tab = 'run'; tabs.value('run'); setUpPool(p); } else { S.step = null; S.sl = null; }
      drawChips(); syncKnobs(); layout(true); run();
      var form = el('form', 'pl-form'), msg = el('div', 'pl-msg'), sol = el('ol', 'pl-sol'), act = el('div', 'pl-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ if(q.done) return; msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.label){ num = el('label', 'pl-num', '<span class="pl-lab">' + p.label + '</span><span class="pl-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'pl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pl-op', '<input type="radio" name="pl-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri pl-check', p.type === 'pool' ? 'Check this pool' : 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; });
        if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(p.type === 'pool') return { keep: poolKeep(), purity: poolPure() }; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer());
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(p.type === 'pool') seeTop();
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kt = p.key == null || Array.isArray(p.key) ? '' : X.sig(p.key);
        if(inp){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        if(p.type === 'pool' && shown){ S.lo = p.key[0]; S.hi = p.key[1]; kLo.value(S.lo); kHi.value(S.hi); paint(); }
        var ans = p.type === 'pool' ? 'pooling ' + lab(p.key[0]) + ' to ' + lab(p.key[1]) + ' gets there' : p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : kt + (p.label === 'Yield (%)' || p.label === 'Overall yield (%)' ? '%' : p.label === 'Mass (kDa)' ? ' kDa' : '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(p.type === 'pool') act.appendChild(btn('Open this extract in Explore', 'pl-quiet', function(){ S.mixId = p.mix; go('explore', true); reset(); }));
        if(Z.n > 1) act.appendChild(el('p', 'pl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); syncKnobs(); layout(true); seeTop();
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e2){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); row.hidden = quiz; below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); reset(); drawChips(); syncKnobs(); layout(true); if(tab === 'run' && !S.step) cue.show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); drawChips(); syncKnobs(); words(); refHtml(); layout(true);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); drawTable(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__pl = { S: S, A: A, G: function(){ return G; }, busy: function(){ return A.run < 1 || A.fill < 1; }, q: function(){ return S.q; },
      keep: keep, setStep: setStep, pool: function(a, b){ S.lo = a; S.hi = b; afterDrag(); }, tab: function(v){ tabs.value(v); setTab(v); },
      mode: function(m){ go(m, true); },
      problem: function(sd2, t){ Z.type = t || ''; if(S.mode !== 'quiz'){ Z.cur = make(sd2 || 1); go('quiz', true); } newProblem(sd2); } };
  });
})();
