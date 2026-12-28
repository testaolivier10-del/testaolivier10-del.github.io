/* Plate Count Lab (microbiology/tools/plate-count-lab.html): docs/tools-v2-plate-count-lab-brief.md. OWNED BY THIS
   TOOL ONLY. One idea: dilute until the colonies can be counted, then multiply back, and only a plate with 30 to 300
   colonies counts.

   The bench is one canvas: the sample bottle, a rack of tubes and a plate under each tube. The student taps the next
   tube to move 1 mL into it, taps a plate to spread, then incubates and counts. Nothing is told that the picture does
   not show: every count is drawn colony by colony, and the sum under the countable plate is read from those colonies.

   Three tabs, one main control each: Dilute and plate (tap the next tube), How many are there (one knob, the whole row
   refills), A slip at the bench (pick the slip, the row runs again beside the right one).
   Model: MbiMath.plateCountLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.plateCountLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var ID = 'plate-count-lab', MAXK = 7;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(u, a, b){ return clamp((u - a) / (b - a), 0, 1); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  var C = {
    light: { w0: '#E7EFF2', w1: '#D4E2E8', bench0: '#E4CEA8', bench1: '#C7A26C', bench2: '#8E6B38', ink: '#0B1B33', mut: '#4C5B67',
      halo: 'rgba(255,255,255,.93)', glass: '#F2F8FB', rim: '#5E7688', agar: '#F0D9A4', agarRim: '#A98C53', lid: 'rgba(255,255,255,.3)',
      rack0: '#E6EDF1', rack1: '#9CAFBB', ok: '#17766B', low: '#55646F', high: '#B3261E', broth: '#E2A93C', card: '#FFFFFF' },
    dark: { w0: '#1A2932', w1: '#13202A', bench0: '#4B3C28', bench1: '#382D1E', bench2: '#211A11', ink: '#F4F2EA', mut: '#B7C4CD',
      halo: 'rgba(12,20,26,.9)', glass: '#24343E', rim: '#93A7B5', agar: '#C8AE7C', agarRim: '#7E6840', lid: 'rgba(255,255,255,.14)',
      rack0: '#556975', rack1: '#2B3A44', ok: '#64D6C2', low: '#9BAAB5', high: '#FF9A84', broth: '#D4A03C', card: '#16232C' }
  }, P;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function pow(k){ return '10' + X.dilT(k).slice(2); }

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;

    /* ================================================================ state */
    function freshA(id){
      var sm = X.sampleById(id || 'culture'), r = M.rng(1 + Math.floor(Math.random() * 1e6));
      return { tab: 'A', sample: sm.id, conc: M.sig(Math.pow(10, mix(sm.lo, sm.hi, r())), 2), into: 9, mL: 0.1, n: 0, plates: {}, grown: false, seed: 1 + Math.floor(Math.random() * 1e6) };
    }
    function freshB(){ return { tab: 'B', conc: 2e7, mL: 0.1, seed: 4821, plates: {}, rowCache: null }; }
    function freshC(){ return { tab: 'C', slip: 'tenth', k: 4, mL: 0.1, n: 148, plates: {} }; }
    var TB = { A: freshA('culture'), B: freshB(), C: freshC() }, st = TB.A, S = { mode: 'explore', q: null };

    /* ================================================================ the stage */
    var stage = el('div', 'pc-stage');
    var PURP = { A: 'Dilute until the colonies can be counted, then work back', B: 'Which plate lands between 30 and 300?', C: 'What one slip at the bench does to the answer' };
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'A', onChange: function(v){ setTab(v); }, items: [
      { value: 'A', label: 'Dilute and plate', short: 'Plate it' }, { value: 'B', label: 'How many are there', short: 'How many' }, { value: 'C', label: 'A slip at the bench', short: 'A slip' }] });
    tabs.el.classList.add('pc-tabs');
    var head = K.head({ purpose: PURP.A, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'pc-scene', '<svg class="pc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'Why this plate gives that number' }), why = el('div', 'pc-why'); why.appendChild(cause.el);
    var ctl = el('div', 'pc-ctl'), live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, why, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the settings under the picture (quiet: the bench is the thing to touch) */
    function segc(label, items, on){
      var b = el('div', 'pc-seg'), lid = T.nid('pc-l'), cur = null;
      b.innerHTML = '<span class="pc-seg-l" id="' + lid + '">' + label + '</span><span class="pc-seg-b" role="group" aria-labelledby="' + lid + '">' +
        items.map(function(i){ return '<button type="button" class="pc-opt" data-v="' + i.v + '"' + (i.a ? ' aria-label="' + i.a + '"' : '') + '>' + i.t + '</button>'; }).join('') + '</span>';
      function paint(){ b.querySelectorAll('.pc-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      b.addEventListener('click', function(e){ var o = e.target.closest('.pc-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      return { el: b, value: function(v){ cur = String(v); paint(); } };
    }
    var sSample = segc('Sample', X.SAMPLES.map(function(x){ return { v: x.id, t: x.short, a: x.name }; }), function(v){
      TB.A = st = freshA(v); paintCtl(); fresh(); say(X.sampleById(v).name + ' on the bench. Nothing has been diluted yet.');
    });
    var sInto = segc('Each step', [{ v: '9', t: '1 mL into 9 mL', a: '1 mL into 9 mL, a dilution of 1 in 10' }, { v: '99', t: '1 mL into 99 mL', a: '1 mL into 99 mL, a dilution of 1 in 100' }], function(v){
      st.into = +v; st.n = 0; st.plates = {}; st.grown = false; fresh();
      cause.take(v === '9' ? '1 mL into 9 mL makes 10 mL in the tube, so each step is 1 in 10.' : '1 mL into 99 mL makes 100 mL in the tube, so each step is 1 in 100 and the row runs out of cells twice as fast.');
      say(cause.text());
    });
    var sVol = segc('On each plate', [{ v: '0.1', t: '0.1 mL spread', a: '0.1 mL spread on the surface' }, { v: '1', t: '1 mL poured', a: '1 mL mixed into the agar, a pour plate' }], function(v){
      st.mL = +v; st.plates = {}; st.grown = false; redraw();
      cause.take(v === '1' ? 'A pour plate takes 1 mL, so ten times as many cells go on as a 0.1 mL spread plate.' : 'A spread plate takes 0.1 mL, so you divide by 0.1 as well as by the dilution.');
      say(cause.text());
    });
    var sSlip = segc('The slip', X.SLIP_IDS.filter(function(i){ return i !== 'none'; }).map(function(i){ return { v: i, t: SHORT[i], a: X.SLIPS[i].name }; }), function(v){
      st.slip = v; redraw(); slipWhy(); say(X.SLIPS[v].name + '. ' + cause.text());
    });
    [sSample, sInto, sVol, sSlip].forEach(function(x){ ctl.appendChild(x.el); });
    function paintCtl(){
      sSample.value(st.sample || 'culture'); sInto.value(st.into || 9); sVol.value(st.mL); sSlip.value(st.slip || 'tenth');
      sSample.el.hidden = sInto.el.hidden = st.tab !== 'A'; sVol.el.hidden = st.tab === 'C'; sSlip.el.hidden = st.tab !== 'C';
      ctl.hidden = !!S.q;
    }

    /* ================================================================ what is on the bench right now */
    /* How cloudy a tube looks: light through about 5 cm, an optical density of 1 being about 8 x 10^8 E. coli per mL
       (the same curve the Growth Curve Lab uses). Below about ten million per mL a tube looks clear, which is the point. */
    function cloudOf(conc){ return clamp(1 - Math.pow(10, -conc * 5 / 8e8), 0.03, 0.96); }
    function dilAt(k){ return Math.pow(X.stepOf({ take: 1, into: st.into || 9 }), k); }
    function concAt(k){ return st.conc * dilAt(k); }
    function meanAt(k, mL){ return X.expect(st.conc, dilAt(k), mL == null ? st.mL : mL); }
    /* every plate's colonies are drawn from the same seeded stream, so a repaint never changes a count */
    function makePlate(k, seed){
      var r = M.rng(seed), mean = meanAt(k), n = X.poisson(r, mean), i, pts = [];
      if(n > 2000) n = null;                                   // the colonies have run together: a lawn, nothing to count
      var many = n == null ? 0 : Math.min(n, 420);
      for(i = 0; i < many; i++){ var a = r() * 6.283, rad = Math.sqrt(r()) * 0.93; pts.push([Math.cos(a) * rad, Math.sin(a) * rad, 0.7 + r() * 0.6]); }
      return { k: k, n: n, mean: mean, mL: st.mL, pts: pts, lawn: n == null, grow: 0 };
    }
    function rowB(){
      var out = [], k;
      for(k = 1; k <= 8; k++) out.push(makePlate(k, st.seed * 131 + k * 7919));
      return out;
    }
    function fresh(){ st.plates = {}; st.n = 0; st.grown = false; A.pip = null; A.pour = null; redraw(); sync(); }
    function redraw(){ if(st.tab === 'B') st.rowCache = null; layout(true); }

    /* ================================================================ layout */
    function low(){ return window.innerWidth >= 648 && window.innerWidth < 1000 && window.innerHeight <= 560 && window.innerWidth > window.innerHeight; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      if(low()){ scene.style.height = clamp(vh - 96, 236, 330) + 'px'; return; }
      scene.style.height = (vw < 620 ? (S.q ? 290 : 352) : (S.q ? 330 : 430)) + 'px';
    }
    var G = null, dpr = 1, font = 'sans-serif';
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 170) return;
      if(!force && G && G.W === W && G.H === H && G.tab === tabOf()) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, g = { W: W, H: H, nar: nar, low: !nar && low(), tab: tabOf() };
      g.cols = g.tab === 'B' ? Math.max(4, (st.rowCache || []).length || 8) : MAXK;
      g.sx = g.tab === 'B' ? 0 : nar ? 44 : 62;                      // the bottle's slot
      var padR = nar ? 6 : 14;
      g.cw = (W - g.sx - padR - (nar ? 4 : 10)) / g.cols;
      g.x0 = g.sx + (nar ? 4 : 10);
      g.tw = clamp(g.cw * 0.48, 11, 28);
      g.bench = Math.round(H * (g.low ? 0.4 : nar ? 0.42 : 0.44));
      g.rackY = g.bench - (nar || g.low ? 7 : 10);
      g.th = clamp(g.bench * (g.tab === 'B' ? 0.52 : nar ? 0.6 : 0.68), 36, 128);
      g.foot = g.tab === 'B' ? (nar ? 40 : 46) : (nar ? 38 : 44);     // the names under the plates, and the knob's strip on the row tab
      g.pr = clamp(Math.min(g.cw * 0.47, (H - g.bench - g.foot - (nar ? 14 : 24)) / 2), 13, 52);
      g.py = Math.round(g.bench + (H - g.bench - g.foot) / 2) + (nar ? 1 : 2);
      g.fs = nar ? 11 : 12.5;
      /* on the row tab the sum stands over the plates, so the knob keeps the strip at the foot to itself */
      g.sumY = g.tab === 'B' ? g.py - g.pr - (nar ? 13 : 17) : Math.min(H - (nar ? 11 : 14), g.py + g.pr + g.foot + (nar ? 2 : 4));
      G = g; sync(); paint();
    }
    function tabOf(){ return S.q ? (S.q.p.type === 'pick' || S.q.p.type === 'pool' ? 'B' : S.q.p.type === 'slip' ? 'C' : 'A') : st.tab; }
    function colX(i){ return G.x0 + G.cw * (i + 0.5); }

    /* ================================================================ the taps on the picture */
    var tubeTaps = [], plateTaps = [];
    function makeTaps(){
      tubeTaps.forEach(function(t){ t.el.remove(); }); plateTaps.forEach(function(t){ t.el.remove(); }); tubeTaps = []; plateTaps = [];
      for(var i = 0; i < MAXK; i++) (function(k){
        var a = K.tap(layer, { label: 'Tube ' + pow(k), box: [0, 0, 1, 1], chip: false, onClick: function(){ transfer(k); } });
        a.el.classList.add('pc-tap'); tubeTaps.push(a);
        var b = K.tap(layer, { label: 'Plate from tube ' + pow(k), box: [0, 0, 1, 1], chip: false, onClick: function(){ spread(k); } });
        b.el.classList.add('pc-tap'); plateTaps.push(b);
      })(i + 1);
    }
    makeTaps();
    function sync(){
      if(!G) return;
      var on = G.tab === 'A' && !S.q, k;
      for(k = 1; k <= MAXK; k++){
        var tt = tubeTaps[k - 1], pt = plateTaps[k - 1], made = k <= st.n, next = k === st.n + 1;
        tt.el.hidden = !on || !(made || next); pt.el.hidden = !on || !made || !!st.plates[k];
        if(!tt.el.hidden){ tt.place([colX(k - 1) - G.cw / 2, G.rackY - G.th - 10, G.cw, G.th + 16]); tt.el.classList.toggle('is-next', next && !st.grown); tt.el.setAttribute('aria-label', made ? 'Tube ' + pow(k) + ', made' : 'Move 1 mL into tube ' + pow(k)); }
        if(!pt.el.hidden){ pt.place([colX(k - 1) - G.pr - 3, G.py - G.pr - 3, 2 * G.pr + 6, 2 * G.pr + 6]); pt.el.setAttribute('aria-label', 'Spread ' + X.vol(st.mL) + ' from tube ' + pow(k) + ' on a plate'); }
      }
      bGrow.hidden = !on || st.grown || !Object.keys(st.plates).length; bOver.hidden = !on || (!st.n && !Object.keys(st.plates).length);
      bAgain.hidden = !(G.tab === 'B' && !S.q);
      var y = G.H - (G.nar ? 44 : 48), x0 = G.nar ? 6 : 12;
      bGrow.style.left = x0 + 'px'; bGrow.style.top = y + 'px';
      bOver.style.left = (bGrow.hidden ? x0 : x0 + (G.nar ? 122 : 152)) + 'px'; bOver.style.top = y + 'px';
      bAgain.style.left = x0 + 'px'; bAgain.style.top = (G.nar ? 7 : 11) + 'px';
      hConc.hide(G.tab !== 'B' || !!S.q); hConc.place();
      if(cue.active()) cue.place();
    }
    function pill(cls, icon, text, fn){ var b = el('button', 'pc-b ' + cls, K.icon(icon) + '<span>' + text + '</span>'); b.type = 'button'; b.title = text; b.setAttribute('aria-label', text); b.addEventListener('click', fn); layer.el.appendChild(b); return b; }
    var bGrow = pill('is-main', 'play', 'Incubate overnight', function(){ incubate(); });
    var bOver = pill('', 'again', 'Start over', function(){ cue.hide(true); fresh(); say('A clean bench.'); });
    var bAgain = pill('', 'again', 'Plate it again', function(){ cue.hide(true); st.seed = 1 + Math.floor(Math.random() * 1e6); st.rowCache = null; A.grow = { u: 0 }; go(); sync(); paint(); sayRow(true); });

    /* ---- the one knob of tab B: how many cells are really there */
    function trackW(){ return G.W - G.x0 - (G.nar ? 16 : 26); }
    var hConc = K.handle(layer, { key: 'pc-conc', label: 'Cells in the sample', min: 3, max: 10, step: 0.05, value: Math.log10(2e7), chip: true,
      at: function(v){ return G ? [clamp(G.x0 + (v - 3) / 7 * trackW(), G.x0, G.W - 14), knobY()] : [0, 0]; },
      pick: function(x){ return G ? clamp(3 + (x - G.x0) / trackW() * 7, 3, 10) : null; },
      dir: function(){ return 0; }, tag: function(v){ return X.sciT(Math.pow(10, v)) + ' per mL'; }, tagSide: function(){ return 'up'; },
      valuetext: function(v){ return X.sciSay(Math.pow(10, v)) + ' CFU per millilitre'; },
      onStart: function(){ cue.hide(true); }, onInput: function(v){ st.conc = M.sig(Math.pow(10, v), 2); st.rowCache = null; tour.did('knob'); paint(); }, onEnd: function(){ sayRow(); refLater(); } });
    hConc.el.classList.add('pc-hc');
    function knobY(){ return G.H - (G.nar ? 17 : 20); }

    /* ================================================================ doing it */
    var A = { pip: null, pour: null, grow: null, flash: 0 }, raf = 0, last = 0, seen = true;
    function go(){ if(K.reduced()){ A.pip = null; A.pour = null; if(A.grow) A.grow.u = 1; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, busy = false; last = t;
      if(A.pip){ A.pip.u += dt / 1.1; if(A.pip.u >= 1) A.pip = null; else busy = true; }
      if(A.pour){ A.pour.u += dt / 0.8; if(A.pour.u >= 1) A.pour = null; else busy = true; }
      if(A.grow){ A.grow.u += dt / 1.5; if(A.grow.u >= 1) A.grow = null; else busy = true; }
      paint(); if(busy && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) go(); }).observe(scene);

    function transfer(k){
      if(k !== st.n + 1 || st.grown) return; cue.hide(true); st.n = k; A.pip = { to: k, u: 0 }; tour.did('tube');
      var d = dilAt(k);
      cause.set([{ t: '1 mL into ' + st.into + ' mL', role: 'move' }, { t: st.into === 9 ? '1 in 10 each step' : '1 in 100 each step', role: 'step' }, { t: 'tube ' + pow(k) + ' holds ' + X.com(Math.max(1, concAt(k))) + ' per mL', role: 'tube' }]);
      say('Tube ' + pow(k) + ' made. ' + cause.text()); go(); sync(); refLater();
    }
    function spread(k){
      if(k > st.n || st.plates[k] || st.grown) return; cue.hide(true);
      st.plates[k] = makePlate(k, (st.seed + k * 7919) >>> 0); A.pour = { k: k, u: 0 }; tour.did('plate');
      cause.set([{ t: X.vol(st.mL) + ' of tube ' + pow(k), role: 'move' }, { t: 'about ' + X.com(Math.max(0, concAt(k) * st.mL)) + ' cells land on the agar', role: 'tube' }, { t: 'each one that grows makes a colony', role: 'col' }]);
      say(X.vol(st.mL) + ' from tube ' + pow(k) + ' spread on a plate. ' + cause.text()); go(); sync(); refLater();
    }
    function incubate(){
      if(st.grown) return; cue.hide(true); st.grown = true; A.grow = { u: 0 }; tour.did('grow'); go(); sync(); refLater();
      T.event('microbiology-tool-set', { tool: ID, what: 'incubate' });
      setTimeout(function(){ sayRow(); }, K.reduced() ? 0 : 900);
    }
    function platesOf(){
      if(st.tab === 'B'){ if(!st.rowCache) st.rowCache = rowB(); return st.rowCache; }
      if(st.tab === 'C') return [slipPlate()];
      return Object.keys(st.plates || {}).sort(function(a, b){ return a - b; }).map(function(k){ return st.plates[k]; });
    }
    function sayRow(again){
      var L = platesOf().filter(function(p){ return !p.lawn; }), ok = L.filter(function(p){ return X.verdict(p.n) === 'ok'; });
      if(!L.length){ cause.set([{ t: 'no plates yet', role: 'tube' }]); return; }
      if(!ok.length){
        var high = L.filter(function(p){ return X.verdict(p.n) === 'high'; }).length;
        /* the first tube is the thickest there is, so "plate a thicker tube" would be advice nobody can take:
           on a sample this thin the real answer is to pour the whole 1 mL (review 2026-12-28) */
        var lowest = Math.min.apply(null, L.map(function(p){ return p.k; }));
        var fix = high ? 'dilute further' : lowest > 1 ? 'plate a thicker tube' : st.mL === 1 ? 'too thin to count this way' : 'pour 1 mL instead';
        cause.set([{ t: L.length + (L.length === 1 ? ' plate' : ' plates'), role: 'tube' }, { t: high ? 'all over 300 or a lawn' : 'all under 30', role: 'no' }, { t: fix, role: 'col' }]);
        say(cause.text()); return;
      }
      /* two countable plates: the cause line says what the sum on the picture says (rule 14) */
      if(ok.length > 1){
        var sm = ok.reduce(function(a, p2){ return a + p2.n; }, 0), dn = ok.reduce(function(a, p2){ return a + p2.mL * dilAt(p2.k); }, 0);
        cause.set([{ t: ok.length + ' countable plates', role: 'col' },
          { t: '(' + ok.map(function(p2){ return p2.n; }).join(' + ') + ') ÷ (' + ok.map(function(p2){ return X.num(p2.mL, 1) + ' × ' + pow(p2.k); }).join(' + ') + ')', role: 'step' },
          { t: X.sciT(sm / dn) + ' CFU per mL', role: 'out' }]);
        cause.take('Both plates are inside 30 to 300, so neither is thrown away: the colonies are added and divided by the sample volume they stand for. The true number here is ' + X.sciT(st.conc) + ' per mL.');
        say(cause.text()); return;
      }
      var p = ok[0], v = X.cfu(p.n, dilAt(p.k), p.mL);
      cause.set([{ t: p.n + ' colonies on ' + pow(p.k), role: 'col' }, { t: '÷ (' + pow(p.k) + ' × ' + X.num(p.mL, 1) + ' mL)', role: 'step' }, { t: X.sciT(v) + ' CFU per mL', role: 'out' }]);
      cause.take((again ? 'Fresh plates from the same tubes: ' : '') + 'The cells land at random, so a repeat plate of a count this size lands between ' + X.spread(p.mean)[0] + ' and ' + X.spread(p.mean)[1] + '. The true number here is ' + X.sciT(st.conc) + ' per mL.');
      say(cause.text());
    }
    function slipWhy(){
      var S2 = X.SLIPS[st.slip], ratio = S2.ratio(), rep = X.cfu(st.n, Math.pow(10, -st.k), st.mL);
      cause.set([{ t: S2.name, role: 'no' }, { t: 'reported ' + X.sciT(rep), role: 'step' }, { t: X.num(ratio > 1 ? ratio : 1 / ratio, 1) + ' times too ' + (ratio > 1 ? 'high' : 'low'), role: 'out' }]);
      cause.take(S2.line);
    }

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || G.fs) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = o.bl || 'middle';
      if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.ink; c.fillText(t, x, y); }
    function wid(c, t, sz, w){ c.font = (w || 800) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }

    function room(c){
      var W = G.W, H = G.H, g = c.createLinearGradient(0, 0, 0, G.bench);
      g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, W, G.bench + 2);
      g = c.createLinearGradient(0, G.bench, 0, H); g.addColorStop(0, P.bench0); g.addColorStop(1, P.bench1); c.fillStyle = g; c.fillRect(0, G.bench, W, H - G.bench);
      c.globalAlpha = 0.5; c.fillStyle = P.bench2; c.fillRect(0, G.bench, W, 2);
      var r = M.rng(9); c.lineWidth = 1; c.strokeStyle = P.bench2;
      for(var i = 0; i < 6; i++){ c.globalAlpha = 0.09 + r() * 0.08; var y = G.bench + 7 + r() * (H - G.bench - 9); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 10, W * 0.65, y + (r() - 0.5) * 10, W, y); c.stroke(); }
      c.globalAlpha = 1;
    }
    /* the rack the tubes stand in */
    function rack(c){
      var x = Math.max(2, G.x0 - G.cw * 0.5), w = Math.min(G.W - x - 2, G.cw * G.cols), y = G.rackY - G.th * 0.3, h = G.th * 0.3 + 11, k;
      c.globalAlpha = 0.2; c.fillStyle = P.bench2; rr(c, x + 3, y + 5, w, h, 6); c.fill(); c.globalAlpha = 1;
      var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, P.rack0); g.addColorStop(0.55, P.rack1); g.addColorStop(1, P.rack0);
      c.fillStyle = g; rr(c, x, y, w, h, 6); c.fill();
      c.globalAlpha = 0.5; c.fillStyle = P.bench2; c.fillRect(x, y + h - 3.5, w, 3.5);           // the rack's foot on the bench
      c.globalAlpha = 0.28; c.fillStyle = '#0B1B33'; c.fillRect(x, y, w, 3); c.globalAlpha = 1;  // the lip the tubes drop through
      for(k = 0; k < G.cols; k++){ c.beginPath(); c.ellipse(colX(k), y + 2.5, G.tw * 0.62, G.tw * 0.2, 0, 0, 7); c.fillStyle = '#0B1B33'; c.globalAlpha = 0.3; c.fill(); }
      c.globalAlpha = 1;
    }
    /* a glass tube; fill 0..1 is how cloudy the broth in it is */
    function tube(c, x, bot, h, w, cloud, lit){   // lit: 'ok' rings it teal, 'bad' rings it red
      var top = bot - h, r = w / 2, lv = top + h * 0.3;
      c.save(); c.beginPath(); c.moveTo(x - r, top); c.lineTo(x - r, bot - r); c.arc(x, bot - r, r, Math.PI, 0, true); c.lineTo(x + r, top); c.closePath();
      c.fillStyle = P.glass; c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; c.clip();
      if(cloud != null){
        c.fillStyle = P.broth; c.globalAlpha = clamp(0.1 + cloud * 0.85, 0.1, 0.95); c.fillRect(x - r, lv, w, bot - lv); c.globalAlpha = 1;
        c.fillStyle = P.halo; c.globalAlpha = 0.5; c.fillRect(x - r, lv, w, 2); c.globalAlpha = 1;
      }
      c.restore();
      c.beginPath(); c.moveTo(x - r, top); c.lineTo(x - r, bot - r); c.arc(x, bot - r, r, Math.PI, 0, true); c.lineTo(x + r, top);
      c.lineWidth = lit ? 2.6 : 1.6; c.strokeStyle = lit === 'bad' ? P.high : lit === 'ok' ? P.ok : P.rim; c.stroke();
      c.globalAlpha = 0.55; c.lineWidth = Math.max(1.5, w * 0.14); c.lineCap = 'round'; c.strokeStyle = '#fff';
      c.beginPath(); c.moveTo(x - r * 0.45, top + h * 0.42); c.lineTo(x - r * 0.45, bot - h * 0.14); c.stroke(); c.globalAlpha = 1; c.lineWidth = 1;
    }
    /* the sample bottle */
    function bottle(c, x, bot, h){
      var w = h * 0.52, r = w / 2, top = bot - h, nk = top + h * 0.2, sm = X.sampleById(st.sample);
      c.beginPath(); c.moveTo(x - w * 0.17, top); c.lineTo(x - w * 0.17, nk - h * 0.05); c.lineTo(x - r, nk + h * 0.06); c.lineTo(x - r, bot - 3); c.quadraticCurveTo(x - r, bot, x - r + 3, bot);
      c.lineTo(x + r - 3, bot); c.quadraticCurveTo(x + r, bot, x + r, bot - 3); c.lineTo(x + r, nk + h * 0.06); c.lineTo(x + w * 0.17, nk - h * 0.05); c.lineTo(x + w * 0.17, top); c.closePath();
      c.save(); c.clip(); var lv = nk + h * 0.14;
      c.fillStyle = { cloudy: P.broth, white: '#F4F1E8', green: '#72A24B', brown: '#9A7340' }[sm.look] || P.broth; c.globalAlpha = 0.9; c.fillRect(x - r, lv, w, bot - lv); c.globalAlpha = 1;
      c.fillStyle = P.glass; c.globalAlpha = 0.4; c.fillRect(x - r, top, w, lv - top); c.globalAlpha = 1; c.restore();
      c.lineWidth = 1.8; c.strokeStyle = P.rim; c.stroke();
      c.fillStyle = P.card; rr(c, x - r * 0.78, bot - h * 0.42, r * 1.56, h * 0.2, 2); c.fill(); c.lineWidth = 1; c.strokeStyle = P.rack1; c.stroke();
      var fs = Math.min(G.fs - 1.5, r * 0.72); txt(c, x, bot - h * 0.32, sm.short, { s: fs, w: 900, fg: P.mut });
    }
    /* an agar plate seen from above, with its colonies */
    function dish(c, x, y, R, p, grow){
      c.beginPath(); c.ellipse(x, y + R * 0.1, R * 1.02, R * 1.02, 0, 0, 7); c.fillStyle = 'rgba(11,27,51,.22)'; c.fill();
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = P.agar; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.agarRim; c.stroke();
      if(p){
        if(p.lawn && grow > 0){ c.save(); c.beginPath(); c.arc(x, y, R * 0.95, 0, 7); c.clip(); c.globalAlpha = grow; c.fillStyle = '#CFC7A0'; c.fillRect(x - R, y - R, 2 * R, 2 * R);
            for(var q = 0; q < 70; q++){ var rr2 = M.rng(q + 3); c.globalAlpha = 0.5 * grow; c.beginPath(); c.arc(x + (rr2() - 0.5) * 1.8 * R, y + (rr2() - 0.5) * 1.8 * R, R * 0.16, 0, 7); c.fillStyle = '#F2EBCC'; c.fill();
              c.globalAlpha = 0.3 * grow; c.lineWidth = 1; c.strokeStyle = '#A8996A'; c.stroke(); }
            c.restore(); c.globalAlpha = 1; }
        else p.pts.forEach(function(pt, i){
          var u = clamp(grow * 1.35 - i / Math.max(1, p.pts.length) * 0.35, 0, 1); if(u <= 0) return;
          var rad = R * 0.055 * pt[2] * ease(u) * (p.pts.length > 220 ? 0.8 : 1);
          c.beginPath(); c.arc(x + pt[0] * R * 0.88, y + pt[1] * R * 0.88, rad, 0, 7); c.fillStyle = '#F6F2E2'; c.fill();
          c.lineWidth = Math.max(0.5, rad * 0.3); c.strokeStyle = '#B9A86E'; c.stroke();
        });
      }
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = P.lid; c.fill();
      c.beginPath(); c.arc(x - R * 0.3, y - R * 0.34, R * 0.42, Math.PI * 0.9, Math.PI * 1.75); c.lineWidth = Math.max(1.4, R * 0.1); c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); c.lineWidth = 1;
    }
    /* the rest of the bench, so it is a bench and not an empty band */
    function benchKit(c){
      var R = G.pr * 0.92, x = G.W - R - (G.nar ? 11 : 22), y = G.H - R - (G.nar ? 22 : 28), i;
      if(G.tab === 'B' || R < 15) return;
      for(i = 2; i >= 0; i--){                                   // a stack of fresh plates waiting
        var yy = y - i * Math.max(3, R * 0.14);
        c.beginPath(); c.ellipse(x, yy + R * 0.1, R * 0.98, R * 0.98, 0, 0, 7); c.fillStyle = 'rgba(11,27,51,.16)'; c.fill();
        c.beginPath(); c.arc(x, yy, R * 0.95, 0, 7); c.fillStyle = P.agar; c.fill(); c.lineWidth = 1.5; c.strokeStyle = P.agarRim; c.stroke();
        c.beginPath(); c.arc(x, yy, R * 0.95, 0, 7); c.fillStyle = P.lid; c.fill();
      }
      if(G.cw > 48) txt(c, x, y + R + (G.nar ? 11 : 13), 'fresh plates', { s: G.fs - 1.5, w: 700, fg: P.mut, halo: true });
    }
    /* While a question is open the picture shows the counts and nothing that would answer it: no ring round the
       countable plate, no verdict word and no sum. The slip problem is the exception, because the number it prints is
       the wrong one the question itself quotes. */
    function told(){ return !S.q || S.q.done || S.q.p.type === 'slip'; }
    function verdictCol(v){ return v === 'ok' ? P.ok : v === 'high' ? P.high : P.low; }
    function verdictWord(p){ return p.lawn ? 'a lawn' : p.n > X.HI ? 'too many' : p.n < X.LO ? 'too few' : 'count it'; }

    function paint(){
      if(!G) return; var c = cx, i, k; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H);
      room(c);
      var B = G.tab === 'B', CC = G.tab === 'C';
      var rowPlates = B ? platesOf() : null, grow = A.grow ? ease(A.grow.u) : 1;
      rack(c);
      if(!B) bottle(c, G.sx / 2 + 3, G.rackY + 5, Math.min(G.th * 1.12, (G.sx - 10) / 0.52));

      /* ---- the tubes */
      if(B) rowPlates.forEach(function(p2, i2){ tube(c, colX(i2), G.rackY, G.th, G.tw, cloudOf(st.conc * Math.pow(10, -p2.k)), null); });
      else for(k = 1; k <= G.cols; k++){
        var made = CC ? k <= st.k : k <= st.n, moving = A.pip && A.pip.to === k, x = colX(k - 1);
        var cl = made ? cloudOf(concAt2(k)) : null;
        if(moving) cl = cl * ease(seg(A.pip.u, 0.45, 0.85));
        tube(c, x, G.rackY, G.th, G.tw, made ? cl : null, CC && k === slipTube() ? 'bad' : null);
        txt(c, x, G.rackY + (G.nar ? 11 : 13), made ? pow(k) : '', { s: G.fs, fg: made ? P.ink : P.mut, halo: true });
      }
      /* the pipette on its way */
      if(A.pip && !B){
        var u = A.pip.u, fromX = A.pip.to === 1 ? G.sx / 2 + 4 : colX(A.pip.to - 2), toX = colX(A.pip.to - 1);
        var px = mix(fromX, toX, ease(seg(u, 0.05, 0.45))), lift = Math.sin(clamp(u / 0.5, 0, 1) * Math.PI) * G.th * 0.3;
        pipette(c, px, G.rackY - G.th - 8 - lift, G.th * 0.62, seg(u, 0.1, 0.4), seg(u, 0.45, 0.6));
        if(u > 0.45 && u < 0.9){ var dy = seg(u, 0.45, 0.8); c.beginPath(); c.arc(px, G.rackY - G.th - 4 + dy * G.th * 0.7, Math.max(2, G.tw * 0.16), 0, 7); c.fillStyle = P.broth; c.fill(); }
      }

      /* an empty slot under every tube you could plate from: a dashed ring that says where to tap */
      if(!B && !CC && !st.grown) for(k = 1; k <= st.n; k++) if(!st.plates[k]){
        var ex = colX(k - 1); c.save(); c.setLineDash([6, 5]); c.lineWidth = 2; c.strokeStyle = P.ok; c.globalAlpha = 0.55;
        c.beginPath(); c.arc(ex, G.py, G.pr, 0, 7); c.stroke(); c.restore();
        if(G.pr > 22) txt(c, ex, G.py, 'spread', { s: G.fs - 1, w: 800, fg: P.ok });
      }
      /* the rest of the bench first, so the stack of fresh plates stands behind the row: drawn after it, the stack
         covered the last plate's count and its verdict word at 768, 1024 and 1440 (review 2026-12-28) */
      benchKit(c);
      /* ---- the plates: each one drawn in its own slot, labelled with its own tube */
      var row = B ? rowPlates : CC ? [slipPlate()] : [];
      if(!B && !CC) for(k = 1; k <= G.cols; k++) if(st.plates[k]) row.push(st.plates[k]);
      row.forEach(function(p, i){
        var col = B ? i : CC ? st.k - 1 : p.k - 1, x2 = colX(col), gw = B || CC ? grow : (st.grown ? grow : 0), pr = G.pr;
        if(A.pour && A.pour.k === p.k) pr = G.pr * (0.6 + 0.4 * ease(A.pour.u));
        dish(c, x2, G.py, pr, p, gw);
        if(gw > 0.55){
          var v = p.lawn ? 'high' : X.verdict(p.n), sh = told(), cl2 = sh ? verdictCol(v) : P.ink;
          txt(c, x2, G.py + G.pr + (G.nar ? 11 : 13), p.lawn ? '—' : String(p.n), { s: G.fs + 2.5, w: 900, fg: cl2, halo: true });
          if(sh && (G.cw > 54 || v === 'ok')) txt(c, x2, G.py + G.pr + (G.nar ? 23 : 27), verdictWord(p), { s: G.fs - 1.5, w: 700, fg: cl2, halo: true });
          else if(!sh && p.lawn) txt(c, x2, G.py + G.pr + (G.nar ? 23 : 27), 'a lawn', { s: G.fs - 1.5, w: 700, fg: P.mut, halo: true });
          if(sh && v === 'ok'){ c.beginPath(); c.arc(x2, G.py, pr + 3.5, 0, 7); c.lineWidth = 3; c.strokeStyle = P.ok; c.stroke(); c.lineWidth = 1; }
        }
        if(B) txt(c, x2, G.rackY + (G.nar ? 11 : 13), pow(p.k), { s: G.fs, fg: P.ink, halo: true });
      });
      /* the band that says what countable means, on the row tab */
      if(B){
        var ys = G.rackY - G.th - (G.nar ? 12 : 16);
        txt(c, G.W / 2, ys, 'One plate from every tube. Count the one with 30 to 300 colonies.', { s: G.fs, w: 700, fg: P.mut, halo: true });
      }
      /* ---- the sum under the countable plate */
      sumLine(c);
      if(CC) slipPanel(c);
    }
    function concAt2(k){ return (G && G.tab === 'C' ? realConc() : st.conc) * dilAt(k); }
    function pipette(c, x, y, h, fill, empty){
      var w = Math.max(5, h * 0.12);
      c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x - w / 2, y - h * 0.26); c.lineTo(x - w * 0.14, y); c.lineTo(x + w * 0.14, y); c.lineTo(x + w / 2, y - h * 0.26); c.lineTo(x + w / 2, y - h); c.closePath();
      c.fillStyle = P.glass; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.5; c.strokeStyle = P.rim; c.stroke();
      var lv = clamp(fill - empty, 0, 1);
      if(lv > 0.02){ c.save(); c.beginPath(); c.moveTo(x - w / 2, y - h * 0.9); c.lineTo(x - w / 2, y - h * 0.26); c.lineTo(x - w * 0.14, y); c.lineTo(x + w * 0.14, y); c.lineTo(x + w / 2, y - h * 0.26); c.lineTo(x + w / 2, y - h * 0.9); c.closePath(); c.clip();
        c.fillStyle = P.broth; c.fillRect(x - w, y - h * 0.9 * lv, 2 * w, h); c.restore(); }
      c.fillStyle = '#B4442F'; rr(c, x - w * 0.62, y - h - h * 0.17, w * 1.24, h * 0.2, 3); c.fill();
    }
    function sumLine(c){
      var L = (G.tab === 'C' ? [slipPlate()] : platesOf()).filter(function(p){ return p && !p.lawn && (G.tab !== 'A' || st.grown); });
      var ok = L.filter(function(p){ return X.verdict(p.n) === 'ok'; });
      if(!ok.length || !told()) return;
      var dOf = function(p){ return G.tab === 'C' ? Math.pow(10, -p.k) : dilAt(p.k); }, t;
      if(ok.length > 1){
        var sum = ok.reduce(function(a, p){ return a + p.n; }, 0), den = ok.reduce(function(a, p){ return a + p.mL * dOf(p); }, 0);
        t = '(' + ok.map(function(p){ return p.n; }).join(' + ') + ') ÷ (' + ok.map(function(p){ return X.num(p.mL, 1) + ' × ' + pow(p.k); }).join(' + ') + ') = ' + X.sciT(sum / den) + ' CFU per mL';
      } else {
        var p = ok[0], v = X.cfu(p.n, dOf(p), p.mL);
        t = (G.tab === 'C' ? 'reported: ' : '') + p.n + ' ÷ (' + pow(p.k) + ' × ' + X.num(p.mL, 1) + ' mL) = ' + X.sciT(v) + ' CFU per mL';
      }
      var fs = G.fs + (G.nar ? 1 : 3); while(wid(c, t, fs, 900) > G.W - 18 && fs > 10) fs -= 0.5;
      var w = wid(c, t, fs, 900) + 20, h = fs + 12, mid = ok.length === 1 ? clamp(colX(ok[0].k - (G.tab === 'B' ? 1 : 1)), w / 2 + 6, G.W - w / 2 - 6) : G.W / 2;
      var x = mid - w / 2, y = G.sumY - h / 2;
      c.fillStyle = P.card; c.globalAlpha = 0.93; rr(c, x, y, w, h, h / 2); c.fill(); c.globalAlpha = 1; c.lineWidth = 1.6; c.strokeStyle = G.tab === 'C' ? P.high : P.ok; c.stroke();
      txt(c, mid, G.sumY, t, { s: fs, w: 900, fg: G.tab === 'C' ? P.high : P.ink });
    }

    /* ---- tab C: the right row and the slipped row, side by side in numbers */
    function realConc(){ return X.cfu(st.n, Math.pow(10, -st.k), st.mL) / X.SLIPS[st.slip].ratio(); }
    function slipTube(){ return st.slip === 'skip' ? st.k - 1 : st.k; }
    function slipPlate(){
      if(!st.cache || st.cache.k !== st.k || st.cache.n !== st.n || st.cache.mL !== st.mL)
        st.cache = { k: st.k, n: st.n, mL: st.mL, p: (function(){ var r = M.rng(7311), pts = [], i; for(i = 0; i < st.n; i++){ var a = r() * 6.283, rad = Math.sqrt(r()) * 0.93; pts.push([Math.cos(a) * rad, Math.sin(a) * rad, 0.7 + r() * 0.6]); } return { k: st.k, n: st.n, mean: st.n, mL: st.mL, pts: pts, lawn: false }; })() };
      return st.cache.p;
    }
    function slipPanel(c){
      var S2 = X.SLIPS[st.slip], ratio = S2.ratio(), rep = X.cfu(st.n, Math.pow(10, -st.k), st.mL), real = rep / ratio;
      var rows = [['Reported', X.sciT(rep), P.high], ['Really there', X.sciT(real), P.ok]];
      var fs = G.nar ? 12 : 14, w = Math.max(wid(c, 'Really there', fs, 800) + wid(c, X.sciT(real), fs + 1, 900) + 34, G.nar ? 148 : 190), h = rows.length * (fs + 13) + 12;
      var x = G.W - w - (G.nar ? 7 : 14), y = G.nar ? 8 : 12;
      c.fillStyle = P.card; c.globalAlpha = 0.95; rr(c, x, y, w, h, 10); c.fill(); c.globalAlpha = 1; c.lineWidth = 1.4; c.strokeStyle = P.rack1; c.stroke();
      rows.forEach(function(r2, i){ var yy = y + 12 + i * (fs + 13);
        txt(c, x + 11, yy, r2[0], { s: fs - 1, w: 700, al: 'left', fg: P.mut }); txt(c, x + w - 11, yy, r2[1], { s: fs + 1, w: 900, al: 'right', fg: r2[2] }); });
      txt(c, (G.nar ? 8 : 16), G.nar ? 14 : 18, 'Tube ' + pow(slipTube()) + ' is where it went wrong', { s: G.fs, w: 800, al: 'left', fg: P.high, halo: true });
    }

    /* ================================================================ the cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'mbi-plate-t', text: 'Tap the first tube', side: 'right', at: function(){ return G ? [colX(0), G.rackY - G.th * 0.5] : [0, 0]; } });
    var tour = K.tour({ key: 'mbi-plate', label: 'Show me how', steps: [
      { id: 'tube', text: 'Tap the next tube to move 1 mL into it. Each tube is ten times thinner than the one before.', target: function(){ return tubeTaps[Math.min(st.n, MAXK - 1)].el; } },
      { id: 'plate', text: 'Tap a plate under a tube you have made to spread 0.1 mL on it, then press Incubate overnight.', target: function(){ return bGrow.hidden ? scene : bGrow; } },
      { id: 'knob', text: 'In “How many are there”, drag the knob: the countable plate moves one tube for every ten times more cells.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }

    var ref = el('div', 'pc-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      var fm = '<p><b>CFU per mL = colonies ÷ (dilution × mL put on the plate)</b></p><p>A colony-forming unit is a cell, or a clump of cells, that grows into one colony. Two cells stuck together make one colony, so a plate count is a count of units, not of cells, and it is always a little short.</p>';
      if(S.q){ ref.innerHTML = fm + '<p>Only a plate with 30 to 300 colonies is counted. With fewer, chance moves the answer too much; with more, the colonies merge.</p>'; return; }
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Working back</h3>' + fm +
        '<p>Each 1 mL into 9 mL step makes 10 mL in the tube, so it is a dilution of 1 in 10, not 1 in 9. 1 mL into 99 mL is 1 in 100.</p>' +
        '<h3 class="ls-title-l">Which plates count</h3>' +
        T.dataTable(['Colonies on the plate', 'What to do'], [['More than 300', 'Too many. They merge and hold each other back, so the count comes out low. Use a thinner tube.'], ['30 to 300', 'Count it.'], ['Fewer than 30', 'Too few. A handful of cells either way moves the answer a lot.']], 'The countable range') +
        '<p>The range used here is 30 to 300, as in the notes and in OpenStax <i>Microbiology</i> 9.1. Food laboratories following the FDA <i>Bacteriological Analytical Manual</i> chapter 3 (the conventional plate count, AOAC 966.23) count 25 to 250 instead. Pour plates and membrane filters have ranges of their own. The number matters less than the reason: both ends are there to keep chance and crowding out of the answer.</p>' +
        '<h3 class="ls-title-l">More than one countable plate</h3><p>Nothing is thrown away. Add the colonies on every countable plate and divide by the volume of the original sample those plates stand for:</p>' +
        '<p><b>CFU per mL = sum of the colonies ÷ sum of (mL on each plate × that plate\u2019s dilution)</b></p>' +
        '<p>This is the weighted mean of BAM chapter 3, D-1. Its own worked example: 232 and 244 colonies on two 1 mL plates at 10\u207B\u00B2 and 33 and 28 on two at 10\u207B\u00B3 give 537 ÷ 0.022 = 24,409, reported as 24,000. (It keeps the plate of 28 because its range starts at 25.)</p>' +
        '<h3 class="ls-title-l">Why the counts jump about</h3><p>Cells land on the plate independently, so a repeat plate from the same tube gives a different number. The tool draws every count that way. A plate with 150 colonies comes back between ' + X.spread(150)[0] + ' and ' + X.spread(150)[1] + ' nineteen times in twenty, which moves the answer by about a sixth; a plate with 4 comes back between ' + X.spread(4)[0] + ' and ' + X.spread(4)[1] + ', which can be twice the answer or none of it. That is why 4 is not counted and 150 is.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Every cell here grows into exactly one colony, and no colony is missed, so the number the tool calls the truth is the number of colony-forming units, not of cells. Real samples hold cells that will not grow on an ordinary plate, often most of them in soil and sea water.</p>' +
        '<p>The sample itself is drawn at random inside a sourced range each time you pick it:</p><ul>' + X.SAMPLES.map(function(x){ return '<li><b>' + T.esc(x.name) + ':</b> ' + x.note + '</li>'; }).join('') + '</ul>' +
        '<p>Mixing is taken to be perfect except in “A slip at the bench”, where every slip is exact volume arithmetic: 0.1 mL into 9 mL really is 1 in 91.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    function setTab(v){
      cue.hide(false); st = TB[v]; tabs.value(v); head.purpose(PURP[v]); paintCtl();
      if(v === 'B'){ st.rowCache = null; A.grow = { u: 0 }; }
      /* coming back to the bench, the cause line says what the bench says: "nothing diluted yet" only when
         nothing has been plated, never over a row of grown plates (review 2026-12-28) */
      if(v === 'C') slipWhy();
      else if(v === 'B') sayRow();
      else if(st.grown && platesOf().length) sayRow();
      else cause.set([{ t: 'nothing diluted yet', role: 'tube' }, { t: 'tap the first tube', role: 'step' }]);
      layout(true); go(); say(PURP[v]); refLater();
      if(v === 'A') cue.show();
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'pc-q'), det = el('div', 'ls-drill-det'), pick = null, EXT = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999); var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    /* the picture shows the problem: the same bench, the problem's own plates on it */
    function stageFor(p){
      if(p.type === 'slip') return { tab: 'C', slip: p.slip, k: p.k, mL: p.mL, n: p.n, conc: p.key };
      if(p.type === 'pick' || p.type === 'pool'){
        var rows = p.type === 'pick' ? p.plates : p.plates, o = { tab: 'B', conc: p.conc, mL: p.mL, seed: 1, rowCache: null, fixed: true };
        o.rowCache = (p.type === 'pick' ? rows.map(function(x){ return seeded(x.k, x.n, p.mL); }) : rows.map(function(x){ return seeded(x.k, x.n, x.mL); }));
        return o;
      }
      var q = { tab: 'A', conc: p.conc || 1, mL: p.mL, into: 9, n: p.type === 'design' ? 0 : (p.k || 0), grown: p.type !== 'design', plates: {}, seed: 1, sample: p.sample || 'culture' };
      (p.plates || []).forEach(function(x){ q.plates[x.k] = seeded(x.k, x.n, x.mL); });
      return q;
    }
    function seeded(k, n, mL){ var r = M.rng(k * 9311 + n), pts = [], i, m = Math.min(n, 420); for(i = 0; i < m; i++){ var a = r() * 6.283, rad = Math.sqrt(r()) * 0.93; pts.push([Math.cos(a) * rad, Math.sin(a) * rad, 0.7 + r() * 0.6]); } return { k: k, n: n, mean: n, mL: mL, pts: pts, lawn: n == null || n > 2500, grow: 1 }; }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0], U = p.unit || '';
      st = q.st || (q.st = stageFor(p));
      s.done(false, 'quiz'); s.root.classList.remove('pc-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'pc-form'), msg = el('div', 'pc-msg'), sol = el('ol', 'pc-sol'), act = el('div', 'pc-act'), inp = null, opts = [], chk = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'pc-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){ var b = el('button', 'pc-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b); });
        form.appendChild(ol);
      } else {
        var row = el('label', 'pc-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer, in ' + U + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri pc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      layout(true);
      function answer(a, b){
        var v = X.grade(p, a); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){ b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.'); }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true'); inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done || !inp) return; var r = inp.value.trim() ? window.MbiGrade.readNumber(inp.value) : null; answer({ v: r ? r.value : null, unit: r ? r.unit : '' }); });
      function finish(sh){
        q.done = true; s.root.classList.add('pc-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = p.type === 'design' ? String(p.key) : X.sciT(p.key); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + (p.type === 'design' ? p.key + ' ' + U : X.sciT(p.key) + ' ' + U) + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'pc-again', function(){ var sd = q.seed; S.q = Z.cur = { p: p, seed: sd, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'pc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record(ID, [{ id: ID + ':' + p.type + (p.answer ? '-' + p.answer : '') + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice, level: p.level, diff: p.level === 'analyze' ? 3 : 2, group: p.type }]);
        T.event('microbiology-drill-check', { tool: ID, type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        if(p.type === 'design'){ st.n = p.key; st.grown = true; st.plates = {}; st.plates[p.key] = seeded(p.key, Math.round(X.expect(p.conc, Math.pow(10, -p.key), p.mL)), p.mL); }
        layout(true); refHtml();
        if(!K.reduced() && cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 300);
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){}
      if(window.innerWidth < 1000 && stage.scrollIntoView) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, why, ctl].forEach(function(x){ x.hidden = quiz; }); }
    function goMode(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      if(S.mode === 'explore' && quiz) EXT = st;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; s.root.classList.remove('pc-done'); st = EXT || TB.A; paintCtl(); layout(true); cue.show(); }
      refHtml(); if(user) T.event('microbiology-tool-mode', { tool: ID, mode: m });
    }

    /* ---- the spoken picture */
    function aria(){
      var t;
      if(G && G.tab === 'B'){
        var L = platesOf(); t = 'A row of eight plates, one from each tube of a dilution series, with ' + X.sciSay(st.conc) + ' CFU per millilitre in the sample. ' +
          L.map(function(p){ return pow(p.k) + ': ' + (p.lawn ? 'a lawn' : p.n + ' colonies'); }).join(', ') + '.';
      } else if(G && G.tab === 'C'){
        t = 'A dilution series on a bench with ' + st.k + ' tubes and one plate of ' + st.n + ' colonies. ' + X.SLIPS[st.slip].name + '.';
      } else {
        var P2 = platesOf();
        t = 'A bench with a sample bottle, ' + (st.n || 'no') + ' dilution ' + (st.n === 1 ? 'tube' : 'tubes') + ' and ' + (P2.length || 'no') + ' ' + (P2.length === 1 ? 'plate' : 'plates') + '. ' +
          (st.grown ? P2.map(function(p){ return pow(p.k) + ': ' + (p.lawn ? 'a lawn' : p.n + ' colonies'); }).join(', ') + '.' : P2.length ? 'Not incubated yet.' : 'Tap the first tube to start.');
      }
      cv.setAttribute('aria-label', t);
    }
    var paint0 = paint;
    paint = function(){ paint0(); aria(); };

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pc-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) goMode(v, true); } });

    paintCtl(); refHtml(); layout(true);
    cause.set([{ t: 'nothing diluted yet', role: 'tube' }, { t: 'tap the first tube', role: 'step' }]);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } EXT = st; s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) goMode('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ layout(true); }, 60); });
    var mo = new MutationObserver(function(){ layout(true); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    /* read by the checks, never by the page */
    window.__pc = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cause: function(){ return cause.text(); },
      plates: function(){ return platesOf(); }, tap: function(k){ transfer(k); }, spread: function(k){ spread(k); }, grow: function(){ incubate(); },
      tab: function(v){ setTab(v); }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
  var SHORT = { tenth: '0.1 mL, not 1 mL', bigTube: '99 mL bottle', whole: '1 mL spread, 0.1 mL used', skip: 'skipped a tube' };
})();
