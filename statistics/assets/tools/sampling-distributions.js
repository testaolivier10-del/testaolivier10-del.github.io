/* Sampling distributions, tools v2 (docs/tools-v2-stat-sampling-distributions-brief.md; the standard:
   docs/tools-v2-standard.md), on the shared kit (assets/course/tool-kit2.js) through the course adapter
   ApStatTools.studioKit2. The course's flagship tool (docs/apstat-spec.md section 6). OWNED BY THIS TOOL ONLY.
   The model is ApStatMath.samplingDistributions (statistics/assets/tools/math/sampling-distributions.js);
   distributions come from ApStatDist, math text from ApStatTex. Styles: sampling-distributions.css.

   EXPLORE (free play, nothing graded, no side panel): three tabs (Sample means, Sample proportions, Differences),
   each one picture in three bands on ONE x scale, one colour each everywhere:
     Population (blue)   a glass tank of tickets whose columns are the population's histogram, or a jar of marbles
                         with exactly p of them blue; two of them for a difference; "Draw your own" lets the student
                         drag the tank's columns (arrow keys too)
     One sample (orange) Take 1: n values fly out of the population onto the tray at their values; its statistic is
                         marked, then drops as a ball onto the pile
     The pile (green)    every statistic so far, dots while every column fits and bars of the same height after;
                         the formula's normal model after 100 samples; the true value's blue line runs through it
   Main control: Take 1 sample; then the n knob in the sample band's header (a change starts the pile again);
   +100 and +1,000 pour the pile (each ball counted when it lands). Every number on screen is read from the pile and
   the sample as drawn in that frame.
   TEST YOURSELF (unchanged): the drill (mean, prop, diff, shape, estimator) with its stage figure, records
   sampling-distributions:<context>:<step>; ?seed= and #quiz open it. */
(function(){
  'use strict';
  var T = window.ApStatTools, M = window.ApStatMath, P = window.ApStatPlot, X = window.ApStatTex;
  if(!T || !M || !M.samplingDistributions) return;
  var S = M.samplingDistributions, esc = T.esc, SLUG = 'sampling-distributions';
  function Dd(){ return window.ApStatDist; }
  function tr(t){ return X ? X.render(t) : t; }
  function th(s){ return X ? X.html(s) : s; }
  function F(x, d){ return T.F(x, d == null ? 2 : d); }
  function big(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ========================================================= EXPLORE (tools v2) */
  var NSV = 'http://www.w3.org/2000/svg';
  var NS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];
  var NP = [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500];
  var ND = [2, 3, 5, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function n1(v){ return Math.round(v * 10) / 10; }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function mk(tag, cls, attrs, parent){ var e = document.createElementNS(NSV, tag); if(cls) e.setAttribute('class', cls); if(attrs) for(var k in attrs) e.setAttribute(k, typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, attrs){ for(var k in attrs){ var v = typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]; if(e.getAttribute(k) !== v) e.setAttribute(k, v); } }
  function txt(e, s){ if(e.textContent !== s) e.textContent = s; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function easeIO(k){ return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function easeIn(k){ return k * k; }
  var mctx = null, mCache = {}, FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';
  function tw(s, px, wt){
    var k = (wt || 800) + '|' + px + '|' + s;
    if(mCache[k] != null) return mCache[k];
    if(!mctx){ var c = document.createElement('canvas'); mctx = c.getContext('2d'); }
    mctx.font = (wt || 800) + ' ' + px + 'px ' + FONT;
    return (mCache[k] = mctx.measureText(s).width);
  }
  function srng(seed){ var s = seed >>> 0 || 1; return function(){ s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function explore(host, data){
    var K = window.LevlKit2, SD = S;
    /* the setups: one tab each (means, proportions, differences) */
    var leftSkew = SD.shapeWeights({ dist: 'gamma', k: 2.2, theta: 10 }, 0, 5, 20).reverse().map(function(w){ return Math.max(w, 0.002); });
    var SET = {
      mean: ['commute', 'wait', 'geyser', 'heights'].filter(function(id){ return SD.POPS[id]; }).map(function(id){ var d = SD.POPS[id]; return { id: id, label: d.name + ' (' + d.shapeWord.replace('approximately ', '') + ')', short: { commute: 'Skewed', wait: 'Uniform', geyser: 'Bimodal', heights: 'Normal' }[id], def: d }; }),
      prop: ['lefties', 'bond'].filter(function(id){ return SD.POPS[id]; }).map(function(id){ var d = SD.POPS[id]; return { id: id, label: d.name + ' (p = ' + T.F(d.p, 2) + ')', short: d.name, def: d }; }),
      diff: [
        { id: 'two-mean', label: 'Commutes in two cities', short: 'Two cities', kind: 'mean', names: ['City A', 'City B'], defs: [SD.POPS.commute, { id: 'commuteB', kind: 'mean', name: 'City B commutes', what: 'commute time', unit: 'minutes', who: 'workers', lo: 0, width: 5, bins: 18, shape: { dist: 'gamma', k: 4, theta: 4.5 } }] },
        { id: 'two-prop', label: 'Bond support in two towns', short: 'Two towns', kind: 'prop', names: ['Town A', 'Town B'], defs: [SD.POPS.bond, { id: 'bondB', kind: 'prop', p: 0.40, what: 'support the bond', who: 'voters', name: 'Town B' }] }
      ]
    };
    SET.mean.push({ id: 'draw', label: 'Draw your own', short: 'Your own', draw: true, def: { id: 'draw', kind: 'mean', name: 'Your population', what: 'value', whats: 'values', unit: '', lo: 0, width: 5, weights: leftSkew.slice(), shapeWord: 'drawn by you' } });
    var S2 = { tab: 'mean', cur: { mean: SET.mean[0], prop: SET.prop[0], diff: SET.diff[0] }, nIdx: { mean: 7, prop: 6, diff: 6 }, pops: [], stats: [], counts: null, drawnN: 0,
      sample: null, phase: 'idle', run: null, mode: 'explore', said: {}, ran: false };
    var seed = 20000 + Math.floor(Math.random() * 79999), rng = M.rng(seed);
    function calm(){ return K.reduced() || !window.requestAnimationFrame; }
    function setup(){ return S2.cur[S2.tab]; }
    function isDiff(){ return S2.tab === 'diff'; }
    function kind(){ return isDiff() ? setup().kind : S2.tab; }
    function nList(){ return isDiff() ? ND : S2.tab === 'prop' ? NP : NS; }
    function n(){ return nList()[S2.nIdx[S2.tab]]; }
    function statSym(){ return isDiff() ? (kind() === 'prop' ? 'p̂₁ − p̂₂' : 'x̄₁ − x̄₂') : kind() === 'prop' ? 'p̂' : 'x̄'; }
    function parSym(){ return isDiff() ? (kind() === 'prop' ? 'p₁ − p₂' : 'μ₁ − μ₂') : kind() === 'prop' ? 'p' : 'μ'; }
    function dec(){ return kind() === 'prop' ? 3 : 2; }
    function vF(v, d){ return T.F(v, d == null ? dec() : d); }
    function theo(){
      var ts = S2.pops.map(function(p){ return SD.theory(p, n()); });
      return isDiff() ? SD.theoryDiff(ts[0], ts[1]) : ts[0];
    }
    function makePops(){
      var s = setup();
      S2.pops = isDiff() ? s.defs.map(function(d){ return SD.population(d); }) : [SD.population(s.def)];
    }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'sd2');
    var tabs = K.tabs({ label: 'What to sample', items: [{ value: 'mean', label: 'Sample means', short: 'Means' }, { value: 'prop', label: 'Sample proportions', short: 'Proportions' }, { value: 'diff', label: 'Differences', short: 'Differences' }], value: 'mean', onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: 'See how a statistic varies from sample to sample', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'sd2-pick'), pick = el('select', 'sd2-sel');
    pickWrap.innerHTML = '<span class="sd2-pick-k">Population</span>';
    pick.setAttribute('aria-label', 'Population');
    pickWrap.appendChild(pick);
    head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var sceneBox = el('div', 'sd2-scene');
    sceneBox.innerHTML = '<svg class="sd2-svg" role="img" xmlns="' + NSV + '" data-ls-text="keep"><defs></defs><g class="sd2-bg"></g><g class="sd2-pop"></g><g class="sd2-samp"></g><g class="sd2-pile"></g><g class="sd2-fly"></g><g class="sd2-labs"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gDefs = svg.querySelector('defs'), gBg = svg.querySelector('.sd2-bg'), gPop = svg.querySelector('.sd2-pop'), gSamp = svg.querySelector('.sd2-samp'),
      gPile = svg.querySelector('.sd2-pile'), gFly = svg.querySelector('.sd2-fly'), gLabs = svg.querySelector('.sd2-labs');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'sd2-lines'), cause = K.cause({ label: 'Why' });
    var acts = el('div', 'sd2-acts');
    acts.innerHTML = '<button type="button" class="tk2-btn tk2-btn-pri sd2-one">Take 1 sample</button><button type="button" class="tk2-btn sd2-100">+100</button><button type="button" class="tk2-btn sd2-1000">+1,000</button><button type="button" class="tk2-link sd2-reset">Start over</button>';
    var bOne = acts.querySelector('.sd2-one'), b100 = acts.querySelector('.sd2-100'), b1000 = acts.querySelector('.sd2-1000'), bReset = acts.querySelector('.sd2-reset');
    lines.appendChild(cause.el); lines.appendChild(acts);
    stage.appendChild(lines);
    var actLayer = K.layer(acts);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var lastSaid = '';
    function say(t){ if(!t || t === lastSaid) return; lastSaid = t; live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    var ref = el('div', 'sd2-ref');
    // the population a student draws: a focusable group over the tank (arrows pick a bar and set its height)
    var drawBox = el('div', 'sd2-drawbox'); drawBox.tabIndex = 0; drawBox.setAttribute('role', 'group');
    drawBox.setAttribute('aria-label', 'Your population: Left and Right pick a bar, Up and Down make it taller or shorter.');
    layer.el.appendChild(drawBox);
    var drawSel = 0;

    /* ---------------------------------------------------- geometry */
    var G = null;
    function layout(){
      var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
      if(!W || !H) return null;
      var g = { W: W, H: H, phone: W < 600, wide: W >= 900 }, pad = g.phone ? 8 : 14, gap = g.phone ? 6 : 10;
      var inner = H - 2 * pad - 2 * gap;
      // two samples on a phone need a taller band: two label lines sit above the dots (review 2026-12-19)
      var tall = g.phone && isDiff(), ph = Math.round(inner * (tall ? 0.27 : g.phone ? 0.3 : 0.31)), sh = Math.round(inner * (tall ? 0.27 : g.phone ? 0.21 : 0.2));
      g.pop = { x: pad, y: pad, w: W - 2 * pad, h: ph };
      g.samp = { x: pad, y: pad + ph + gap, w: W - 2 * pad, h: sh };
      g.pile = { x: pad, y: g.samp.y + sh + gap, w: W - 2 * pad, h: H - pad - (g.samp.y + sh + gap) };
      var side = g.phone ? 16 : 28;
      g.l = pad + side; g.r = W - pad - side;
      g.fs = g.phone ? 12.5 : 13.5;
      // the sample band's header: its title at the left, the n knob at the right
      var sb = g.samp; sb.tY = sb.y + 18; sb.knobY = sb.y + 16;
      sb.titleW = tw('One sample, n = 500', g.fs, 900);
      sb.track = [Math.max(sb.x + 14 + sb.titleW + 34, sb.x + sb.w * 0.52), sb.knobY, sb.x + sb.w - 22, sb.knobY];
      sb.base = sb.y + sb.h - 10;
      var pl = g.pile; pl.tY = pl.y + 18; pl.axY = pl.y + pl.h - 34; pl.top = pl.y + 30;
      var pp = g.pop; pp.tY = pp.y + 18; pp.top = pp.y + 30; pp.base = pp.y + pp.h - 10;
      return g;
    }
    var DOM = null;
    function domain(){
      if(isDiff()){
        var t0 = SD.theoryDiff(SD.theory(S2.pops[0], ND[1]), SD.theory(S2.pops[1], ND[1]));
        return [t0.center - 3.6 * t0.sd, t0.center + 3.6 * t0.sd];
      }
      if(kind() === 'prop') return [0, 1];
      return [S2.pops[0].lo, S2.pops[0].hi];
    }
    function xs(v){ return G.l + (v - DOM[0]) / (DOM[1] - DOM[0]) * (G.r - G.l); }
    function vOf(x){ return DOM[0] + (x - G.l) / (G.r - G.l) * (DOM[1] - DOM[0]); }

    /* ---------------------------------------------------- the population band: a tank of tickets, or a jar of marbles */
    var tankCols = [], popLab = {}, muLine = null, muLab = null, sigLab = null, popRects = [];
    function drawPop(){
      gPop.textContent = ''; tankCols = []; popRects = [];
      var g = G.pop, s = setup();
      mk('rect', 'sd2-panel', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 14 }, gBg);
      var title = mk('text', 'sd2-title', { x: g.x + 12, y: g.tY }, gLabs);
      title.textContent = isDiff() ? 'Two populations' : kind() === 'prop' ? 'Population: ' + (s.def.who || 'people') : 'Population: ' + (s.def.whats || s.def.name).replace(/^./, function(c){ return c.toLowerCase(); }) + (s.def.unit ? ' (' + s.def.unit + ')' : '');
      if(isDiff()){
        var half = (g.w - 30) / 2;
        S2.pops.forEach(function(p, i){
          var box = { x: g.x + 10 + i * (half + 10), y: g.top, w: half, h: g.base - g.top };
          if(p.kind === 'prop') jar(box, p, s.names[i]); else tank(box, p, s.names[i], true);
        });
      } else if(kind() === 'prop'){
        var jw = Math.min(g.w * 0.5, 380);
        jar({ x: g.x + (g.w - jw) / 2, y: g.top, w: jw, h: g.base - g.top }, S2.pops[0], null);
      } else tank({ x: G.l, y: g.top, w: G.r - G.l, h: g.base - g.top }, S2.pops[0], null, false);
    }
    /* A glass tank whose tickets stand in columns: each column's height is its share of the population, so the tank's
       outline is the population's shape. */
    function tank(box, p, name, small){
      var k = p.weights.length, mx = Math.max.apply(null, p.weights), cw = box.w / k, th = box.h - (small ? 18 : 4);
      mk('rect', 'sd2-glass', { x: box.x - 4, y: box.y - 2, width: box.w + 8, height: box.h + 4, rx: 8 }, gPop);
      var cols = [];
      p.weights.forEach(function(w, i){
        var h = th * w / mx, x = box.x + i * cw, y = box.y + box.h - h;
        var r = mk('rect', 'sd2-tix', { x: x + 0.6, y: y, width: Math.max(0.5, cw - 1.2), height: Math.max(0, h), rx: 1.5 }, gPop);
        mk('rect', 'sd2-tixl', { x: x + 0.6, y: y, width: Math.max(0.5, cw - 1.2), height: Math.max(0, h), fill: 'url(#sd2-tickets)' }, gPop);
        cols.push({ x: x, w: cw, y: y, h: h, el: r });
      });
      mk('path', 'sd2-shine', { d: 'M' + n1(box.x + 4) + ' ' + n1(box.y + 6) + 'V' + n1(box.y + box.h * 0.6) }, gPop);
      if(!small){ tankCols = cols; popRects = cols; }
      if(name){
        var l = mk('text', 'sd2-sub', { x: box.x + 4, y: box.y + 12 }, gLabs); l.textContent = name + ': μ = ' + T.F(p.mu, 1);
        // its own mean, a short blue tick on its floor
        var mx2 = box.x + (p.mu - p.lo) / (p.hi - p.lo) * box.w;
        mk('path', 'sd2-mutick', { d: 'M' + n1(mx2) + ' ' + n1(box.y + box.h - 14) + 'V' + n1(box.y + box.h + 2) }, gPop);
        cols.forEach(function(c){ c.lo = p.lo; c.hi = p.hi; });
        box.p = p; box.cols = cols;
        if(!G.mini) G.mini = [];
        G.mini.push(box);
      }
    }
    /* A jar of 200 marbles, exactly p of them the "yes" colour. */
    function jar(box, p, name){
      var N = G.phone ? 120 : 200, yes = Math.round(N * p.p), pr = srng(31 + Math.round(p.p * 100)), flags = [];
      for(var i = 0; i < N; i++) flags.push(i < yes);
      for(var j = N - 1; j > 0; j--){ var q = Math.floor(pr() * (j + 1)), t = flags[j]; flags[j] = flags[q]; flags[q] = t; }
      var top = box.y + (name ? 18 : 2), h = box.h - (name ? 18 : 2);
      mk('rect', 'sd2-glass', { x: box.x, y: top, width: box.w, height: h, rx: 14 }, gPop);
      var ar = box.w / h, rows = clamp(Math.round(Math.sqrt(N / ar)), 4, 14), cols = Math.ceil(N / rows), cw = (box.w - 12) / cols, rh = (h - 10) / rows, r = Math.max(1.6, Math.min(cw, rh) * 0.42);
      var marbles = [];
      flags.forEach(function(f, i){ var rr = Math.floor(i / cols), cc = i % cols, x = box.x + 6 + (cc + 0.5) * cw + (rr % 2 ? cw * 0.2 : -cw * 0.2) * 0.5, y = top + 5 + (rr + 0.5) * rh; marbles.push({ x: x, y: y, yes: f }); mk('circle', 'sd2-marble' + (f ? ' is-yes' : ''), { cx: x, cy: y, r: r }, gPop); });
      var l = mk('text', 'sd2-sub', { x: box.x + (name ? 4 : box.w + 12), y: name ? box.y + 12 : top + h / 2 + 4, 'text-anchor': 'start' }, gLabs);
      l.textContent = (name ? name + ': ' : '') + 'p = ' + T.F(p.p, 2) + (name ? '' : ' ' + (p.def.yes || 'yes'));
      if(!name && box.x + box.w + 12 + tw(l.textContent, 12, 800) > G.pop.x + G.pop.w - 8){ l.setAttribute('x', String(n1(box.x))); l.setAttribute('y', String(n1(G.pop.tY))); l.setAttribute('text-anchor', 'start'); l.setAttribute('x', String(n1(G.pop.x + G.pop.w - 12))); l.setAttribute('text-anchor', 'end'); }
      if(!G.jars) G.jars = [];
      G.jars.push({ box: box, marbles: marbles, r: r, p: p });
    }

    /* ---------------------------------------------------- the one sample band */
    var sampEls = { dots: null, mark: null, lab: null, title: null, tray: null }, nKnob = null;
    function drawSampFrame(){
      gSamp.textContent = '';
      var g = G.samp;
      mk('rect', 'sd2-panel', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 14 }, gBg);
      sampEls.title = mk('text', 'sd2-title is-samp', { x: g.x + 12, y: g.tY }, gLabs);
      sampEls.tray = mk('rect', 'sd2-tray', { x: g.x + 8, y: g.base - 2, width: g.w - 16, height: 5, rx: 2.5 }, gSamp);
      sampEls.dots = mk('path', 'sd2-sdots', { d: '' }, gSamp);
      sampEls.yes = mk('path', 'sd2-sdots is-yes', { d: '' }, gSamp);
      sampEls.mark = mk('path', 'sd2-smark', { d: '' }, gSamp);
      sampEls.lab = mk('text', 'sd2-slab', { x: 0, y: 0, 'text-anchor': 'middle' }, gLabs);
      sampEls.lab2 = mk('text', 'sd2-slab is-sub', { x: 0, y: 0, 'text-anchor': 'middle' }, gLabs);
    }
    /* Where each value of the sample sits in the band (its drawn spot, used by the fly-in and the dots alike). */
    function sampSpots(sm){
      if(!sm || !G) return [];
      // two-sample and proportion bands carry two lines of labels at the top left: the dots stay below them
      // (review 2026-12-19: at 390 the x̄₁ − x̄₂ label sat on the tray's dots)
      var g = G.samp, out = [], top = g.tY + (isDiff() ? 50 : 12), room = Math.max(14, g.base - 6 - top);
      if(isDiff()){
        var half = (g.w - 30) / 2;
        sm.groups.forEach(function(gr, i){
          var bx = g.x + 10 + i * (half + 10);
          if(gr.kind === 'prop'){ var cap = Math.min(gr.xs.length, 60), per = Math.ceil(cap / 2), r = clamp(half / per / 2.4, 1.6, 4.4); gr.xs.slice(0, cap).forEach(function(v, j){ out.push({ x: bx + 8 + (j % per + 0.5) * (half - 16) / per, y: g.base - 6 - r - Math.floor(j / per) * (2.3 * r), r: r, yes: v === 1, g: i }); }); }
          else { var p = S2.pops[i]; stackInto(out, gr.xs, function(v){ return bx + (v - p.lo) / (p.hi - p.lo) * half; }, room, i); }
        });
        return out;
      }
      if(kind() === 'prop'){
        // marbles on the tray, yes ones first (up to 100 drawn; a bigger sample shows the first 100 and says so)
        var cap2 = Math.min(sm.xs.length, 100), ord = sm.xs.slice(0, cap2).slice().sort(function(a, b){ return b - a; });
        var rows = cap2 > 50 ? 2 : 1, per2 = Math.ceil(cap2 / rows), r2 = clamp((g.w - 40) / per2 / 2.3, 2, 6), x0 = g.x + 20;
        ord.forEach(function(v, j){ out.push({ x: x0 + (j % per2 + 0.5) * 2.3 * r2, y: g.base - 6 - r2 - Math.floor(j / per2) * 2.3 * r2, r: r2, yes: v === 1 }); });
        return out;
      }
      stackInto(out, sm.xs, xs, room, 0);
      return out;
    }
    function stackInto(out, vals, X, room, gi){
      var r = G.phone ? 3 : 3.6, cnt = {}, base = G.samp.base - 6 - r, mx = 1;
      vals.forEach(function(v){ var b = Math.round(X(v) / (2 * r)); cnt[b] = (cnt[b] || 0) + 1; mx = Math.max(mx, cnt[b]); });
      var step = Math.min(2 * r, mx > 1 ? (room - 2 * r) / (mx - 1) : 0), seen = {};
      vals.forEach(function(v){ var b = Math.round(X(v) / (2 * r)), l = seen[b] = (seen[b] || 0) + 1; out.push({ x: b * 2 * r, y: base - (l - 1) * step, r: r, g: gi }); });
    }
    function circlePath(list){ var s = ''; list.forEach(function(p){ s += 'M' + n1(p.x - p.r) + ' ' + n1(p.y) + 'a' + n1(p.r) + ' ' + n1(p.r) + ' 0 1 0 ' + n1(2 * p.r) + ' 0a' + n1(p.r) + ' ' + n1(p.r) + ' 0 1 0 ' + n1(-2 * p.r) + ' 0'; }); return s; }
    /* paintSamp(k): the sample with its first k values landed (k = all when settled); the statistic shows once all have */
    function paintSamp(k){
      if(!G) return;
      var sm = S2.sample, g = G.samp;
      txt(sampEls.title, isDiff() ? 'One sample from each, n = ' + n() : 'One sample, n = ' + n());
      if(!sm){ at(sampEls.dots, { d: '' }); at(sampEls.yes, { d: '' }); at(sampEls.mark, { d: '' }); txt(sampEls.lab, ''); txt(sampEls.lab2, ''); return; }
      var spots = sm.spots && sm.spots.length ? sm.spots : (sm.spots = sampSpots(sm)), shown = spots.slice(0, k == null ? spots.length : k);
      at(sampEls.dots, { d: circlePath(shown.filter(function(p){ return !p.yes; })) });
      at(sampEls.yes, { d: circlePath(shown.filter(function(p){ return p.yes; })) });
      var all = k == null || k >= spots.length, y = g.tY + 4;
      if(!all){ at(sampEls.mark, { d: '' }); txt(sampEls.lab, ''); txt(sampEls.lab2, ''); return; }
      var lab = statSym() + ' = ' + vF(sm.stat), x;
      if(isDiff()){
        x = g.x + 12; at(sampEls.mark, { d: '' });
        txt(sampEls.lab2, (kind() === 'prop' ? 'p̂₁ = ' : 'x̄₁ = ') + vF(sm.groups[0].stat) + ', ' + (kind() === 'prop' ? 'p̂₂ = ' : 'x̄₂ = ') + vF(sm.groups[1].stat));
        at(sampEls.lab2, { x: x, y: g.tY + 21, 'text-anchor': 'start' });
        at(sampEls.lab, { x: x, y: g.tY + 43, 'text-anchor': 'start' });
      } else if(kind() === 'prop'){
        var yes = sm.xs.reduce(function(a, b){ return a + b; }, 0);
        x = g.x + 12; at(sampEls.mark, { d: '' });
        txt(sampEls.lab2, yes + ' of ' + sm.xs.length + ' ' + (setup().def.yes || 'yes'));
        at(sampEls.lab2, { x: x, y: g.tY + 21, 'text-anchor': 'start' }); at(sampEls.lab, { x: x, y: g.tY + 43, 'text-anchor': 'start' });
      } else {
        x = xs(sm.stat);
        at(sampEls.mark, { d: 'M' + n1(x) + ' ' + n1(g.base + 1) + 'l-6 9h12z M' + n1(x) + ' ' + n1(g.base) + 'V' + n1(g.tY + 26) });
        var hw = tw(lab, 13, 900) / 2, cx = clamp(x, g.x + hw + 8, g.x + g.w - hw - 8);
        // the label steps aside from the n knob (it sits just under the knob's row)
        var L = nList(), kx = g.track[0] + S2.nIdx[S2.tab] / (L.length - 1) * (g.track[2] - g.track[0]), kr = 28;
        if(Math.abs(cx - kx) < hw + kr){ var left = kx - kr - hw, right = kx + kr + hw; cx = (x < kx && left > g.x + hw + 8) || right > g.x + g.w - hw - 8 ? left : right; }
        // the label keeps clear of the n knob's rail and of the title
        at(sampEls.lab, { x: cx, y: g.tY + 22, 'text-anchor': 'middle' }); txt(sampEls.lab2, '');
      }
      txt(sampEls.lab, lab);
    }

    /* ---------------------------------------------------- the pile: the sampling distribution */
    var pileEls = {};
    function drawPileFrame(){
      gPile.textContent = '';
      var g = G.pile;
      mk('rect', 'sd2-panel', { x: g.x, y: g.y, width: g.w, height: g.h, rx: 14 }, gBg);
      pileEls.title = mk('text', 'sd2-title is-pile', { x: g.x + 12, y: g.tY }, gLabs);
      pileEls.dots = mk('path', 'sd2-pdots', { d: '' }, gPile);
      pileEls.bars = mk('path', 'sd2-pbars', { d: '' }, gPile);
      pileEls.curve = mk('path', 'sd2-curve', { d: '' }, gPile);
      pileEls.curveLab = mk('text', 'sd2-curvet', { x: 0, y: 0 }, gLabs);
      mk('line', 'sd2-ax', { x1: G.l, x2: G.r, y1: g.axY, y2: g.axY }, gPile);
      var ticks = P ? P.ticks(DOM[0], DOM[1], G.phone ? 5 : 8) : [DOM[0], DOM[1]];
      ticks.forEach(function(t){ if(t < DOM[0] - 1e-9 || t > DOM[1] + 1e-9) return; var x = xs(t); mk('line', 'sd2-tick', { x1: x, x2: x, y1: g.axY, y2: g.axY + 5 }, gPile); mk('text', 'sd2-tk', { x: x, y: g.axY + 17, 'text-anchor': 'middle' }, gLabs).textContent = String(+t.toPrecision(6)).replace(/^-/, '−'); });
      var nm = mk('text', 'sd2-axn', { x: G.r, y: g.axY + 31, 'text-anchor': 'end' }, gLabs);
      nm.textContent = 'the ' + statSym() + ' of every sample';
      // the true value: a blue line through every band (one line for a mean or a proportion; the pile's own for a difference)
      var c = theo().center, mx = xs(c), onPop = kind() === 'mean' && !isDiff();
      // one blue line at the true value, in each band below its title row (a jar is not on the scale: no line through it)
      var segs = [[g.y + 26, g.axY]];
      if(!isDiff()) segs.unshift([G.samp.y + 26, G.samp.base]);
      if(onPop) segs.unshift([G.pop.y + 24, G.pop.base]);
      muLine = mk('path', 'sd2-mu', { d: segs.map(function(q){ return 'M' + n1(mx) + ' ' + n1(q[0]) + 'V' + n1(q[1]); }).join('') }, gPile);
      muLine.setAttribute('data-x', String(mx));
      muLab = mk('text', 'sd2-mut', { x: mx + 6, y: onPop ? G.pop.y + 36 : g.y + 40, 'text-anchor': 'start' }, gLabs);
      muLab.textContent = parSym() + ' = ' + vF(c, kind() === 'prop' ? 2 : 1);
      if(mx + 6 + tw(muLab.textContent, 13, 900) > G.r){ muLab.setAttribute('x', String(n1(mx - 6))); muLab.setAttribute('text-anchor', 'end'); }
      if(onPop){
        var tEnd = G.pop.x + 12 + tw(gLabs.querySelector('.sd2-title').textContent, G.fs, 900) + 10;
        var lx = parseFloat(muLab.getAttribute('x')) - (muLab.getAttribute('text-anchor') === 'end' ? tw(muLab.textContent, 13, 900) : 0); if(lx < tEnd) at(muLab, { y: G.pop.y + 54 });
      }
      sigLab = null;
      if(kind() === 'mean' && !isDiff()){
        sigLab = mk('text', 'sd2-sig', { x: G.r, y: G.pop.tY, 'text-anchor': 'end' }, gLabs);
        sigLab.textContent = 'σ = ' + T.F(S2.pops[0].sigma, 1);
        // the population's title gives way to σ: a shorter name when they would meet
        var ttl = gLabs.querySelector('.sd2-title'), room2 = G.r - tw(sigLab.textContent, 12, 800) - 12 - (G.pop.x + 12), d0 = setup().def;
        [ttl.textContent, d0.name + (d0.unit ? ' (' + d0.unit + ')' : ''), d0.name].some(function(c){ ttl.textContent = c; return tw(c, G.fs, 900) <= room2; });
      }
      // the tick number under the axis name steps aside
      var nmL = G.r - tw(nm.textContent, 11.5, 800) - 6;
      Array.prototype.forEach.call(gLabs.querySelectorAll('.sd2-tk'), function(t){ if(parseFloat(t.getAttribute('x')) + tw(t.textContent, 11.5, 700) / 2 > nmL - 4) t.style.display = 'none'; });
    }
    /* the pile's bins: dots while every column fits, bars of the same height after (a cross fade, no jump) */
    var BIN = null;
    function binInfo(){
      var g = G.pile, room = g.axY - 4 - (g.top + 18), W = G.r - G.l;
      var r = G.phone ? 2.6 : 3.2, k = Math.floor(W / (2 * r));
      return { r: r, k: k, bw: W / k, room: room };
    }
    function binOf(v){ return clamp(Math.floor((v - DOM[0]) / (DOM[1] - DOM[0]) * BIN.k), 0, BIN.k - 1); }
    function resetCounts(){ BIN = binInfo(); S2.counts = new Array(BIN.k).fill(0); S2.drawnN = 0; S2.sum = 0; S2.sum2 = 0; }
    function addDrawn(upTo){
      if(!S2.counts){ S2.drawnN = upTo; return; }
      while(S2.drawnN < upTo){ var v = S2.stats[S2.drawnN]; S2.counts[binOf(v)]++; S2.sum += v; S2.sum2 += v * v; S2.drawnN++; }
    }
    function rebin(){ var k = S2.drawnN; resetCounts(); addDrawn(k); }
    function pileStats(){ var k = S2.drawnN; if(!k) return null; var m = S2.sum / k, v = k > 1 ? Math.max(0, (S2.sum2 - k * m * m) / (k - 1)) : 0; return { k: k, mean: m, sd: Math.sqrt(v) }; }
    function paintPile(){
      if(!G) return;
      var g = G.pile, c = S2.counts, mx = 0, i;
      for(i = 0; i < c.length; i++) if(c[i] > mx) mx = c[i];
      var u = 2 * BIN.r, dotsFit = mx * u <= BIN.room;
      if(!dotsFit) u = BIN.room / mx;
      var base = g.axY - 2, d = '', b = '';
      for(i = 0; i < c.length; i++){
        if(!c[i]) continue;
        var cx = G.l + (i + 0.5) * BIN.bw;
        if(dotsFit) for(var j = 0; j < c[i]; j++){ var cy = base - BIN.r - j * u; d += 'M' + n1(cx - BIN.r) + ' ' + n1(cy) + 'a' + BIN.r + ' ' + BIN.r + ' 0 1 0 ' + 2 * BIN.r + ' 0a' + BIN.r + ' ' + BIN.r + ' 0 1 0 ' + -2 * BIN.r + ' 0';
        }
        b += 'M' + n1(G.l + i * BIN.bw + 0.3) + ' ' + n1(base) + 'v' + n1(-c[i] * u) + 'h' + n1(BIN.bw - 0.6) + 'v' + n1(c[i] * u) + 'z';
      }
      at(pileEls.dots, { d: d }); at(pileEls.bars, { d: b });
      pileEls.dots.style.opacity = dotsFit ? '1' : '0'; pileEls.bars.style.opacity = dotsFit ? '0' : '1';
      S2.unit = u; S2.dotsFit = dotsFit;
      var st = pileStats(), k = st ? st.k : 0;
      txt(pileEls.title, 'Sampling distribution of ' + statSym() + ': ' + big(k) + (k === 1 ? ' sample' : ' samples'));
      // the normal model from the formulas, drawn at the pile's scale, once there are 100 samples
      var th = theo();
      if(k >= 100 && th.sd > 0){
        var pts = '', D = Dd(), steps = 120;
        var c0 = Math.max(DOM[0], th.center - 4 * th.sd), c1 = Math.min(DOM[1], th.center + 4 * th.sd);
        for(var q = 0; q <= steps; q++){ var v = c0 + (c1 - c0) * q / steps, y = base - D.normPdf(v, th.center, th.sd) * k * (BIN.bw / (G.r - G.l) * (DOM[1] - DOM[0])) * u; pts += (q ? 'L' : 'M') + n1(xs(v)) + ' ' + n1(Math.max(g.top + 4, y)); }
        at(pileEls.curve, { d: pts }); pileEls.curve.style.display = '';
        var px = xs(th.center + th.sd * 1.4), py = base - D.normPdf(th.center + th.sd * 1.4, th.center, th.sd) * k * (BIN.bw / (G.r - G.l) * (DOM[1] - DOM[0])) * u;
        at(pileEls.curveLab, { x: Math.min(px + 10, G.r - tw('normal model', 11.5, 800)), y: clamp(py - 6, g.top + 26, base - 20) }); txt(pileEls.curveLab, 'normal model');
        // the curve's label never covers a dot: lift it above the tallest column under it
        var lx0 = parseFloat(pileEls.curveLab.getAttribute('x')), lx1 = lx0 + tw('normal model', 11.5, 800), tall = 0;
        for(i = 0; i < c.length; i++){ var bx = G.l + (i + 0.5) * BIN.bw; if(bx > lx0 - 4 && bx < lx1 + 4) tall = Math.max(tall, c[i] * u); }
        var ly = Math.min(parseFloat(pileEls.curveLab.getAttribute('y')), base - tall - 8);
        if(ly < g.top + 26) pileEls.curveLab.style.display = 'none'; else { pileEls.curveLab.style.display = ''; at(pileEls.curveLab, { y: ly }); }
      } else { pileEls.curve.style.display = 'none'; pileEls.curveLab.style.display = 'none'; }
    }

    /* ---------------------------------------------------- what the cause line says (from the pile as drawn) */
    function condWord(th){
      var nn = n();
      if(isDiff()){
        if(kind() === 'prop') return th.normal ? { t: 'all four counts ≥ 10: near normal', s: 'counts ≥ 10: normal', ok: true } : { t: 'a count < 10: not normal yet', s: 'a count < 10: skewed', ok: false };
        return th.normal ? { t: 'both n ≥ 30: near normal', s: 'n ≥ 30: normal', ok: true } : { t: 'n < 30, skewed: not normal yet', s: 'n < 30: skewed', ok: false };
      }
      if(kind() === 'prop'){ var a = th.counts[0], b = th.counts[1], sm = Math.min(a, b), A = (a <= b ? 'np' : 'n(1 − p)'); return th.normal ? { t: 'np, n(1 − p) ≥ 10: near normal', s: 'counts ≥ 10: normal', ok: true } : { t: A + ' = ' + T.F(sm, 1).replace(/\.0$/, '') + ' < 10: skewed ' + (a <= b ? 'right' : 'left'), s: A + ' = ' + T.F(sm, 1).replace(/\.0$/, '') + ' < 10', ok: false, lean: a <= b ? 'right' : 'left' }; }
      var p = S2.pops[0];
      if(p.normal) return { t: 'normal population: normal', s: 'normal population', ok: true };
      return nn >= 30 ? { t: 'n ≥ 30: near normal (CLT)', s: 'n ≥ 30: normal', ok: true } : { t: 'n < 30: still ' + (setup().draw ? 'shaped like yours' : (p.def.shapeWord || 'skewed')), s: 'n < 30: not normal', ok: false };
    }
    function sdFormula(){ return isDiff() ? (kind() === 'prop' ? '√(p₁q₁/n + p₂q₂/n)' : '√(σ₁²/n + σ₂²/n)') : kind() === 'prop' ? '√(p(1 − p)/n)' : 'σ/√n'; }
    function setCause(){
      var st = pileStats(), th = theo(), sm = S2.sample;
      if(S2.phase === 'take' && S2.run && !S2.run.landed){
        cause.set([{ t: 'n = ' + n(), role: 'samp' }, { t: S2.run.stage === 'fly' ? 'drawing a sample…' : statSym() + ' = ' + vF(sm.stat), role: 'samp' }, { t: S2.run.stage === 'drop' ? 'into the pile…' : '…', role: 'plain' }]);
        return;
      }
      if(S2.phase === 'pour'){ cause.set([{ t: 'n = ' + n(), role: 'samp' }, { t: big(st ? st.k : 0) + ' samples so far', role: 'pile' }, { t: '…', role: 'plain' }]); return; }
      if(!st || st.k < 30){
        cause.set([{ t: 'n = ' + n(), role: 'samp' }, { t: sm ? 'this ' + statSym() + ' = ' + vF(sm.stat) : 'take a sample', role: 'samp' }, { t: parSym() + ' = ' + vF(th.center, kind() === 'prop' ? 2 : 1), role: 'pop' }, { t: 'each sample differs', role: 'plain' }]);
        return;
      }
      var cw = condWord(th);
      if(G && G.phone){ cause.set([{ t: 'center ' + vF(st.mean), role: 'pile' }, { t: 'SD ' + vF(st.sd, kind() === 'prop' ? 3 : 2) + ' (formula ' + vF(th.sd, kind() === 'prop' ? 3 : 2) + ')', role: 'pop' }, { t: cw.s || cw.t, role: cw.ok ? 'ok' : 'warn' }]); return; }
      cause.set([{ t: 'n = ' + n(), role: 'samp' }, { t: 'center ' + vF(st.mean) + ', SD ' + vF(st.sd, kind() === 'prop' ? 3 : 2), role: 'pile' }, { t: sdFormula() + ' = ' + vF(th.sd, kind() === 'prop' ? 3 : 2), role: 'pop' }, { t: cw.t, role: cw.ok ? 'ok' : 'warn' }]);
    }
    function takeaway(){
      var st = pileStats(); if(!st || st.k < 500) return;
      var th = theo(), cw = condWord(th), key = S2.tab + ':' + setup().id + ':' + n();
      if(S2.said[key]) return; S2.said[key] = true;
      var t;
      if(isDiff()) t = 'The differences pile up around ' + parSym() + ', with SD ' + sdFormula() + '.';
      else if(cw.ok) t = 'n = ' + n() + ': the ' + (kind() === 'prop' ? 'proportions' : 'means') + ' pile up near normal around ' + parSym() + ', SD ' + sdFormula() + '.';
      else if(kind() === 'prop') t = cw.s + ': the pile is skewed ' + cw.lean + '. Try a larger n.';
      else t = 'n = ' + n() + ': the pile still leans like the population. Try a larger n.';
      cause.take(t); say(t);
    }

    /* ---------------------------------------------------- sampling */
    function oneSample(){
      if(isDiff()){
        var gs = S2.pops.map(function(p){ var xsv = SD.draw(rng, p, n()); return { kind: p.kind, xs: xsv, stat: SD.stat(p, xsv) }; });
        return { groups: gs, stat: gs[0].stat - gs[1].stat };
      }
      var v = SD.draw(rng, S2.pops[0], n());
      return { xs: v, stat: SD.stat(S2.pops[0], v) };
    }
    function manyStats(k){
      if(isDiff()){ var a = SD.simulate(rng, S2.pops[0], n(), k), b = SD.simulate(rng, S2.pops[1], n(), k); return a.map(function(x, i){ return x - b[i]; }); }
      return SD.simulate(rng, S2.pops[0], n(), k);
    }

    /* ---------------------------------------------------- the run loop */
    var raf = 0, flyPool = [], ballEl = null;
    function busy(){ return S2.phase !== 'idle'; }
    function flyEl(i){ while(flyPool.length <= i) flyPool.push(mk('circle', 'sd2-flyv', { r: 3 }, gFly)); return flyPool[i]; }
    function hideFly(){ flyPool.forEach(function(e){ e.style.display = 'none'; }); if(ballEl) ballEl.style.display = 'none'; }
    function stopAll(){
      if(raf) cancelAnimationFrame(raf); raf = 0;
      if(S2.phase === 'take'){ addDrawn(S2.stats.length); }
      if(S2.phase === 'pour'){ addDrawn(S2.stats.length); }
      if(S2.phase !== 'idle'){ S2.phase = 'idle'; S2.run = null; hideFly(); if(G){ paintSamp(); paintPile(); setCause(); } }
    }
    function kick(){ if(!raf) raf = requestAnimationFrame(loop); }
    function loop(){ raf = 0; step(now()); if(S2.phase !== 'idle') raf = requestAnimationFrame(loop); }
    function srcOf(i, sm){
      // where value i leaves the population: its column in the tank, a marble in the jar
      var g = G.pop;
      if(isDiff()){
        var gi = sm.spots[i].g, mini = (G.mini || [])[gi], jr = (G.jars || [])[gi];
        if(jr){ var m = jr.marbles[(i * 7) % jr.marbles.length]; return [m.x, m.y]; }
        if(mini){ var v = sm.groups[gi].xs[i - (gi ? sm.groups[0].xs.length : 0)], c = mini.cols[clamp(Math.floor((v - mini.p.lo) / mini.p.width), 0, mini.cols.length - 1)]; return [c.x + c.w / 2, c.y + 3]; }
      }
      if(kind() === 'prop'){ var j = G.jars[0], mm = j.marbles[(i * 13) % j.marbles.length]; return [mm.x, mm.y]; }
      var p = S2.pops[0], vv = sm.xs[i], cc = tankCols[clamp(Math.floor((vv - p.lo) / p.width), 0, tankCols.length - 1)];
      return cc ? [cc.x + cc.w / 2, cc.y + 3] : [xs(vv), g.top];
    }
    function step(t){
      var R = S2.run;
      if(S2.phase === 'take'){
        var sm = S2.sample, spots = sm.spots, el2 = t - R.t0, nf = spots.length, show = Math.min(nf, 40);
        if(R.stage === 'fly'){
          var landed = 0;
          for(var i = 0; i < nf; i++){
            var t0 = (i / Math.max(1, nf - 1)) * R.stag, q = clamp((el2 - t0) / R.dur, 0, 1);
            if(q >= 1){ landed++; if(i < show) flyEl(i).style.display = 'none'; continue; }
            if(i >= show) continue;
            var e = flyEl(i), s0 = srcOf(i, sm), p = spots[i], k = easeIO(q);
            if(q <= 0){ e.style.display = 'none'; continue; }
            e.style.display = ''; at(e, { cx: s0[0] + (p.x - s0[0]) * k, cy: s0[1] + (p.y - s0[1]) * k, r: p.r });
            e.setAttribute('class', 'sd2-flyv' + (p.yes ? ' is-yes' : ''));
          }
          // values beyond the first 40 land with the last of them
          if(nf > show && landed >= show) landed = nf;
          paintSamp(landed);
          if(landed >= nf){ hideFly(); R.stage = 'stat'; R.t1 = t; paintSamp(); setCause(); }
        } else if(R.stage === 'stat'){
          if(t - R.t1 > 260){ R.stage = 'drop'; R.t2 = t; if(!ballEl) ballEl = mk('circle', 'sd2-ball', { r: 5 }, gFly); ballEl.style.display = ''; setCause(); }
        } else if(R.stage === 'drop'){
          var qq = clamp((t - R.t2) / 480, 0, 1), x0 = isDiff() || kind() === 'prop' ? (isDiff() ? G.samp.x + G.samp.w / 2 : G.samp.x + G.samp.w - 40) : xs(sm.stat), y0 = G.samp.tY + 30;
          var bi = binOf(sm.stat), x1 = G.l + (bi + 0.5) * BIN.bw, y1 = G.pile.axY - 2 - S2.counts[bi] * (S2.unit || 2 * BIN.r) - BIN.r;
          var kk = easeIn(qq);
          at(ballEl, { cx: x0 + (x1 - x0) * easeIO(qq), cy: y0 + (y1 - y0) * kk, r: BIN.r + 1 });
          if(qq >= 1){ ballEl.style.display = 'none'; addDrawn(S2.stats.length); R.landed = true; S2.phase = 'idle'; S2.run = null; paintPile(); setCause(); takeaway(); refHtml();
            say('One sample of ' + n() + ': ' + statSym() + ' = ' + vF(sm.stat) + '. The pile has ' + big(S2.drawnN) + '.'); }
        }
      } else if(S2.phase === 'pour'){
        var due = Math.min(S2.stats.length, R.base + Math.floor((t - R.t0) / R.per));
        // falling balls: every stride-th value about to land, shown for its last 320 ms
        var j = 0;
        for(var v = Math.max(R.base, S2.drawnN); v < Math.min(S2.stats.length, due + Math.ceil(320 / R.per)) && j < 24; v += R.stride){
          var land = R.t0 + (v - R.base) * R.per, q2 = 1 - clamp((land - t) / 320, 0, 1), e2 = flyEl(j++), b2 = binOf(S2.stats[v]);
          var tx = G.l + (b2 + 0.5) * BIN.bw, ty = G.pile.axY - 2 - S2.counts[b2] * (S2.unit || 2 * BIN.r) - BIN.r, sy = G.samp.y + G.samp.h - 4;
          e2.style.display = ''; e2.setAttribute('class', 'sd2-flyv is-ball'); at(e2, { cx: tx, cy: sy + (ty - sy) * easeIn(q2), r: BIN.r });
        }
        for(; j < flyPool.length; j++) flyPool[j].style.display = 'none';
        if(due > S2.drawnN){ addDrawn(due); paintPile(); setCause(); }
        if(S2.drawnN >= S2.stats.length){ hideFly(); S2.phase = 'idle'; S2.run = null; paintPile(); setCause(); takeaway(); refHtml();
          var st = pileStats(); say(big(st.k) + ' samples of ' + n() + ': center ' + vF(st.mean) + ', SD ' + vF(st.sd) + '.'); }
      }
    }
    function takeOne(){
      stopAll(); hideCue(true); cause.take(null);
      var sm = oneSample(); S2.sample = sm; sm.spots = sampSpots(sm); S2.stats.push(sm.stat); S2.ran = true;
      tourDid('take');
      if(calm()){ addDrawn(S2.stats.length); paintSamp(); paintPile(); setCause(); takeaway(); refHtml(); fade(); return; }
      S2.phase = 'take'; S2.run = { t0: now(), stag: Math.min(520, 22 * sm.spots.length), dur: 420, stage: 'fly' };
      paintSamp(0); setCause(); kick();
    }
    function pour(k){
      stopAll(); hideCue(true); cause.take(null);
      var base = S2.stats.length, vals = manyStats(k);
      // the last of them is shown as "one sample" (its values drawn for the band)
      var sm = oneSample(); vals[vals.length - 1] = sm.stat; S2.sample = sm; sm.spots = sampSpots(sm);
      S2.stats = S2.stats.concat(vals); S2.ran = true;
      tourDid('many');
      paintSamp();
      if(calm()){ addDrawn(S2.stats.length); paintPile(); setCause(); takeaway(); refHtml(); fade(); return; }
      S2.phase = 'pour'; S2.run = { t0: now(), base: base, per: k >= 1000 ? 1.25 : 9, stride: k >= 1000 ? 47 : 4 };
      setCause(); kick();
    }
    function fade(){ sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); }
    function clearPile(){ S2.stats = []; S2.sample = null; S2.said = {}; if(G) resetCounts(); }
    function startOver(){ stopAll(); clearPile(); cause.take(null); if(G){ paintSamp(); paintPile(); } setCause(); refHtml(); say('Start over: the pile is empty.'); }
    function setN(i){
      i = Math.round(i); if(i === S2.nIdx[S2.tab]) return;
      stopAll(); S2.nIdx[S2.tab] = i; clearPile(); cause.take(null);
      paintSamp(); paintPile(); setCause(); refHtml();
      say('Sample size ' + n() + '. The pile starts again.');
    }
    function fillPick(){
      var phone = (window.innerWidth || 1024) < 600;
      pick.innerHTML = SET[S2.tab].map(function(s, i){ return '<option value="' + i + '">' + esc(phone ? s.short : s.label) + '</option>'; }).join('');
      pick.value = String(SET[S2.tab].indexOf(setup()));
    }
    function setTab(v){
      if(v === S2.tab && G) return;
      stopAll(); S2.tab = v; tabs.value(v); fillPick(); makePops(); clearPile(); cause.take(null);
      relayout(true); fade(); tourDid('tab');
    }
    function setPop(i){
      stopAll(); S2.cur[S2.tab] = SET[S2.tab][+i] || SET[S2.tab][0]; makePops(); clearPile(); cause.take(null);
      relayout(true); fade();
      say(setup().label + '.');
    }

    /* ---------------------------------------------------- draw your own population */
    function drawing(){ return S2.tab === 'mean' && !!setup().draw; }
    function setBar(i, h){
      var d = setup().def; d.weights[i] = clamp(h, 0.002, 1);
      var tot = d.weights.reduce(function(a, b){ return a + b; }, 0);
      makePops(); clearPile(); drawSel = i;
      relayout(true);
      void tot;
    }
    function barFromPointer(e){
      var r = sceneBox.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, k = layer.scale() || 1;
      x /= k; y /= k;
      if(!tankCols.length) return;
      var c0 = tankCols[0], i = clamp(Math.floor((x - c0.x) / c0.w), 0, tankCols.length - 1), g = G.pop, top = g.top, bot = g.base;
      var mxw = Math.max.apply(null, setup().def.weights), h = clamp((bot - y) / (bot - top - 4), 0.01, 1) * mxw;
      setBar(i, h);
    }
    var drawing2 = false;
    drawBox.addEventListener('pointerdown', function(e){ if(!drawing()) return; drawing2 = true; try{ drawBox.setPointerCapture(e.pointerId); }catch(x){} barFromPointer(e); e.preventDefault(); });
    drawBox.addEventListener('pointermove', function(e){ if(drawing2) barFromPointer(e); });
    drawBox.addEventListener('pointerup', function(){ drawing2 = false; say('Your population: mean ' + T.F(S2.pops[0].mu, 1) + ', SD ' + T.F(S2.pops[0].sigma, 1) + '.'); });
    drawBox.addEventListener('keydown', function(e){
      if(!drawing()) return;
      var w = setup().def.weights, mxw = Math.max.apply(null, w);
      if(e.key === 'ArrowLeft'){ drawSel = Math.max(0, drawSel - 1); placeDrawBox(); }
      else if(e.key === 'ArrowRight'){ drawSel = Math.min(w.length - 1, drawSel + 1); placeDrawBox(); }
      else if(e.key === 'ArrowUp'){ setBar(drawSel, w[drawSel] + mxw * 0.1); }
      else if(e.key === 'ArrowDown'){ setBar(drawSel, w[drawSel] - mxw * 0.1); }
      else return;
      e.preventDefault();
      drawBox.setAttribute('aria-valuetext', 'Bar ' + (drawSel + 1) + ' of ' + w.length);
      say('Bar ' + (drawSel + 1) + ': ' + Math.round(w[drawSel] / w.reduce(function(a, b){ return a + b; }, 0) * 100) + '% of the population.');
    });
    function placeDrawBox(){
      drawBox.hidden = !drawing();
      if(!drawing() || !G) return;
      var k = layer.scale() || 1, g = G.pop;
      drawBox.style.left = G.l * k + 'px'; drawBox.style.top = g.top * k + 'px'; drawBox.style.width = (G.r - G.l) * k + 'px'; drawBox.style.height = (g.base - g.top) * k + 'px';
      var sel = gPop.querySelector('.sd2-tixsel'); if(sel) sel.remove();
      var c = tankCols[drawSel]; if(c) mk('rect', 'sd2-tixsel', { x: c.x, y: g.top, width: c.w, height: g.base - g.top, rx: 3 }, gPop);
    }

    /* ---------------------------------------------------- relayout */
    function relayout(full){
      var g = layout(); if(!g) return;
      G = g; DOM = domain();
      gBg.textContent = ''; gLabs.textContent = ''; G.mini = []; G.jars = [];
      gDefs.innerHTML = '<pattern id="sd2-tickets" width="12" height="' + (g.phone ? 5 : 6) + '" patternUnits="userSpaceOnUse"><line class="sd2-tixline" x1="0" x2="12" y1="0.5" y2="0.5"/></pattern>';
      at(svg, { viewBox: '0 0 ' + g.W + ' ' + g.H });
      svg.setAttribute('aria-label', 'Three bands on one scale: the population, one sample, and the pile of ' + statSym() + ' from every sample so far.');
      drawPop(); drawSampFrame(); drawPileFrame();
      if(S2.sample) S2.sample.spots = sampSpots(S2.sample);
      var cnt = S2.drawnN; resetCounts(); addDrawn(Math.min(cnt, S2.stats.length));
      if(!nKnob){
        nKnob = K.drag(layer, { key: 'apstat-sampling-distributions-n', label: 'Sample size n', min: 0, max: nList().length - 1, step: 1, value: S2.nIdx[S2.tab], track: g.samp.track, chip: false,
          valuetext: function(i){ return 'n = ' + nList()[Math.round(i)]; }, onInput: function(i){ setN(i); }, onEnd: function(){ tourDid('n'); } });
        nKnob.el.classList.add('sd2-kn');
      } else nKnob.place(g.samp.track);
      nKnob.input.max = String(nList().length - 1); nKnob.value(S2.nIdx[S2.tab], false);
      placeDrawBox();
      paintSamp(); paintPile(); setCause(); refHtml();
      if(cue.active()) cue.place();
    }

    /* ---------------------------------------------------- cue and Show me how */
    var cueO = { key: 'apstat-sampling-distributions', text: 'Start here', side: 'right', at: function(){ var ar = acts.getBoundingClientRect(), b = bReset.getBoundingClientRect(), k = actLayer.scale() || 1; return [(b.right - ar.left + 8) / k, (b.top + b.height / 2 - ar.top) / k]; } };
    var cue = K.cue(actLayer, cueO);
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    /* The cue goes right of the last visible button when the bubble fits there (about 170 px with its arrow),
       else left of the main button when it fits there; otherwise above the main button, where the kit keeps it inside the picture (review 2026-12-19: at 390 it
       ran off the edge). */
    function cueSide(row, main){
      var a = row.getBoundingClientRect(), vis = [].filter.call(row.querySelectorAll('button'), function(x){ return !x.hidden && x.getBoundingClientRect().width > 0; });
      var last = vis.reduce(function(m, x){ return !m || x.getBoundingClientRect().right > m.getBoundingClientRect().right ? x : m; }, null) || main;
      var right = a.right - last.getBoundingClientRect().right >= 170 && Math.abs(last.getBoundingClientRect().top - main.getBoundingClientRect().top) < 4;
      // room on the left: from the end of the cause line (or the stage's edge) to the main button
      var sr = stage.getBoundingClientRect(), mr = main.getBoundingClientRect(), edge = sr.left;
      [].forEach.call(stage.querySelectorAll('.tk2-cause .tk2-cz'), function(z){ var zr = z.getBoundingClientRect(); if(zr.width && zr.bottom > mr.top && zr.top < mr.bottom) edge = Math.max(edge, zr.right); });
      var left = !right && mr.left - edge >= 180;
      cueO.side = right ? 'right' : left ? 'left' : 'above';
      cueO.at = function(){
        var ar = row.getBoundingClientRect(), k = actLayer.scale() || 1, bb = (right ? last : main).getBoundingClientRect();
        return right ? [(bb.right - ar.left + 8) / k, (bb.top + bb.height / 2 - ar.top) / k] : left ? [(bb.left - ar.left - 6) / k, (bb.top + bb.height / 2 - ar.top) / k] : [(bb.left + bb.width / 2 - ar.left) / k, (bb.top - ar.top - 4) / k];
      };
    }
    function cueShow(){
      if(S2.mode !== 'explore' || S2.ran) return;
      cueSide(acts, bOne);
      cue.show();
    }
    var tour = K.tour({ key: 'apstat-sampling-distributions', label: 'Show me how', steps: [
      { id: 'take', text: 'Take 1 sample: its values come out of the population, and its statistic drops into the pile.', target: function(){ return bOne; } },
      { id: 'many', text: 'Add 100 or 1,000 more. The pile is the sampling distribution: where the statistic lands, sample after sample.', target: function(){ return b1000; } },
      { id: 'n', text: 'Drag the sample size. Larger samples pile up tighter around the true value, and closer to normal.', target: function(){ return nKnob ? nKnob.el.querySelector('.tk2-knob') || nKnob.el : sceneBox; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S2.mode !== 'explore') return; hideCue(false); tour.start(true); }

    bOne.addEventListener('click', function(){ takeOne(); });
    b100.addEventListener('click', function(){ pour(100); });
    b1000.addEventListener('click', function(){ pour(1000); });
    bReset.addEventListener('click', function(){ startOver(); });
    pick.addEventListener('change', function(){ setPop(pick.value); });
    stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);

    /* ---------------------------------------------------- height */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ sceneBox.style.height = ''; return; }
      var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      var below = lines.offsetHeight || 120;
      var hh = Math.round(vh - Math.min(top, vh * 0.32) - below - 16);
      sceneBox.style.height = clamp(hh, vw < 600 ? (vh < 700 ? 360 : 420) : 540, vw < 600 ? 720 : 860) + 'px';
    }
    var roT = 0;
    function onResize(){ clearTimeout(roT); roT = setTimeout(function(){ fitHeight(); relayout(); }, 40); }
    try{ if(window.ResizeObserver) new ResizeObserver(function(){ var w = sceneBox.clientWidth, h = sceneBox.clientHeight; if(G && (w !== G.W || h !== G.H)){ stopAll(); relayout(); } }).observe(sceneBox); }catch(e){}
    window.addEventListener('resize', onResize);

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var th = theo(), st = pileStats(), s = setup(), nn = n(), cw = condWord(th);
      var h = '<p class="sd2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      h += '<h3>What you are looking at</h3><p>Three bands on one scale. <b>The population</b> (top, blue): ' + (isDiff() ? 'two groups, ' + esc(s.names[0]) + ' and ' + esc(s.names[1]) + '.' : kind() === 'prop' ? 'a jar of marbles, exactly ' + T.F(S2.pops[0].p * 100, 0) + '% of them blue (' + esc(S2.pops[0].def.yes || 'yes') + '), so p = ' + T.F(S2.pops[0].p, 2) + '.' : 'a tank of tickets, one per ' + esc(s.def.what || 'value') + '; each column is how common its values are, so the tank’s outline is the population’s shape (' + esc(s.def.shapeWord || '') + '), with μ = ' + T.F(S2.pops[0].mu, 1) + ' and σ = ' + T.F(S2.pops[0].sigma, 1) + '.') + ' <b>One sample</b> (middle, orange): the last random sample of n = ' + nn + ' and its statistic ' + statSym() + '. <b>The pile</b> (bottom, green): the ' + statSym() + ' of every sample so far. That pile is the <b>sampling distribution</b> of ' + statSym() + '.</p>';
      h += '<h3>The numbers for n = ' + nn + '</h3><ul>';
      h += '<li>Center: ' + statSym() + ' is centered at ' + parSym() + ' = ' + vF(th.center) + ' (an unbiased estimator).</li>';
      h += '<li>Spread: ' + sdFormula() + ' = ' + vF(th.sd, kind() === 'prop' ? 4 : 3) + '. Larger samples, smaller spread: four times the n halves it.' + (isDiff() ? ' For a difference of two independent samples the two variances add, so the difference varies more than either statistic.' : '') + '</li>';
      h += '<li>Shape: ' + esc(cw.t) + '. ' + (kind() === 'prop' ? 'For p̂ the large counts condition is np ≥ 10 and n(1 − p) ≥ 10.' : 'For x̄: a normal population gives a normal x̄ for every n; otherwise n ≥ 30 is the usual guide (the Central Limit Theorem), not a law.') + '</li>';
      h += '<li>The 10% condition: sampling without replacement, the formula for the spread holds when n is at most 10% of the population (true for every population here).</li></ul>';
      if(st) h += '<p><b>The pile now</b>: ' + big(st.k) + ' samples, center ' + vF(st.mean) + ', SD ' + vF(st.sd, kind() === 'prop' ? 4 : 3) + '. After 100 samples the green curve is the normal model with the formula’s center and spread, drawn at the pile’s scale; where the condition fails the pile does not follow it.</p>';
      h += '<h3>Keys</h3><p>The n knob takes the arrow keys (Page Up and Down, Home and End). ' + (drawing() ? 'Your population: Tab to the tank, Left and Right pick a bar, Up and Down change it; or drag on the tank.' : 'Pick “Draw your own” under Sample means to drag your own population.') + ' Changing n, the population or the tab starts the pile again.</p>';
      h += '<h3>About</h3><p>Every value comes from a seeded random number generator; each population is exact, so μ, σ and p are its true values. The dots switch to bars of the same height once a column no longer fits.</p>';
      ref.innerHTML = h;
      var hb = ref.querySelector('[data-how]'); if(hb) hb.addEventListener('click', function(){ var x = document.querySelector('.ls-sheet-x, .tk2-sheet-x, [data-ls-close]'); if(x) x.click(); startTour(); });
    }

    function boot(){
      fillPick(); makePops();
      fitHeight(); relayout(true);
      // the landing view: one sample already taken, so no band is empty (the pile builds when the student takes more)
      if(!S2.stats.length){ var sm = oneSample(); S2.sample = sm; sm.spots = sampSpots(sm); S2.stats.push(sm.stat); addDrawn(1); paintSamp(); paintPile(); setCause(); refHtml(); }
      setTimeout(function(){ fitHeight(); relayout(); cueShow(); }, 60);
    }
    function shown(m){
      S2.mode = m;
      if(m !== 'explore'){ stopAll(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ fitHeight(); relayout(true); cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: function(){ stopAll(); },
      _t: { S: S2, G: function(){ return G; }, xs: xs, theo: theo, pileStats: pileStats, n: n, statSym: statSym, parSym: parSym, vF: vF, els: function(){ return { pile: pileEls, samp: sampEls, muLab: muLab, muLine: muLine, sigLab: sigLab }; }, BIN: function(){ return BIN; },
        takeOne: takeOne, pour: pour, setTab: setTab, setPop: function(i){ pick.value = String(i); setPop(i); }, setN: function(i){ nKnob.value(i, true); }, startOver: startOver, busy: busy, finish: function(){ stopAll(); }, cause: cause, setBar: setBar, nKnob: function(){ return nKnob; }, condWord: function(){ return condWord(theo()); } }
    };
  }
  function quiz(host, data){
    var o = { slug: 'sampling-distributions', noun: 'drill',
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      types: [{ value: 'mean', label: 'Sample means' }, { value: 'prop', label: 'Sample proportions' }, { value: 'diff', label: 'Differences' }, { value: 'shape', label: 'Shape and spread (CLT)' }, { value: 'estimator', label: 'Bias and variability' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { mean: 'The sampling distribution of x̄', prop: 'The sampling distribution of p̂', diff: 'A difference of two statistics', shape: 'Which picture is the sampling distribution?', estimator: 'Bias and variability' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){
        var k = s.key, st = api.st, had = !!st.yours; st.yours = null;
        if(k === 'sd') st.sd = true; else if(k === 'shape' || k === 'counts') st.cond = true; else if(k === 'prob') st.prob = true; else if(!had) return;
        if(api.problem.type === 'mean' || api.problem.type === 'prop' || api.problem.type === 'diff') figure(api.fig, api.problem, st);
      },
      // A wrong center is a dashed line; a wrong SD a dashed curve that wide; a wrong probability a tag.
      onTry: function(s, t, api){
        var ty = api.problem.type;
        if(t.right || s.kind !== 'num' || !isFinite(t.value) || !(ty === 'mean' || ty === 'prop' || ty === 'diff')) return;
        api.st.yours = { key: s.key, v: t.value }; figure(api.fig, api.problem, api.st);
      },
      method: function(s, p){
        var g = p.given || {}, H = {
          mean: p.type === 'prop' ? th('The center of $\\hat{p}$ is the population proportion: $\\mu_{\\hat{p}} = p$.') : p.type === 'diff' ? 'The center of a difference is the difference of the centers.' : th('The center of $\\bar{x}$ is the population mean: $\\mu_{\\bar{x}} = \\mu$.'),
          sd: p.type === 'prop' ? th('$\\sigma_{\\hat{p}} = \\sqrt{\\frac{p(1 - p)}{n}}$ with $p = ' + g.p + '$ and $n = ' + g.n + '$.') : p.type === 'diff' ? th('Add the variances, then take the square root: $\\sqrt{\\sigma_1^2 + \\sigma_2^2}$, each the SD of one statistic.') : p.type === 'shape' ? th('$\\sigma_{\\bar{x}} = \\frac{\\sigma}{\\sqrt{n}}$.') : th('$\\sigma_{\\bar{x}} = \\frac{\\sigma}{\\sqrt{n}} = \\frac{' + g.sigma + '}{\\sqrt{' + g.n + '}}$. Your SD is drawn as the dashed curve.'),
          prob: 'Standardize with the mean and SD of the sampling distribution, not of the population, then find the shaded area on the side the question asks.',
          tenpct: 'Sampling without replacement: the sample must be at most 10% of the population for the SD formula.',
          shape: 'Normal population, or n at least 30 (central limit theorem): then the sampling distribution is approximately normal.',
          counts: 'Large counts: np and n(1 − p) both at least 10.',
          pic: 'Larger samples give a narrower, more normal sampling distribution, centered at the population mean.',
          grow: th('The SD has $\\sqrt{n}$ in the denominator.'),
          unbiased: 'An unbiased statistic is centered at the true value: look for dotplots centered on the line.',
          spread: 'Least variability is the narrowest dotplot.', best: 'Prefer unbiased first, then the least variability.'
        };
        return H[s.key] || null;
      }
    };
    T.drill(host, data, o);
  }
  /* The drill's figure, from the problem's own numbers, in three stages so
     it never gives an answer away: the population first (its given mu and
     sigma, or its people), then the sampling distribution's normal model
     once the spread is answered (dashed until its condition is settled, and
     dashed for good when it fails), then the probability shaded. */
  function figure(el, p, st){
    var g = p.figure;
    if(!g){ el.innerHTML = ''; return; }
    var phone = (window.innerWidth || 1280) <= 640, W = phone ? 340 : 600, H = phone ? 360 : 320;
    if(g.kind === 'estimators'){ el.innerHTML = '<figure class="sd-qfig">' + estSvg(g, W, H) + '</figure>'; return; }
    if(g.kind === 'pop'){ el.innerHTML = '<figure class="sd-qfig">' + popSvg(g, W, Math.min(H, 240)) + '</figure>'; return; }
    st = st || {};
    var Y = st.yours, gg = Y && Y.key === 'mean' ? Object.assign({}, g, { yours: Y.v }) : g;
    var svg = st.sd || (Y && Y.key === 'sd') ? modelSvg(gg, st, W, H) : givenSvg(gg, W, H);
    el.innerHTML = '<figure class="sd-qfig">' + svg + (Y && Y.key !== 'sd' && Y.key !== 'mean' ? '<figcaption class="sd-ycap">Yours: ' + esc(T.F(Y.v, 4)) + '</figcaption>' : '') + '</figure>';
  }
  function popSvg(g, W, H){
    var A = S.population(S.POPS[g.pop]), mx = Math.max.apply(null, A.weights), L = 14, pw = W - 28, bh = H - 60, bw = pw / A.weights.length;
    var bars = A.weights.map(function(w, i){ var h = bh * w / mx; return '<rect class="sd-pbar" x="' + (L + i * bw + 0.5).toFixed(1) + '" y="' + (24 + bh - h).toFixed(1) + '" width="' + (bw - 1).toFixed(1) + '" height="' + h.toFixed(1) + '"/>'; }).join('');
    var tk = (P ? P.ticks(A.lo, A.hi, 5) : [A.lo, A.hi]).map(function(v){ var x = L + (v - A.lo) / (A.hi - A.lo) * pw; return '<text class="sd-tk" x="' + x.toFixed(1) + '" y="' + (24 + bh + 18) + '" text-anchor="middle">' + (+v.toFixed(2)) + '</text>'; }).join('');
    return '<svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Histogram of the population: ' + esc(S.POPS[g.pop].shapeWord) + ', mean ' + F(A.mu, 1) + ', standard deviation ' + F(A.sigma, 1) + '"><text class="sd-h sd-c-pop" x="' + L + '" y="14">The population (' + esc(S.POPS[g.pop].unit) + ')</text>' + bars + '<line class="sd-base" x1="' + L + '" x2="' + (L + pw) + '" y1="' + (24 + bh) + '" y2="' + (24 + bh) + '"/>' + tk + '</svg>';
  }
  /* a population density for the givens: normal, or a gamma with the given
     mean and SD (skewed right), mirrored for skewed left */
  function popPdf(q){
    var Dn = Dd();
    if(/normal/.test(q.shape)) return function(x){ return Dn.normPdf((x - q.mu) / q.sigma) / q.sigma; };
    // right: the gamma with exactly this mean and SD (k = (mu/sigma)^2, theta = sigma^2/mu), on x > 0;
    // left: a mirrored gamma (k = 4) with this mean and SD
    var left = /left/.test(q.shape), k = left ? 4 : Math.max(1.5, (q.mu / q.sigma) * (q.mu / q.sigma)), th0 = q.sigma / Math.sqrt(k), shift = q.mu - (left ? -1 : 1) * k * th0;
    return function(x){ var u = left ? shift - x : x - shift; return u > 0 ? Math.exp((k - 1) * Math.log(u) - u / th0 - Dn.lgamma(k) - k * Math.log(th0)) : 0; };
  }
  function curvePts(f, a, b, x, base, hgt, peak){
    var pts = []; for(var i = 0; i <= 140; i++){ var v = a + (b - a) * i / 140; pts.push(x(v).toFixed(1) + ',' + (base - hgt * f(v) / peak).toFixed(1)); }
    return pts;
  }
  function peakOf(f, a, b){ var m = 0; for(var i = 0; i <= 200; i++){ var v = f(a + (b - a) * i / 200); if(v > m) m = v; } return m || 1; }
  function axisSvg(a, b, x, base, L, R){
    var out = '<line class="sd-axis" x1="' + L + '" x2="' + R + '" y1="' + base + '" y2="' + base + '"/>';
    (P ? P.ticks(a, b, 6) : [a, b]).forEach(function(v){ var xx = x(v); out += '<line class="sd-tick" x1="' + xx.toFixed(1) + '" x2="' + xx.toFixed(1) + '" y1="' + base + '" y2="' + (base + 5) + '"/><text class="sd-tk" x="' + xx.toFixed(1) + '" y="' + (base + 18) + '" text-anchor="middle">' + String(+v.toPrecision(6)).replace('-', '−') + '</text>'; });
    return out;
  }
  function peopleSvg(pp, x0, y0, w, h, label){
    var cols = 20, rows = 5, s = Math.min(w / cols, (h - 4) / rows), gx = x0 + (w - cols * s) / 2, yes = M.shuffle(M.rng(11), Array.apply(null, Array(100)).map(function(_, i){ return i; })).slice(0, Math.round(pp.p * 100)), out = '';
    for(var k = 0; k < 100; k++){ var c = k % cols, q = Math.floor(k / cols), hr = s * 0.18, cx = gx + (c + 0.5) * s, yb = y0 + (q + 1) * s;
      out += '<g class="sd-ppl' + (yes.indexOf(k) > -1 ? ' is-yes' : '') + '"><circle cx="' + cx.toFixed(1) + '" cy="' + (yb - s * 0.58).toFixed(1) + '" r="' + hr.toFixed(1) + '"/><path d="M' + (cx - s * 0.27).toFixed(1) + ' ' + (yb - s * 0.06).toFixed(1) + 'a' + (s * 0.27).toFixed(1) + ' ' + (s * 0.26).toFixed(1) + ' 0 0 1 ' + (s * 0.54).toFixed(1) + ' 0z"/></g>'; }
    return out + (label ? '<text class="sd-lab sd-c-pop" x="' + (x0 + w / 2) + '" y="' + (y0 + rows * s + 18).toFixed(1) + '" text-anchor="middle">' + esc(label) + '</text>' : '');
  }
  function givenSvg(g, W, H){
    var L = 16, R = W - 16, out = [], aria;
    if(g.pops[0].p != null){
      // the population(s) as people: 100 each, the proportion colored
      var two = g.pops.length > 1, stack = two && W < 500, gw = two && !stack ? (R - L - 16) / 2 : R - L, gh = stack ? (H - 60) / 2 - 22 : H - 80;
      g.pops.forEach(function(pp, i){ out.push(peopleSvg(pp, stack ? L : L + i * (gw + 16), stack ? 30 + i * (gh + 30) : 34, gw, gh, (two ? 'Group ' + (i + 1) + ': ' : '') + 'p = ' + T.F(pp.p, 2))); });
      aria = 'The population' + (two ? 's' : '') + ' as 100 people each; ' + g.pops.map(function(pp){ return Math.round(pp.p * 100) + ' in 100'; }).join(' and ') + ' are colored.';
      out.unshift('<text class="sd-h sd-c-pop" x="' + L + '" y="16">The population' + (two ? 's' : '') + '</text><text class="sd-read sd-muted" x="' + R + '" y="16" text-anchor="end">' + (two ? 'n₁ = ' + g.n[0] + ', n₂ = ' + g.n[1] : 'n = ' + g.n) + '</text>');
    } else {
      var a = Infinity, b = -Infinity;
      g.pops.forEach(function(q){ a = Math.min(a, q.mu - 3.4 * q.sigma); b = Math.max(b, q.mu + 3.4 * q.sigma); });
      if(g.pops.every(function(q){ return /right/.test(q.shape); })) a = Math.max(a, 0);
      var base = H - 30, top = 40, x = function(v){ return L + (v - a) / (b - a) * (R - L); };
      g.pops.forEach(function(q, i){
        var f = popPdf(q), pk = peakOf(f, a, b), pts = curvePts(f, a, b, x, base, (base - top) * (i ? 0.78 : 1), pk);
        out.push('<polygon class="sd-popfill" points="' + x(a).toFixed(1) + ',' + base + ' ' + pts.join(' ') + ' ' + x(b).toFixed(1) + ',' + base + '"/><polyline class="sd-popline' + (i ? ' is-2' : '') + '" points="' + pts.join(' ') + '"/>');
        var mx = x(q.mu);
        out.push('<line class="sd-mu" x1="' + mx.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y1="' + (top - 6) + '" y2="' + base + '"/><text class="sd-lab sd-c-pop" x="' + (mx + 5).toFixed(1) + '" y="' + (top - 8 + i * 16) + '">' + (g.pops.length > 1 ? 'μ' + (i ? '₂' : '₁') : 'μ') + ' = ' + T.F(q.mu, 1) + '</text>');
      });
      out.push(axisSvg(a, b, x, base, L, R));
      out.unshift('<text class="sd-h sd-c-pop" x="' + L + '" y="16">The population' + (g.pops.length > 1 ? 's' : '') + ' (' + esc(g.unit || '') + ')</text><text class="sd-read sd-muted" x="' + R + '" y="16" text-anchor="end">' + (Array.isArray(g.n) ? 'n₁ = ' + g.n[0] + ', n₂ = ' + g.n[1] : 'n = ' + g.n) + '</text>');
      aria = 'The population distribution' + (g.pops.length > 1 ? 's' : '') + ': ' + g.pops.map(function(q){ return q.shape + ', mean ' + T.F(q.mu, 1) + ', standard deviation ' + T.F(q.sigma, 1); }).join('; and ');
    }
    if(g.yours != null && g.pops[0].p == null){ var gx = x(g.yours); if(gx > L && gx < R) out.push('<line class="stat-yours" x1="' + gx.toFixed(1) + '" x2="' + gx.toFixed(1) + '" y1="' + (top - 6) + '" y2="' + base + '"/><text class="stat-yours-t" x="' + gx.toFixed(1) + '" y="' + (base - 8) + '" text-anchor="middle">yours ' + T.F(g.yours, 2) + '</text>'); }
    else if(g.yours != null) out.push('<text class="stat-yours-t" x="' + R + '" y="' + (H - 6) + '" text-anchor="end">yours: ' + T.F(g.yours, 2) + '</text>');
    return '<svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">' + out.join('') + '</svg>';
  }
  function modelSvg(g, st, W, H){
    var c = g.center, sd = g.sd, L = 16, R = W - 16, base = H - 30, top = 44, Dn = Dd(), out = [];
    var a = c - 4 * sd, b = c + 4 * sd, popLine = '';
    // a single mean: the population on the same axis, so the narrowing shows
    if(g.type === 'mean'){ var q = g.pops[0]; a = Math.min(a, q.mu - 3.2 * q.sigma); b = Math.max(b, q.mu + 3.2 * q.sigma); if(/right/.test(q.shape)) a = Math.max(a, 0); }
    if(g.type === 'prop'){ a = Math.max(a, -0.02); b = Math.min(b, 1.02); }
    var x = function(v){ return L + (v - a) / (b - a) * (R - L); }, f = function(v){ return Dn.normPdf((v - c) / sd) / sd; };
    if(g.type === 'mean'){
      var pf = popPdf(g.pops[0]), pts0 = curvePts(pf, a, b, x, base, (base - top) * 0.42, peakOf(pf, a, b));
      out.push('<polygon class="sd-popfill" points="' + x(a).toFixed(1) + ',' + base + ' ' + pts0.join(' ') + ' ' + x(b).toFixed(1) + ',' + base + '"/><polyline class="sd-popline" points="' + pts0.join(' ') + '"/>');
      popLine = '<text class="sd-lab sd-c-pop" x="' + R + '" y="' + (top + 2) + '" text-anchor="end">population, scaled down</text>';
    }
    var pts = curvePts(f, a, b, x, base, base - top, f(c)), shade = [];
    if(st.prob && g.x != null){
      var lo = g.dir === 'gt' ? Math.max(a, g.x) : a, hi = g.dir === 'gt' ? b : Math.min(b, g.x);
      if(hi > lo){ shade.push(x(lo).toFixed(1) + ',' + base); for(var j = 0; j <= 80; j++){ var u = lo + (hi - lo) * j / 80; shade.push(x(u).toFixed(1) + ',' + (base - (base - top) * f(u) / f(c)).toFixed(1)); } shade.push(x(hi).toFixed(1) + ',' + base); }
    }
    var settled = !!st.cond, solid = settled && g.ok, dS = g.type === 'mean' ? 2 : 3;
    // A wrong SD: its normal curve, dashed, on the same center (until the SD is answered the right one is hidden).
    var Y = st.yours;
    if(Y && Y.key === 'sd' && Y.v > 0){
      var fy = function(v){ return Dn.normPdf((v - c) / Y.v) / Y.v; }, py = curvePts(fy, a, b, x, base, (base - top) * Math.min(1, f(c) > 0 ? fy(c) / f(c) : 1), fy(c));
      out.push('<polyline class="stat-yours" points="' + py.join(' ') + '"/><text class="stat-yours-t" x="' + R + '" y="' + (top + 18) + '" text-anchor="end">yours: SD ' + T.F(Y.v, dS + 1) + '</text>');
      if(!st.sd){ pts = []; }
    }
    if(shade.length) out.push('<polygon class="sd-shade" points="' + shade.join(' ') + '"/>');
    if(pts.length) out.push('<polyline class="sd-curve sd-curve-g' + (solid ? '' : ' is-off') + '" points="' + pts.join(' ') + '"/>');
    out.push('<line class="sd-mu" x1="' + x(c).toFixed(1) + '" x2="' + x(c).toFixed(1) + '" y1="' + (top - 4) + '" y2="' + base + '"/>');
    if(g.type === 'diff' && a < 0 && b > 0) out.push('<line class="sd-zero" x1="' + x(0).toFixed(1) + '" x2="' + x(0).toFixed(1) + '" y1="' + (top - 4) + '" y2="' + base + '"/>');
    if(st.prob && g.x != null) out.push('<line class="sd-xbarl" x1="' + x(g.x).toFixed(1) + '" x2="' + x(g.x).toFixed(1) + '" y1="' + top + '" y2="' + base + '"/>');
    out.push(axisSvg(a, b, x, base, L, R));
    var note = settled && !g.ok ? 'A normal model is not justified here' : !settled ? 'Shape: still to decide' : st.prob && g.x != null ? 'Shaded area = ' + T.F(g.pr, 4) : 'Mean ' + T.F(c, dS) + ', SD ' + T.F(sd, dS + 1);
    out.unshift('<text class="sd-h sd-c-stat" x="' + L + '" y="16">Sampling distribution of ' + esc(g.sym) + '</text><text class="sd-read sd-muted" x="' + L + '" y="34">' + esc(note) + '</text>' + popLine);
    var aria = 'Normal model for ' + g.sym + ': mean ' + T.F(c, dS) + ', standard deviation ' + T.F(sd, dS + 1) + (g.type === 'mean' ? ', drawn over the population curve' : '') + '. ' + note + '.';
    return '<svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">' + out.join('') + '</svg>';
  }
  function estSvg(g, W, H){
    var all = [], L = 34, pw = W - L - 12;
    g.rows.forEach(function(r){ all = all.concat(r.values); });
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), pad = (hi - lo) * 0.04; lo -= pad; hi += pad;
    function x(v){ return L + (v - lo) / (hi - lo) * pw; }
    var rh = (H - 40) / 3, out = [], step = (hi - lo) / Math.floor(pw / 4.2);
    g.rows.forEach(function(r, i){
      var y0 = 8 + i * rh, yb = y0 + rh - 6, cnt = {}, mx = 0;
      r.values.forEach(function(v){ var b = Math.round(v / step); cnt[b] = (cnt[b] || 0) + 1; if(cnt[b] > mx) mx = cnt[b]; });
      var d = Math.min(4.2, (yb - y0 - 4) / mx);
      out.push('<text class="sd-h sd-c-stat" x="4" y="' + ((y0 + yb) / 2 + 5).toFixed(1) + '">' + r.name + '</text>');
      Object.keys(cnt).forEach(function(b){ for(var j = 0; j < cnt[b]; j++) out.push('<circle class="sd-dot" cx="' + x(b * step).toFixed(1) + '" cy="' + (yb - (j + 0.5) * d).toFixed(1) + '" r="' + Math.max(1.2, d / 2 - 0.3).toFixed(1) + '"/>'); });
      out.push('<line class="sd-base" x1="' + L + '" x2="' + (L + pw) + '" y1="' + yb.toFixed(1) + '" y2="' + yb.toFixed(1) + '"/>');
    });
    var tx = x(g.theta);
    out.push('<line class="sd-mu" x1="' + tx.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y1="4" y2="' + (H - 30) + '"/><text class="sd-lab sd-c-pop" x="' + (tx + 4).toFixed(1) + '" y="' + (H - 32) + '">' + esc(g.sym) + ' = ' + T.F(g.theta, g.d) + '</text>');
    (P ? P.ticks(lo, hi, 5) : [lo, hi]).forEach(function(v){ var xx = x(v); out.push('<text class="sd-tk" x="' + xx.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle">' + (+v.toFixed(2)) + '</text>'); });
    return '<svg class="sd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Dotplots of 200 simulated values of each statistic, P, Q and R, with a line at the true value ' + esc(T.F(g.theta, g.d)) + '">' + out.join('') + '</svg>';
  }

  function boot(){
    T.mount(SLUG, function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      T.modes(app, { slug: SLUG, labels: ['Explore', 'Test yourself'],
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApStatSamplingDistributions = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
    });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApStatBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
