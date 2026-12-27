/* Gel Lab (cellbiology/tools/gel-lab.html): docs/tools-v2-gel-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: cut sites set the lengths of the pieces, and small pieces run farther.
   Left, a DNA molecule (a circle or a line) with cut sites the student drags; right, the gel in its tank. Tab 1 moves the sites
   and the bands follow. Tab 2 lays a reading line across the gel onto a graph of distance against size.

   S.st is what is set (lengths in tenths of a kb); A is what the picture shows now: the bend of the DNA, the gaps at the cuts
   and the bands on their way. A band's label is read from where the band is, so the two never disagree.
   Model: CelMath.gelLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.gelLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, SLUG = 'gel-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea: orange the first enzyme, purple the second, green glow the DNA on the gel, yellow the piece you picked,
     red the reading line. a light, b mid, c deep. */
  var CE = { A: ['#FFD3A8', '#DB7A26', '#93430A'], B: ['#DCCBF4', '#7D57B8', '#4A2B80'] }, GLOW = '#A8FFD0', PICK = '#FFD84A', LINE = '#C8321A';
  var C = {
    light: { b0: '#EAF4F8', b1: '#CFE3EA', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', drop: 'rgba(255,255,255,.5)', dropS: 'rgba(90,140,160,.35)', s1: '#2B6C99', s2: '#6FA9CB', s1b: '#1E4D6E', s2b: '#4C86A8', rung: '#8FB2C6', tank: '#DDEBF1', tankS: '#5B7484', buf: '#B9D9E6', paper: '#FFFFFF', grid: '#CADDE8', grid2: '#E4EEF4', ink: '#0B1B33', curve: '#2B6C99', line: LINE, gene: '#2F9A72', geneT: '#14573C' },
    dark: { b0: '#1D323D', b1: '#13232C', lab: '#F4F7F8', halo: 'rgba(12,22,29,.88)', drop: 'rgba(255,255,255,.05)', dropS: 'rgba(160,205,225,.2)', s1: '#7FC0E6', s2: '#4C8DB3', s1b: '#4A86A8', s2b: '#2E6485', rung: '#5C8197', tank: '#2A3E49', tankS: '#8FA9B7', buf: '#23424F', paper: '#16242D', grid: '#35505F', grid2: '#22353F', ink: '#F4F7F8', curve: '#7FC0E6', line: '#FF8A6B', gene: '#57C79C', geneT: '#A9EBCF' }
  }, P;

  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function freshRead(){ return { view: 'read', ladder: X.LADDER, band: 41, mm: 24, log: true }; }
    var EX = { cut: X.start(), read: freshRead() }, tab = 'cut', S = { mode: 'explore', q: null, st: EX.cut, lane: 'AB', hi: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, dnaCv = null, dnaKey = '';

    /* ---- the stage */
    var stage = el('div', 'gl-stage'), WHY = { cut: 'Where the enzymes cut sets how far each piece runs', read: 'Equal steps down the gel are equal factors in size' };
    var head = K.head({ purpose: WHY.cut, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'cut', items: [{ value: 'cut', label: 'Cut the DNA' }, { value: 'read', label: 'Read a size' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'gl-scene', '<svg class="gl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="gl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'gl-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the gel looks like this' }), why = el('div', 'gl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }
    function read(){ return S.st.view === 'read'; }

    /* ---- controls on the picture */
    function button(cls, html, label, fn){ var b = el('button', cls, html); b.type = 'button'; if(label){ b.setAttribute('aria-label', label); b.title = label; } b.addEventListener('click', fn); return b; }
    function pair(label, items, fn){ var g = el('div', 'gl-pair'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); items.forEach(function(i){ var b = button('gl-p', i[1], '', function(){ fn(i[0]); }); b.dataset.v = i[0]; g.appendChild(b); }); return { el: g, set: function(v){ g.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); } }; }
    var bar = el('div', 'gl-bar'); layer.el.appendChild(bar);
    var pShape = pair('Shape of the DNA', [['circle', 'Circle'], ['line', 'Line']], function(v){ if(S.st.shape === v) return; S.st.shape = v; first(); clean(); if(G && G.nar){ var t0 = A.t, g0 = A.gap; layout(true); A.t = t0; A.gap = g0; } T.event('cellbiology-tool-set', { tool: SLUG, what: 'shape' }); sync(); change(); });
    var pScale = pair('Scale of the size axis', [['log', 'Log scale'], ['plain', 'Ordinary scale']], function(v){ S.st.log = v === 'log'; sync(); change(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'scale' }); });
    var bReset = button('gl-b is-ic', K.icon('again'), 'Start over', function(){ EX.cut = S.st = X.start(); S.lane = 'AB'; S.hi = null; if(G && G.nar) layout(true); sync(); change(); });
    var bRun = button('gl-b is-run', K.icon('play') + '<span>Run the gel</span>', '', function(){ first(); tour.did('run'); run0(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'run' }); });
    var bNew = button('gl-b', '<span>New piece</span>', '', function(){ var o = S.st.band, n; do { n = 16 + Math.floor(Math.random() * 110) / 2; } while(Math.abs(n - o) < 8 || X.LADDER.some(function(l){ return Math.abs(X.dist(l) - n) < 2; })); S.st.band = n; change(); run0(); });
    [pShape.el, pScale.el, bReset, bNew, bRun].forEach(function(x){ bar.appendChild(x); });
    // how many sites: one stepper per enzyme
    var step = {}, MAX = 3;
    ['A', 'B'].forEach(function(e){
      var w = el('div', 'gl-step is-' + e, '<b class="gl-sn"></b>'), row = el('div', 'gl-sr'), n = el('span', 'gl-sv');
      var m = button('gl-sb', '−', 'Take away a site', function(){ add(e, -1); }), p = button('gl-sb', '+', 'Add a site', function(){ add(e, 1); }); w.setAttribute('role', 'group');
      [m, n, p].forEach(function(x){ row.appendChild(x); }); w.appendChild(row); layer.el.appendChild(w); step[e] = { el: w, n: n, m: m, p: p, name: w.querySelector('b') };
    });
    function add(e, d){
      var st = S.st, a = st[e]; first(); if(d < 0){ if(!a.length) return; a.pop(); } else { if(a.length >= MAX) return; var c = null, best = -1; for(var u = 1; u < st.L; u++) if(free(e, a.length, u)){ var g = Math.min.apply(null, a.concat(st.shape === 'line' ? [0, st.L] : [], [u + st.L * 2]).map(function(x){ return gap(x, u); })), h = Math.min.apply(null, st[e === 'A' ? 'B' : 'A'].concat([u + st.L * 2]).map(function(x){ return gap(x, u); })); g += Math.min(h, 4) * 0.4; if(g > best){ best = g; c = u; } } if(c == null) return; a.push(c); }
      touched(); S.hi = null; sync(); change();
    }
    function gap(x, u){ var d = Math.abs(x - u); return S.st.shape === 'circle' && d <= S.st.L ? Math.min(d, S.st.L - d) : d; }
    function free(e, i, u){ var st = S.st; if(st.shape === 'line' && (u < 1 || u > st.L - 1)) return false; return st[e].every(function(x, j){ return j === i || gap(x, u) >= 3; }) && st[e === 'A' ? 'B' : 'A'].every(function(x){ return gap(x, u) >= 1; }); }
    function clean(){ if(S.st.shape === 'line') ['A', 'B'].forEach(function(e){ S.st[e].forEach(function(u, i){ if(u < 1){ for(var q = 1; q < S.st.L; q++) if(free(e, i, q)){ S.st[e][i] = q; break; } } }); }); }
    // the lanes: what is in the tube
    var heads = {}; ['A', 'B', 'AB'].forEach(function(k){ heads[k] = button('gl-h is-' + k, '', '', function(){ if(S.lane === k) return; S.lane = k; S.hi = null; tour.did('lane'); sync(); change(); }); layer.el.appendChild(heads[k]); });
    // a knob per site
    var kn = { A: [], B: [] };
    ['A', 'B'].forEach(function(e){ for(var i = 0; i < MAX; i++) (function(i){
      var h = K.handle(layer, { key: 'cel-gl-site', label: 'Cut site', value: 0, min: 0, step: 1, chip: false, quiet: false,
        at: function(v){ return G && !read() ? pos(v, off(e)) : null; }, dir: function(v){ return G && !read() ? pos(v, 0)[2] * 180 / PI : 0; },
        pick: function(x, y, v){ var b = null, d0 = 1e9; for(var u = 0; u < S.st.L; u++) if(free(e, i, u)){ var p = pos(u, off(e)), d = Math.hypot(p[0] - x, p[1] - y); if(d < d0){ d0 = d; b = u; } } return b == null ? v : b; },
        keys: function(v, key, big){ var d = /^Arrow(Right|Up)$/.test(key) ? 1 : /^Arrow(Left|Down)$/.test(key) ? -1 : key === 'PageUp' ? 10 : key === 'PageDown' ? -10 : 0, L = S.st.L, u; if(!d) return key === 'Home' || key === 'End' ? null : undefined; if(big) d *= 10;
          for(u = v + d; ; u += d > 0 ? 1 : -1){ if(S.st.shape === 'line' && (u < 1 || u > L - 1)) return null; var q = ((u % L) + L) % L; if(free(e, i, q)) return q; if(Math.abs(u - v) > L) return null; } },
        valuetext: function(v){ return 'at ' + X.kb(v) + ' of ' + X.kb(S.st.L) + ' kilobases'; }, onInput: function(v){ S.st[e][i] = v; S.hi = null; first(); tour.did('site'); touched(); change(true); } });
      h.el.classList.add('is-' + e); kn[e].push(h); })(i); });
    var kr = K.handle(layer, { key: 'cel-gl-read', label: 'Reading line, millimeters from the wells', value: 24, min: 6, max: 86, step: 0.5, chip: false,
      at: function(v){ return G && read() ? [G.hx, yMm(v)] : null; }, dir: function(){ return 90; }, pick: function(x, y){ var v = clamp(Math.round((y - G.y0) / G.sc * 2) / 2, 6, 86); return Math.abs(v - S.st.band) <= 1 ? S.st.band : v; },
      keys: function(v, k, big){ var d = k === 'ArrowDown' || k === 'ArrowRight' ? 0.5 : k === 'ArrowUp' || k === 'ArrowLeft' ? -0.5 : k === 'PageDown' ? 5 : k === 'PageUp' ? -5 : k === 'Home' ? -99 : k === 'End' ? 99 : 0; return d ? clamp(v + d * (big ? 10 : 1), 6, 86) : undefined; },
      valuetext: function(v){ return v + ' millimeters'; }, tag: function(v){ return M.fmt(v, 3) + ' mm'; }, tagSide: function(v){ return v > 76 ? 'up' : 'down'; }, onInput: function(v){ S.st.mm = v; first(); tour.did('line'); change(true); } }); kr.el.classList.add('is-L');
    function off(e){ return (e === 'A' ? 1 : -1) * (G ? G.ko : 30); }
    function touched(){ if(S.q) S.q.touched(); }
    function canMove(){ return !S.q || S.q.p.type === 'map' && !S.q.done; }
    function lanes(){ // what each lane of the gel holds
      var st = S.st, q = S.q, p = q && q.p; if(read()) return [{ head: 'Your piece', bp: [X.size(st.band)] }];
      function L(k, h){ return { key: k, head: h, ps: st.shape === 'circle' && !X.cutsOf(st, k).length ? null : X.digest(st, k), lab: true }; }
      function fix(h, ls, lab){ return { head: h, ps: ls.map(function(l){ return { from: -1, len: l }; }), lab: lab }; }
      if(!p) return [L('A', st.names[0]), L('B', st.names[1]), L('AB', 'Both')];
      if(p.type === 'pieces') return [{ head: p.lane === 'AB' ? p.st.names.join(' + ') : p.st.names[0], ps: q.done ? X.digest(p.st, p.lane) : [], lab: q.done, q: !q.done }];
      if(p.type === 'lane') return p.lanes.map(function(l, i){ var o = fix(String(i + 1), l, q.done && i === p.key); o.on = q.done && i === p.key; return o; });
      if(p.type === 'count') return [fix(p.st.names[0], X.lens(X.digest(p.st, 'A')), true)];
      if(p.type === 'orient') return [fix(p.st.names[0], p.seen, true)];
      return ['A', 'B', 'AB'].map(function(k, i){ var o = fix(i < 2 ? p.st.names[i] : 'Both', p.goal[k], true); if(q.show && !q.done && !(st.shape === 'circle' && !X.cutsOf(st, k).length)) o.own = X.lens(X.digest(st, k)); return o; });
    }
    function sync(){
      var q = S.q, st = S.st, rd = read(), mv = canMove() && !rd; layer.el.classList.toggle('is-read', rd);
      ['A', 'B'].forEach(function(e, k){ kn[e].forEach(function(h, i){ var on = mv && i < st[e].length; h.hide(!on); if(on){ h.knob.setAttribute('aria-label', st.names[k] + ' site ' + (i + 1)); h.knob.setAttribute('aria-valuemax', String(st.L)); h.el.classList.toggle('is-out', !cutsNow(e)); h.value(st[e][i]); } });
        step[e].el.hidden = !mv; if(mv){ step[e].name.textContent = st.names[k] + (G && G.nar ? '' : ' sites'); step[e].n.textContent = st[e].length; step[e].el.setAttribute('aria-label', st.names[k] + ' sites: ' + st[e].length); step[e].m.disabled = !st[e].length; step[e].p.disabled = st[e].length >= MAX; } });
      ['A', 'B', 'AB'].forEach(function(k, i){ var b = heads[k]; b.hidden = rd || !!q; if(!b.hidden){ b.textContent = i < 2 ? st.names[i] : 'Both'; b.setAttribute('aria-label', 'Lane ' + (i + 1) + ': cut with ' + (i < 2 ? st.names[i] : st.names.join(' and '))); b.setAttribute('aria-pressed', String(S.lane === k)); } });
      bar.hidden = !!q; pShape.el.hidden = bReset.hidden = bRun.hidden = rd; pScale.el.hidden = bNew.hidden = !rd; if(!rd) pShape.set(st.shape); else pScale.set(st.log ? 'log' : 'plain');
      kr.hide(!rd || !!q && q.done); if(rd) kr.value(st.mm);
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600, rd = read(); if(S.q){ scene.style.height = (ph ? rd ? 430 : S.q.p.type === 'map' ? 560 : 520 : rd ? 560 : 680) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 20 : 104)), ph ? rd ? 520 : 610 : 560, ph ? rd ? 560 : 640 : 720) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var rd = read(), q = S.q, nar = W < (q && !rd ? 800 : 620), mv = canMove(), g = { W: W, H: H, nar: nar, rd: rd }, m = nar ? 5 : 14, by = q ? 0 : nar ? 50 : 58, foot = q && window.innerWidth >= 1000 ? 40 : 0; // the frame's full screen button has the corner
      // the tank, then the DNA (or the graph) beside it; on a phone the DNA lies above the tank
      if(rd){ var gw = nar ? W * 0.49 : clamp(W * 0.4, 330, 560); g.tank = [m, by || m, gw - m, H - (by || m) - m - foot]; g.paper = [gw + (nar ? 4 : 14), by || m, W - gw - m - (nar ? 4 : 14), H - (by || m) - m - foot]; g.hx = gw + (nar ? 2 : 7); }
      else if(nar){ var dh = q ? clamp(H * 0.45, mv ? 256 : 226, 330) : 288; g.tank = [m, dh, W - 2 * m, H - dh - m]; g.dna = [0, by ? 40 : 0, W, dh]; }
      else { gw = clamp(W * (q ? 0.55 : 0.48), 330, 660); if(q && !/lane|map/.test(q.p.type)) gw = clamp(W * 0.36, 280, 400); g.tank = [W - gw, m, gw - m, H - 2 * m - foot]; g.dna = [0, by, W - gw - 4, H - (mv ? 74 : 0)]; }
      var t = g.tank, hd = nar ? rd ? 34 : 50 : rd ? 42 : 56, ft = nar ? 24 : 32; g.slab = [t[0] + (nar ? 6 : 14), t[1] + hd, t[2] - (nar ? 12 : 28), t[3] - hd - ft]; g.wy = g.slab[1] + (nar ? 7 : 11); g.y0 = g.wy + (nar ? 5 : 8); g.sc = (g.slab[1] + g.slab[3] - 6 - g.y0) / 89;
      g.lc = rd ? nar ? 56 : 92 : nar || g.tank[2] < 380 ? 38 : 50; g.n = lanes().length; g.cw = Math.min((g.slab[2] - g.lc - 4) / (g.n + 1), rd ? 170 : 150); g.lx = g.slab[0] + g.lc + Math.max(0, (g.slab[2] - g.lc - g.cw * (g.n + 1)) / 2); g.hy = t[1] + (nar ? 3 : 5);
      if(g.paper){ var p = g.paper; g.ax = [p[0] + (nar ? 17 : 34), p[0] + p[2] - (nar ? 20 : 36)]; g.ay = g.y0 + 88 * g.sc; }
      if(g.dna){ var d = g.dna, kr2 = mv ? 48 : 40; g.ko = nar ? 22 : 34; g.amp = nar ? 5.5 : 9.5; g.per = nar ? 17 : 29; var side = nar ? mv ? 76 : 64 : mv ? 84 : 104, w = d[2] - d[0], h = d[3] - d[1]; g.R = clamp(Math.min((h - 2 * (nar ? (mv ? 39 : 38) : kr2 + 18)) / 2, w / 2 - side), 50, 225); g.c = [(d[0] + d[2]) / 2, (d[1] + d[3]) / 2]; g.lw = Math.min(w - (nar ? 60 : 90), 640); g.lift = nar && mv ? 26 : 0; }
      g.flat = nar && !rd && S.st.shape === 'line';
      layer.el.classList.toggle('is-nar', nar); G = g; bg = null; dnaKey = ''; ['A', 'B'].forEach(function(e, i){ var x = step[e].el.style; if(!g.dna) return; if(g.flat){ x.width = (W / 2 - 9) + 'px'; x.left = (i ? W / 2 + 4 : 5) + 'px'; x.top = (g.dna[3] - 57) + 'px'; } else if(nar){ x.width = ''; x.left = (i ? W - 62 : 4) + 'px'; x.top = (g.c[1] - 68) + 'px'; } else { var wd = Math.min(196, g.dna[2] / 2 - 14); x.left = (i ? g.dna[2] - wd - 4 : 12) + 'px'; x.top = (H - 64) + 'px'; x.width = wd + 'px'; } step[e].el.classList.toggle('is-v', nar && !g.flat); });
      ['A', 'B', 'AB'].forEach(function(k, i){ var x = heads[k].style; x.left = (g.lx + g.cw * (i + 1) + 3) + 'px'; x.width = (g.cw - 6) + 'px'; x.top = g.hy + 'px'; });
      if(A.t == null) snap(); A.dy = cueDy(); bandsTo(force === 'new' || !A.bands.length); if(!read()) sync(); place(); labels(); paint(); requestAnimationFrame(place); // once more when the picture has its new size
    }
    function laneX(i){ return G.lx + G.cw * (i + (G.cw < 92 && !G.rd ? 0.38 : 0.5)); } // 0 is the ladder
    function yMm(mm){ return G.y0 + mm * G.sc; }
    function place(){ if(!G) return; ['A', 'B'].forEach(function(e){ kn[e].forEach(function(h){ if(!h.el.hidden) h.place(); }); }); if(!kr.el.hidden) kr.place(); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }
    // a place on the DNA: u along it, o away from it (outside of a circle, above a line) -> [x, y, angle, nx, ny]
    function pos(u, o){
      var t = A.t, f = u / S.st.L; if(t < 0.004) return [G.c[0] - G.lw / 2 + f * G.lw, G.c[1] - G.lift - o, 0, 0, -1];
      var th = 2 * PI * t, len = mix(G.lw, 2 * PI * G.R, t), r = len / th, a = (f - 0.5) * th, yc = -r * (1 + Math.cos(th / 2)) / 2, x = (r + o) * Math.sin(a), y = -(r + o) * Math.cos(a) - yc, w = PI * ease(t), cs = Math.cos(w), sn = Math.sin(w); return [G.c[0] + x * cs - y * sn, G.c[1] - (1 - t) * G.lift + x * sn + y * cs, a + w, Math.sin(a + w), -Math.cos(a + w)];
    }
    function pxLen(){ return mix(G.lw, 2 * PI * G.R, A.t); }

    /* ================================================================ what moves */
    var A = { dy: 0, t: null, bands: [], own: [], gap: {}, run: null, log: 1, mm: 24, fade: 1 }, raf = 0, last = 0, now0 = 0;
    function cutsNow(e){ return !!S.lane && S.lane.indexOf(e) >= 0; }
    function wantT(){ return S.st.shape === 'line' ? 0 : 1; }
    function gapWant(k){ var e = k[0], i = +k[1]; return i < S.st[e].length && cutsNow(e) ? 1 : 0; }
    function snap(){ A.dy = cueDy(); A.t = wantT(); A.log = S.st.log === false ? 0 : 1; A.mm = S.st.mm; ['A0', 'A1', 'A2', 'B0', 'B1', 'B2'].forEach(function(k){ A.gap[k] = read() ? 0 : gapWant(k); }); }
    function bandsTo(fast){ // each lane's bands: a new one starts where the piece it came from was
      if(!G) return; var out = [];
      lanes().forEach(function(l, i){
        var want = []; if(l.bp) want = l.bp.map(function(b){ return { mm: X.dist(b), n: 1, bp: b, mid: 0 }; });
        else if(l.ps === null) want = X.whole(S.st.L).map(function(u, j){ return { mm: X.dist(u * 100), n: 1, u: S.st.L, name: j ? 'coiled' : 'open', dim: !j, mid: j }; });
        else { var seen = {}; l.ps.forEach(function(p){ if(seen[p.len]){ seen[p.len].n++; seen[p.len].ps.push(p); return; } want.push(seen[p.len] = { mm: X.dist(p.len * 100), n: 1, u: p.len, mid: p.from + p.len / 2, ps: [p] }); }); }
        var old = A.bands.filter(function(b){ return b.i === i && !b.off; });
        want.forEach(function(w){ var b = { i: i, to: w.mm, mm: w.mm, a: 1, n: w.n, u: w.u, bp: w.bp, name: w.name, dim: w.dim, ps: w.ps, mid: w.mid, lab: l.lab };
          if(!fast && old.length){ var o = old.slice().sort(function(x, y){ return dMid(x, w.mid) - dMid(y, w.mid); })[0]; b.mm = o.mm; b.a = o.a; } else if(!fast) b.a = 0; out.push(b); });
      });
      A.bands = out; A.own = []; lanes().forEach(function(l, i){ (l.own || []).forEach(function(u){ A.own.push({ i: i, mm: X.dist(u * 100), u: u }); }); });
    }
    function dMid(b, m){ var L = S.st.L || 100, d = Math.abs(b.mid - m) % L; return Math.min(d, L - d); }
    function change(drag){ words(); if(K.reduced()){ if(A.run != null){ A.run = null; } snap(); bandsTo(true); if(!drag) A.fade = 0.25; labels(); place(); paint(); if(A.fade < 1) go(); return; } bandsTo(); labels(); go(); }
    function go(){ if(!raf && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    var LOAD = 1.1, RUN = 3.6;
    function run0(){ if(K.reduced()){ A.fade = 0; go(); return; } A.run = 0; words(); go(); }
    function runF(){ return A.run == null ? 1 : clamp((A.run - LOAD) / RUN, 0, 1); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, busy = false, want; last = t; now0 += dt;
      function to(v, w, rate, sm){ if(Math.abs(w - v) < 1e-4) return w; busy = true; if(sm){ var n = mix(v, w, 1 - Math.exp(-dt * sm)); return Math.abs(w - n) < rate ? w : n; } return v + clamp(w - v, -dt * rate, dt * rate); }
      if(!read()){ want = wantT(); var t0 = A.t; A.t = to(A.t, want, 1.4); if(A.t !== t0){ place(); labels(); } Object.keys(A.gap).forEach(function(k){ A.gap[k] = to(A.gap[k], gapWant(k), 4.5); }); }
      else { A.log = to(A.log, S.st.log ? 1 : 0, 1.7); A.mm = to(A.mm, S.st.mm, 0.05, 30); }
      A.bands.forEach(function(b){ b.mm = to(b.mm, b.to, 0.02, 9); b.a = to(b.a, 1, 3); }); A.fade = to(A.fade, 1, 3); A.dy = to(A.dy, cueDy(), 0.4, 12);
      if(A.run != null){ A.run += dt; busy = true; if(A.run >= LOAD + RUN + 0.15){ A.run = null; words(); } }
      paint(); if(busy && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ labels on the DNA: they look for room */
    var pills = [];
    function labels(){
      pills.forEach(function(p){ p.on = false; }); if(!G || !G.dna || read() || A.t == null){ pills.forEach(function(p){ p.el.hidden = true; }); return; }
      var st = S.st, q = S.q, nar = G.nar, list = [], avoid = [], mv = canMove(), type = q && q.p.type;
      function box(x, y, w, h){ return [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; }
      ['A', 'B'].forEach(function(e, k){ st[e].forEach(function(u){ var p = pos(u, off(e)); if(mv) avoid.push(box(p[0], p[1], nar ? 36 : 42, nar ? 36 : 42)); else { p = pos(u, 0); avoid.push(box(p[0], p[1], 26, 26)); }
        var tx = /pieces|lane/.test(type) ? st.names[k] + ' ' + X.kb(u) : mv && (nar || G.dna[2] < 400) ? '' : st.names[k]; if(tx) list.push({ k: 's' + e + u, t: tx, u: u, cls: 'is-' + e, side: e === 'A' ? 1 : -1, far: mv ? G.ko + 21 : nar ? 18 : 30, site: true }); }); });
      if(!q || type === 'map' || q.done && S.lane) if(!(st.shape === 'circle' && !X.cutsOf(st, S.lane).length)) X.digest(st, S.lane).forEach(function(p, i){ list.push({ k: 'p' + i, t: X.kb(p.len) + ' kb', u: p.from + p.len / 2, p: p, cls: 'is-p', far: 0, side: 1 }); });
      if(S.gene) list.push({ k: 'g', t: 'gene', u: S.gene.from + S.gene.len / 2, cls: 'is-g', side: 1, far: 0 });
      if(mv){ ['A', 'B'].forEach(function(e){ var r = step[e].el, x = parseFloat(r.style.left), y = parseFloat(r.style.top); avoid.push([x, y, x + (nar && !G.flat ? 58 : parseFloat(r.style.width)), y + (nar && !G.flat ? 136 : 56)]); }); }
      if(!q) avoid.push([0, 0, G.dna[2], nar ? 48 : 54]);
      if(st.shape === 'circle') avoid.push(box(G.c[0], G.c[1], nar ? 52 : 96, nar ? 24 : 54)); else avoid.push(box(G.c[0], G.c[1] + (nar ? G.lift ? 40 : 78 : 132), 160, 26));
      if(/pieces|lane/.test(type)){ var z = pos(0, 0); avoid.push(box(z[0], z[1], 34, 44)); }
      var B = [5, 5, G.dna[2] - 5, G.dna[3] - 3], fs = nar ? 12.5 : 15, D = []; for(var d0 = 0; d0 < 60; d0++) D.push(pos(st.L * (d0 + 0.5) / 60, 0));
      list.forEach(function(l){
        var w = textW(l.t, fs) + (nar ? 13 : 20), h = nar ? 22 : 28, best = null, du = 13 / pxLen() * st.L, N = [0, 1, -1, 2, -2, 3, -3, 5, -5, 7, -7].map(function(j){ var n = pos(l.u + j * du, 0); n.j = j; n.e = Math.abs(n[3]) * w / 2 + Math.abs(n[4]) * h / 2; return n; });
        [l.side, -l.side].forEach(function(sd, a){ [0, 1, 2, 3].forEach(function(o){ N.forEach(function(n){
          var j = n.j, r = sd * ((l.far && a === 0 ? l.far : G.amp + (nar ? 3 : 7)) + o * (nar ? 14 : 24) + n.e), p = [n[0] + n[3] * r, n[1] + n[4] * r], b = box(p[0], p[1], w, h), cost = Math.abs(j) * 5 + o * 14 + a * 9;
          avoid.forEach(function(v){ var ox = Math.min(b[2], v[2]) - Math.max(b[0], v[0]) + 3, oy = Math.min(b[3], v[3]) - Math.max(b[1], v[1]) + 3; if(ox > 0 && oy > 0) cost += 90 + ox * oy; }); cost += 12 * (Math.max(0, B[0] - b[0]) + Math.max(0, b[2] - B[2]) + Math.max(0, B[1] - b[1]) + Math.max(0, b[3] - B[3]));
          D.forEach(function(d){ if(d[0] > b[0] - 5 && d[0] < b[2] + 5 && d[1] > b[1] - 5 && d[1] < b[3] + 5) cost += 45; });
          if(!best || cost < best.c) best = { c: cost, p: p, b: b, sd: sd }; }); }); });
        avoid.push(best.b); l.at = best.p;
        var pl = pills.filter(function(x){ return x.k === l.k; })[0]; if(!pl){ pl = { k: l.k, el: l.p ? button('gl-pill', '', '', function(){ pickPiece(pl.p); }) : el('span', 'gl-pill') }; pills.push(pl); layer.el.insertBefore(pl.el, layer.el.firstChild); pl.el.style.left = best.p[0] + 'px'; pl.el.style.top = best.p[1] + 'px'; }
        pl.on = true; pl.p = l.p; pl.u = l.u; pl.at = best.p; pl.el.hidden = false; pl.el.className = 'gl-pill ' + l.cls + (l.site && S.lane && !cutsNow(l.k[1]) ? ' is-idle' : ''); pl.el.textContent = l.t; if(l.p){ pl.el.setAttribute('aria-pressed', String(!!S.hi && S.hi.from === l.p.from && S.hi.len === l.p.len)); pl.el.setAttribute('aria-label', l.t + ' piece, show its band'); } pl.el.style.left = best.p[0].toFixed(1) + 'px'; pl.el.style.top = best.p[1].toFixed(1) + 'px';
      });
      pills.filter(function(p){ return !p.on; }).forEach(function(p){ if(p.el === document.activeElement) try{ scene.focus(); }catch(e){} p.el.remove(); }); pills = pills.filter(function(p){ return p.on; });
    }
    function pickPiece(p){ S.hi = S.hi && S.hi.from === p.from && S.hi.len === p.len ? null : p; tour.did('piece'); labels(); if(S.hi) say(X.kb(p.len) + ' kilobase piece: its band is ' + Math.round(X.dist(p.len * 100)) + ' millimeters from the wells.'); paint(); }
    scene.addEventListener('click', function(e){ // a band on the gel can be picked as well
      if(!G || read() || S.q || A.run != null || e.target.closest('button,.tk2-handle')) return; var r = scene.getBoundingClientRect(), k = r.width / G.W || 1, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, hit = null; A.bands.forEach(function(b){ var d = Math.abs(yMm(b.mm) - y); if(b.ps && Math.abs(laneX(b.i + 1) - x) < G.cw / 2 && d < 14 && (!hit || d < hit.d)) hit = { d: d, b: b }; });
      if(hit){ S.lane = ['A', 'B', 'AB'][hit.b.i]; S.hi = null; sync(); var p = hit.b.ps[0]; change(); pickPiece(p); } else if(S.hi){ S.hi = null; labels(); paint(); }
    });
    // the band in lane i that holds the stretch of DNA picked
    function hiBands(){ if(!S.hi || S.q && S.q.p.type === 'map') return []; var L = S.st.L, m = (S.hi.from + S.hi.len / 2) % L; return A.bands.filter(function(b){ return (b.ps || []).some(function(p){ var d = (m - p.from + 2 * L) % L; return d < p.len; }); }); }

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo){ c.lineWidth = 4; c.strokeStyle = o.halo === true ? P.halo : o.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); }
    var TW = {}; function textW(t, fs){ var k = fs + font + t; if(TW[k] == null){ cx.font = '900 ' + fs + 'px ' + font; TW[k] = cx.measureText(t).width; } return TW[k]; }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, nar = G.nar, r = M.rng(5), g, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(G.dna){ // the drop the DNA lies in, with free enzymes of both kinds
        var d = G.dna, w = d[2] - 8, h = d[3] - 6; c.save(); c.beginPath(); c.ellipse(w / 2 + 2, G.c[1], w * 0.56, h * (nar ? 0.62 : 0.52), 0, 0, 7); g = c.createRadialGradient(w * 0.4, G.c[1] - h * 0.25, 10, w / 2, G.c[1], w * 0.62); g.addColorStop(0, dark() ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.95)'); g.addColorStop(1, P.drop); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = P.dropS; c.stroke(); c.restore();
        var put = []; for(i = 0; i < (nar ? 40 : 90) && put.length < (nar ? 10 : 24); i++){ var x = r() * d[2], y = d[1] + r() * (d[3] - d[1]), far = S.st.shape === 'line' ? Math.abs(y - G.c[1]) - 20 : Math.hypot(x - G.c[0], y - G.c[1]) - G.R; if(far < (nar ? 34 : 74) || S.st.shape === 'line' && Math.abs(x - G.c[0]) < 110 && y > G.c[1] && y < G.c[1] + 165 || put.some(function(q){ return Math.hypot(q[0] - x, q[1] - y) < (nar ? 34 : 62); })) continue; put.push([x, y]); c.save(); c.globalAlpha = dark() ? 0.16 : 0.2; c.translate(x, y); c.rotate(r() * 6); enzyme(c, i % 2 ? 'B' : 'A', nar ? 0.5 : 0.8, -1.6); c.restore(); }
      }
      // the tank: clear walls, buffer, a wire at each end
      var t = G.tank, b = G.slab; c.save(); c.shadowColor = 'rgba(6,24,38,.38)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rr(c, t[0], t[1], t[2], t[3], nar ? 13 : 20); c.fillStyle = P.tank; c.fill(); c.restore();
      rr(c, t[0], t[1], t[2], t[3], nar ? 13 : 20); c.lineWidth = 2; c.strokeStyle = P.tankS; c.stroke(); var e = nar ? 3 : 6; rr(c, t[0] + e, t[1] + e, t[2] - 2 * e, t[3] - 2 * e, nar ? 10 : 15); g = c.createLinearGradient(t[0], t[1], t[0] + t[2], t[1] + t[3]); g.addColorStop(0, P.buf); g.addColorStop(0.5, dark() ? '#1C3743' : '#D5EAF2'); g.addColorStop(1, P.buf); c.fillStyle = g; c.fill();
      [[b[1] - (nar ? 4 : 6), '#20303C', '−'], [b[1] + b[3] + (nar ? 8 : 11), '#C2260B', '+']].forEach(function(q, j){ c.beginPath(); c.moveTo(b[0] + (nar ? 14 : 22), q[0]); c.lineTo(b[0] + b[2] - 4, q[0]); c.lineWidth = nar ? 2 : 2.5; c.strokeStyle = dark() ? '#C6D3DA' : '#6E7F8A'; c.stroke(); var R = nar ? 9 : 13, X0 = b[0] + (nar ? 9 : 13), Y0 = q[0] + (j ? 1 : nar ? -5 : -8); c.beginPath(); c.arc(X0, Y0, R, 0, 7); c.fillStyle = q[1]; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = nar ? 2 : 2.8; c.beginPath(); c.moveTo(X0 - R * 0.5, Y0); c.lineTo(X0 + R * 0.5, Y0); if(j){ c.moveTo(X0, Y0 - R * 0.5); c.lineTo(X0, Y0 + R * 0.5); } c.stroke(); });
      // the slab of agarose, with a lit edge, and its wells
      c.save(); c.shadowColor = 'rgba(0,10,22,.55)'; c.shadowBlur = 9; c.shadowOffsetY = 4; rr(c, b[0], b[1], b[2], b[3], nar ? 5 : 8); g = c.createLinearGradient(0, b[1], 0, b[1] + b[3]); g.addColorStop(0, '#26365A'); g.addColorStop(0.5, '#1B2946'); g.addColorStop(1, '#152038'); c.fillStyle = g; c.fill(); c.restore();
      rr(c, b[0] + 1, b[1] + 1, b[2] - 2, b[3] - 2, nar ? 4 : 7); c.lineWidth = 1.5; c.strokeStyle = 'rgba(150,185,235,.5)'; c.stroke(); c.save(); rr(c, b[0], b[1], b[2], b[3], 8); c.clip(); g = c.createLinearGradient(b[0], b[1], b[0] + b[2] * 0.6, b[1] + b[3] * 0.4); g.addColorStop(0, 'rgba(170,205,255,.15)'); g.addColorStop(1, 'rgba(170,205,255,0)'); c.fillStyle = g; c.fillRect(b[0], b[1], b[2], b[3]); c.fillStyle = '#9FC0F2'; for(i = 0; i < 260; i++){ c.globalAlpha = 0.03 + r() * 0.05; c.beginPath(); c.arc(b[0] + r() * b[2], b[1] + r() * b[3], 0.7 + r() * 1.6, 0, 7); c.fill(); } c.restore();
      for(i = 0; i <= G.n; i++){ var ww = wellW(), wx = laneX(i) - ww / 2, wh = nar ? 6 : 9; rr(c, wx, G.wy - wh / 2, ww, wh, 2); c.fillStyle = '#070D1A'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(165,195,240,.75)'; c.stroke(); }
      // names of the lanes that are not buttons
      var hs = nar ? 12.5 : 15.5, hy = G.hy + (nar ? 17 : 21); if(G.rd) hy = t[1] + (nar ? 16 : 20); txt(c, laneX(0), hy, 'Ladder', { s: fit(c, 'Ladder', hs), w: 900 }); if(S.q || G.rd) lanes().forEach(function(l, j){ txt(c, laneX(j + 1), hy, l.head, { s: fit(c, l.head, hs), w: 900 }); });
      // the ladder's sizes
      var L = ladder(), bp = G.rd; L.forEach(function(x){ txt(c, G.slab[0] + G.lc - (nar ? 1 : 4), yMm(X.dist(x)), bp ? X.comma(x) : String(x / 1000), { al: 'right', s: nar ? 12 : 14, w: 800, fg: '#E8F1FF' }); }); txt(c, G.slab[0] + (nar ? 5 : 8), G.wy, bp ? 'bp' : 'kb', { al: 'left', s: nar ? 12 : 13.5, w: 800, fg: '#B9CDEB' });
      if(G.paper) paperBg(c);
      return v;
    }
    function fit(c, t, fs){ c.font = '900 ' + fs + 'px ' + font; return Math.max(10, Math.min(fs, fs * (G.cw * (G.n === 1 ? 1.12 : 1) - 5) / c.measureText(t).width)); }
    function ladder(){ return S.st.ladder || X.LADDER; }
    function wellW(){ return Math.min(G.cw * (G.rd ? 0.5 : 0.41), 72); }
    function band(c, x, mm, bright, o){ // a glowing band; a short piece spreads a little more
      var w = wellW() * 0.94, y = yMm(mm), h = (G.nar ? 4 : 6.5) + mm * (G.nar ? 0.012 : 0.03); if(!bright) return; o = o || {}; var g; c.save();
      g = c.createRadialGradient(0, 0, 1, 0, 0, w * 0.72); g.addColorStop(0, 'rgba(110,255,180,' + 0.32 * bright + ')'); g.addColorStop(1, 'rgba(110,255,180,0)'); c.translate(x, y); c.scale(1, 0.34); c.fillStyle = g; c.fillRect(-w, -w, 2 * w, 2 * w); c.restore();
      c.globalAlpha = bright; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = o.col || GLOW; c.fill(); rr(c, x - w * 0.42, y - h * 0.22, w * 0.84, h * 0.44, h * 0.2); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); c.globalAlpha = 1;
    }
    function enzyme(c, e, z, open){ // two lobes that grip the DNA from both sides; they part when the cut is made
      var I = CE[e]; [-1, 1].forEach(function(d){ c.save(); c.translate(0, d * (9 + 4 * open) * z); c.beginPath(); c.moveTo(-15 * z, d * 1.5 * z); c.bezierCurveTo(-17 * z, d * 15 * z, -6 * z, d * 19 * z, 0, d * 14 * z); c.bezierCurveTo(7 * z, d * 20 * z, 18 * z, d * 13 * z, 15 * z, d * 1.5 * z); c.quadraticCurveTo(7 * z, d * -3 * z, 0, d * 3 * z); c.quadraticCurveTo(-7 * z, d * -3 * z, -15 * z, d * 1.5 * z); c.closePath(); var g = c.createRadialGradient(-5 * z, d * 5 * z, 1, 0, d * 8 * z, 20 * z); g.addColorStop(0, I[0]); g.addColorStop(0.6, I[1]); g.addColorStop(1, I[2]); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, 1.5 * z); c.strokeStyle = I[2]; c.stroke(); c.restore(); });
    }
    function drawDna(c){
      var st = S.st, L = st.L, len = pxLen(), nar = G.nar, amp = G.amp, per = G.per, turns = Math.round(len / per), ds = nar ? 2 : 2.5, n = Math.round(len / ds), cuts = [], paths = {}, i;
      ['A', 'B'].forEach(function(e){ st[e].forEach(function(u, j){ cuts.push([u, A.gap[e + j] || 0]); }); }); var half = nar ? 7 : 12; function open(u){ return cuts.some(function(q){ var d = Math.abs(q[0] - u); if(st.shape === 'circle') d = Math.min(d, L - d); return q[1] > 0 && d / L * len < half * q[1]; }); }
      if(S.gene){ c.beginPath(); for(i = 0; i <= 40; i++){ var gp = pos(S.gene.from + S.gene.len * i / 40, 0); c[i ? 'lineTo' : 'moveTo'](gp[0], gp[1]); } c.lineWidth = amp * 2 + (nar ? 9 : 14); c.lineCap = 'butt'; c.strokeStyle = P.gene; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
      if(S.hi){ c.beginPath(); for(i = 0; i <= 90; i++){ var tr = Math.min(0.3 * S.hi.len, (nar ? 15 : 24) / len * L) * (S.st.shape === 'circle' && S.hi.ring ? 0 : 1); gp = pos(S.hi.from + tr + (S.hi.len - 2 * tr) * i / 90, 0); c[i ? 'lineTo' : 'moveTo'](gp[0], gp[1]); } c.lineWidth = amp * 2 + (nar ? 9 : 14); c.lineCap = 'round'; c.strokeStyle = PICK; c.globalAlpha = dark() ? 0.45 : 0.75; c.stroke(); c.globalAlpha = 1; }
      ['b0', 'b1', 'f0', 'f1', 'r'].forEach(function(k){ paths[k] = new Path2D(); }); var prev = null;
      for(i = 0; i <= n; i++){ var u = L * i / n, w = 2 * PI * turns * i / n, gone = open(u), pt = [w, w + 2.5].map(function(a){ return pos(u, Math.sin(a) * amp); }); if(prev && !gone){ [0, 1].forEach(function(k){ var f = Math.cos((k ? w + 2.5 : w) - 0.05) > 0 ? 'f' : 'b', q = paths[f + k]; q.moveTo(prev[k][0], prev[k][1]); q.lineTo(pt[k][0], pt[k][1]); }); } if(!gone && i % (nar ? 3 : 3) === 0 && Math.abs(Math.sin(w) - Math.sin(w + 2.5)) > 0.45){ paths.r.moveTo(pt[0][0], pt[0][1]); paths.r.lineTo(pt[1][0], pt[1][1]); } prev = gone ? null : pt; }
      var W = nar ? 2.8 : 4.6; c.lineCap = 'round'; c.strokeStyle = P.s1b; c.lineWidth = W; c.stroke(paths.b0); c.strokeStyle = P.s2b; c.stroke(paths.b1); c.strokeStyle = P.rung; c.lineWidth = nar ? 1.3 : 2; c.stroke(paths.r); [['f0', P.s1], ['f1', P.s2]].forEach(function(q){ c.strokeStyle = dark() ? '#0E1D26' : '#fff'; c.lineWidth = W + 2.4; c.stroke(paths[q[0]]); c.strokeStyle = q[1]; c.lineWidth = W + 0.6; c.stroke(paths[q[0]]); });
      var type = S.q && S.q.p.type; if(/pieces|lane/.test(type)){ var z = pos(0, 0); c.beginPath(); var a = pos(0, amp + 5), b = pos(0, -amp - 5); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = 3; c.strokeStyle = P.lab; c.stroke(); a = st.shape === 'circle' ? pos(0, amp + (nar ? 13 : 17)) : [z[0] - (nar ? 11 : 15), z[1]]; txt(c, a[0], a[1], '0', { s: nar ? 14 : 17, w: 900, halo: true }); }
      if(S.gene && S.gene.dir){ var m = S.gene.from + S.gene.len / 2, dr = S.gene.dir === 'left' ? 1 : -1, v = 0.36 * S.gene.len; c.beginPath(); for(i = 0; i <= 20; i++){ gp = pos(m + dr * mix(-v, v, i / 20), -amp - (nar ? 9 : 15)); c[i ? 'lineTo' : 'moveTo'](gp[0], gp[1]); } c.lineWidth = nar ? 3 : 4.5; c.strokeStyle = P.geneT; c.stroke(); c.save(); c.translate(gp[0], gp[1]); c.rotate(gp[2] + (dr > 0 ? 0 : PI)); c.beginPath(); c.moveTo(10, 0); c.lineTo(-4, -8); c.lineTo(-4, 8); c.closePath(); c.fillStyle = P.geneT; c.fill(); c.restore(); }
      ['A', 'B'].forEach(function(e){ st[e].forEach(function(u, j){ var p = pos(u, 0), g = A.gap[e + j] || 0; c.save(); c.globalAlpha = !S.lane || cutsNow(e) ? 1 : 0.32; if(canMove()){ var k = pos(u, off(e)), q = pos(u, (e === 'A' ? 1 : -1) * amp); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(k[0], k[1]); c.lineWidth = 3; c.strokeStyle = CE[e][1]; c.stroke(); } c.translate(p[0], p[1]); c.rotate(p[2]); enzyme(c, e, nar ? 0.68 : 1.05, g); c.restore(); }); });
      // a thin leader where a label had to stand away from its place
      pills.forEach(function(l){ var p = pos(l.u, 0); if(l.k[0] === 's' && canMove()) return; if(Math.hypot(p[0] - l.at[0], p[1] - l.at[1]) > (nar ? 34 : 52)){ var d = Math.hypot(p[0] - l.at[0], p[1] - l.at[1]), f = (amp + 3) / d; c.beginPath(); c.moveTo(mix(p[0], l.at[0], f), mix(p[1], l.at[1], f)); c.lineTo(l.at[0], l.at[1]); c.lineWidth = 1.6; c.globalAlpha = 0.6; c.strokeStyle = P.lab; c.stroke(); c.globalAlpha = 1; } });
      var cc = st.shape === 'circle', y0 = midY() + A.dy, whole = cc && S.lane && !X.cutsOf(st, S.lane).length, B1 = st.B.length && canMove() && nar; if(cc && !B1){ txt(c, G.c[0], y0 - (nar ? 0 : 10), X.kb(st.L) + ' kb', { s: nar ? 16 : 25, w: 900, halo: true }); if(!nar) txt(c, G.c[0], y0 + 15, whole ? 'uncut circle' : type === 'count' && !S.q.done ? 'how many sites?' : 'in all', { s: 14.5, w: 800, halo: true }); } else if(cc) txt(c, G.c[0], y0, X.kb(st.L) + ' kb', { s: 14, w: 900, halo: true }); else txt(c, G.c[0], y0, X.kb(st.L) + ' kb in all', { s: nar ? 14 : 18, w: 900, halo: true });
    }
    function gelLive(c){
      var f = runF(), nar = G.nar, run = A.run != null, load = run ? clamp(A.run / LOAD, 0, 1) : 1, hi = f >= 1 ? hiBands() : [], b = G.slab, i; c.save(); c.beginPath(); c.rect(b[0], b[1] - 1, b[2], b[3] + 1); c.clip();
      if(!S.q && !G.rd){ i = ['A', 'B', 'AB'].indexOf(S.lane); c.fillStyle = 'rgba(160,195,255,.13)'; c.fillRect(G.lx + G.cw * (i + 1) + 2, b[1], G.cw - 4, b[3]); } lanes().forEach(function(l, j){ if(l.on){ c.fillStyle = 'rgba(120,255,180,.16)'; c.fillRect(G.lx + G.cw * (j + 1) + 2, b[1], G.cw - 4, b[3]); } if(l.q) txt(c, laneX(j + 1), b[1] + b[3] / 2, '?', { s: nar ? 40 : 64, w: 900, fg: '#B9CDEB' }); });
      // the same stretch of DNA in every lane
      hi.sort(function(p, q){ return p.i - q.i; }); if(hi.length > 1){ c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = PICK; hi.forEach(function(q, j){ if(!j) return; var p = hi[j - 1], w = wellW() / 2 + 3; c.beginPath(); c.moveTo(laneX(p.i + 1) + w, yMm(p.mm)); c.lineTo(laneX(q.i + 1) - w, yMm(q.mm)); c.stroke(); }); c.setLineDash([]); }
      var up = run && f <= 0; c.globalAlpha = 1; function br(w){ return A.fade * w; }
      if(up){ for(i = 0; i <= G.n; i++) if(load * (G.n + 1) > i + 0.6){ var ww = wellW() - 4; rr(c, laneX(i) - ww / 2, G.wy - 2.5, ww, 5, 2); c.fillStyle = GLOW; c.fill(); } }
      else {
        ladder().forEach(function(x){ band(c, laneX(0), X.dist(x) * f, br(0.72)); });
        A.bands.forEach(function(q){ var m = q.bp ? 0.9 : clamp(0.55 + 0.3 * Math.sqrt(q.u * q.n / 40), 0.55, 0.92) + (q.n > 1 ? 0.08 : 0); band(c, laneX(q.i + 1), q.mm * f, br(q.a * (q.dim ? 0.5 : m))); if(q.n > 1 && f >= 1) band(c, laneX(q.i + 1), q.mm + (nar ? 0.5 : 0.45), br(q.a)); });
        A.own.forEach(function(q){ var w = wellW() + 8, h = nar ? 10 : 14; rr(c, laneX(q.i + 1) - w / 2, yMm(q.mm) - h / 2, w, h, h / 2); c.lineWidth = 2.2; c.setLineDash([5, 4]); c.strokeStyle = '#FFB37A'; c.stroke(); c.setLineDash([]); });
        hi.forEach(function(q){ var w = wellW() + 8, h = nar ? 13 : 18; rr(c, laneX(q.i + 1) - w / 2, yMm(q.mm) - h / 2, w, h, h / 2); c.lineWidth = 2.6; c.strokeStyle = PICK; c.stroke(); });
      }
      // sizes beside the bands, read from where each band is
      if(f >= 1) lanes().forEach(function(l, j){ if(!l.lab) return; var L = A.bands.filter(function(q){ return q.i === j; }).map(function(q){ return { q: q, y: yMm(q.mm), p: yMm(q.mm) }; }).sort(function(x, y){ return x.y - y.y; }), gp = nar ? 13 : 16; for(var it = 0; it < 8; it++) for(i = 1; i < L.length; i++){ var d = gp - (L[i].p - L[i - 1].p); if(d > 0){ L[i].p += d / 2; L[i - 1].p -= d / 2; } }
        L.forEach(function(o){ var q = o.q, x = laneX(j + 1) + wellW() / 2 + (G.cw < 92 ? 3 : 8), t = q.name || X.kb(Math.abs(q.mm - q.to) < 0.05 ? q.u : X.size(q.mm) / 100), sm = nar ? 12.5 : 15; if(q.name){ c.globalAlpha = q.a * A.fade; txt(c, laneX(j + 1), yMm(q.mm) + (nar ? 11 : 15), q.name, { s: nar ? 11.5 : 13.5, w: 800, fg: '#DCE8FA' }); c.globalAlpha = 1; return; } if(q.n > 1 && !(S.q && S.q.p.type === 'count' && !S.q.done)) txt(c, laneX(j + 1) - wellW() / 2 - (nar ? 2 : 7), o.p, q.n + '×', { al: 'right', s: nar ? 12 : 14.5, w: 900, fg: '#F1F7FF', halo: '#1B2946' }); sm = Math.max(9.5, Math.min(sm, sm * (G.lx + G.cw * (j + 2) - x + (j === G.n - 1 ? 6 : 2)) / textW(t, sm))); c.globalAlpha = q.a * A.fade; if(Math.abs(o.p - o.y) > 3){ c.beginPath(); c.moveTo(x - 4, o.y); c.lineTo(x + 1, o.p); c.lineWidth = 1.2; c.strokeStyle = '#B9CDEB'; c.stroke(); } txt(c, x + (Math.abs(o.p - o.y) > 3 ? 2 : 0), o.p, t, { al: 'left', s: sm, w: 900, halo: '#1B2946', fg: hi.indexOf(q) >= 0 ? PICK : '#F1F7FF' }); c.globalAlpha = 1; }); });
      c.restore();
      if(run) motion(c, load, f);
    }
    function motion(c, load, f){ // the pipette fills the wells; then bubbles rise at both wires while the current is on
      var nar = G.nar, b = G.slab, i; if(f <= 0 && load < 1){ var k = load * (G.n + 1), j = Math.min(G.n, Math.floor(k)), u = k - j, x = laneX(j) + (u > 0.8 && j < G.n ? (u - 0.8) / 0.2 * G.cw : 0), dip = u < 0.3 ? u / 0.3 : u > 0.75 ? (1 - u) / 0.25 : 1, y = G.wy - (1 - dip) * 16, z = nar ? 0.62 : 1; c.save(); c.translate(x, y); c.rotate(0.24); c.beginPath(); c.moveTo(-1.5 * z, 0); c.lineTo(1.5 * z, 0); c.lineTo(7 * z, -52 * z); c.lineTo(-7 * z, -52 * z); c.closePath(); c.fillStyle = 'rgba(245,250,255,.88)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#4F6472'; c.stroke(); c.beginPath(); c.moveTo(-1.3 * z, -2); c.lineTo(1.3 * z, -2); c.lineTo(mix(1.5, 4.5, dip > 0.9 ? 0.4 : 0.9) * z, -26 * z); c.lineTo(-mix(1.5, 4.5, dip > 0.9 ? 0.4 : 0.9) * z, -26 * z); c.closePath(); c.fillStyle = '#62D79B'; c.fill(); rr(c, -9 * z, -120 * z, 18 * z, 70 * z, 6 * z); c.fillStyle = '#2B6C99'; c.fill(); c.strokeStyle = '#173F5B'; c.stroke(); c.restore(); return; }
      if(f <= 0) return; [[b[1] - (nar ? 4 : 6), 26], [b[1] + b[3] + (nar ? 8 : 11), 13]].forEach(function(q, r){ for(i = 0; i < q[1]; i++){ var p = (now0 * (0.9 + (i % 5) * 0.13) + i * 0.37) % 1; c.beginPath(); c.arc(b[0] + 28 + (b[2] - 36) * ((i * 0.618 + r * 0.3) % 1), q[0] - p * (nar ? 7 : 11), 1.2 + (i % 3) * 0.7, 0, 7); c.globalAlpha = (1 - p) * 0.9; c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#5B7F92'; c.stroke(); } }); c.globalAlpha = 1;
      if(f > 0.85) return; var x2 = G.slab[0] + G.slab[2] - (nar ? 13 : 20), a = b[1] + b[3] * 0.3, len = nar ? 60 : 110; c.beginPath(); c.moveTo(x2, a); c.lineTo(x2, a + len); c.lineWidth = nar ? 3 : 4; c.strokeStyle = '#CFE0F8'; c.stroke(); c.beginPath(); c.moveTo(x2, a + len + 11); c.lineTo(x2 - 8, a + len - 2); c.lineTo(x2 + 8, a + len - 2); c.closePath(); c.fillStyle = '#CFE0F8'; c.fill();
    }
    /* ---- tab 2: the graph shares the gel's height */
    function xBp(bp){ var lg = Math.log(bp / 100) / Math.log(100), pl = bp / 10000; return mix(G.ax[0], G.ax[1], mix(pl, lg, ease(A.log))); }
    function paperBg(c){ var p = G.paper, nar = G.nar; c.save(); c.shadowColor = 'rgba(6,24,38,.28)'; c.shadowBlur = 14; c.shadowOffsetY = 4; rr(c, p[0], p[1], p[2], p[3], nar ? 13 : 18); c.fillStyle = P.paper; c.fill(); c.restore(); rr(c, p[0], p[1], p[2], p[3], nar ? 13 : 18); c.lineWidth = 2; c.strokeStyle = P.tankS; c.stroke(); txt(c, (G.ax[0] + G.ax[1]) / 2, p[1] + (nar ? 16 : 21), nar ? 'Size (bp)' : 'Length of the piece (bp)', { s: nar ? 13 : 16, w: 900, fg: P.ink }); }
    function graph(c){
      var nar = G.nar, y0 = G.y0 - 4, y1 = G.ay, i, k, st = S.st, hid = S.q && !S.q.done, on = Math.abs(A.mm - st.band) < 0.2, lg = A.log;
      [100, 1000].forEach(function(d){ for(k = 1; k < 10; k++){ var x = xBp(d * k); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.lineWidth = k === 1 ? 2 : 1; c.globalAlpha = k === 1 || lg > 0.5 || d > 100 ? 1 : lg * 2; c.strokeStyle = k === 1 || k === 5 ? P.grid : P.grid2; c.stroke(); } }); c.globalAlpha = 1; c.beginPath(); c.moveTo(G.ax[1], y0); c.lineTo(G.ax[1], y1); c.lineWidth = 2; c.strokeStyle = P.grid; c.stroke();
      for(i = 0; i <= 80; i += 10){ c.beginPath(); c.moveTo(G.ax[0], yMm(i)); c.lineTo(G.ax[1], yMm(i)); c.lineWidth = 1; c.strokeStyle = P.grid2; c.stroke(); }
      c.beginPath(); c.moveTo(G.ax[0], y0); c.lineTo(G.ax[0], y1); c.lineTo(G.ax[1], y1); c.lineWidth = 2.5; c.strokeStyle = P.ink; c.stroke();
      var ticks = lg > 0.5 ? nar || G.ax[1] - G.ax[0] < 380 ? [100, 1000, 10000] : [100, 200, 500, 1000, 2000, 5000, 10000] : nar ? [0, 5000, 10000] : [0, 2000, 4000, 6000, 8000, 10000]; ticks.forEach(function(v){ var x = v ? xBp(v) : G.ax[0]; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y1 + 5); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke(); txt(c, x, y1 + (nar ? 14 : 18), X.comma(v), { s: nar ? 11.5 : 14, w: 800, fg: P.ink }); });
      c.beginPath(); for(i = 0; i <= 60; i++){ var bp = 100 * Math.pow(100, i / 60), xx = xBp(bp), yy = yMm(X.dist(bp)); c[i ? 'lineTo' : 'moveTo'](xx, yy); } c.lineWidth = nar ? 3 : 4; c.lineJoin = 'round'; c.strokeStyle = P.curve; c.stroke();
      ladder().forEach(function(x){ var X0 = xBp(x), Y0 = yMm(X.dist(x)); c.beginPath(); c.arc(X0, Y0, nar ? 5 : 7, 0, 7); c.fillStyle = '#2FB07A'; c.fill(); c.lineWidth = 2; c.strokeStyle = P.paper; c.stroke(); if(!nar) txt(c, x > 8500 ? X0 - 12 : X0 + 11, x > 8500 ? Y0 - 11 : Y0 + 13, X.comma(x), { al: x > 8500 ? 'right' : 'left', s: 13, w: 800, fg: P.ink, halo: P.paper }); });
      // the reading line: across the gel, to the graph, down to the size
      var y = yMm(A.mm), v = X.size(A.mm), vx = xBp(clamp(v, 100, 10000)); c.lineCap = 'round'; c.lineWidth = nar ? 2.5 : 3; c.setLineDash([]); c.strokeStyle = '#FF8A6B'; c.beginPath(); c.moveTo(G.lx, y); c.lineTo(G.tank[0] + G.tank[2] - 3, y); c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1; c.strokeStyle = P.line; c.beginPath(); c.moveTo(G.paper[0], y); c.lineTo(vx, y); c.lineTo(vx, y1); c.stroke(); c.beginPath(); c.arc(vx, y, nar ? 5 : 7, 0, 7); c.fillStyle = P.line; c.fill(); c.lineWidth = 2; c.strokeStyle = P.paper; c.stroke();
      if(!hid){ var ld = ladder(), t = v > ld[0] * 1.03 || v < ld[ld.length - 1] * 0.97 ? 'off the ladder' : (on || S.q ? '≈ ' : '') + X.two(v) + ' bp', fs = nar ? 14 : 19; c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width + (nar ? 14 : 22), px = clamp(vx, G.ax[0] + w / 2 - 8, G.ax[1] - w / 2 + 12), py = y1 - (nar ? 18 : 26); if(py - y < 22) py = y - (nar ? 24 : 32); rr(c, px - w / 2, py - (nar ? 12 : 16), w, nar ? 24 : 32, 16); c.fillStyle = LINE; c.fill(); c.lineWidth = 2; c.strokeStyle = P.paper; c.stroke(); txt(c, px, py + 0.5, t, { s: fs, w: 900, fg: '#fff' }); }
    }
    // the whole length stands in the middle of the ring; while the first cue lies there it stands under the cue
    function midY(){ var cc = S.st.shape === 'circle'; return cc ? G.c[1] : G.c[1] + (G.nar ? G.lift ? 40 : 78 : 132); }
    function cueDy(){ if(!G || read() || !cue.active()) return 0; var y = midY(), h = G.nar ? 11 : 24, p = pos(S.st.B.length ? S.st.B[0] : S.st.A[0] || 0, off(S.st.B.length ? 'B' : 'A')), t = p[1] + (G.nar ? 44 : 80), b = t + 47; /* the bubble, with its arrow */ if(y + h <= t || y - h >= b) return 0; return S.st.shape === 'circle' && b + 2 * h > G.c[1] + G.R - G.amp - 4 ? t - h - y : b + h - y; }
    function cueOn(){ if(read()) cue2.show(); else { cue.show(); A.dy = cueDy(); paint(); } }
    function paint(){
      if(!G || A.t == null) return; if(!bg) bg = drawBg(); var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(read()){ gelLive(c); graph(c); return; }
      // the DNA is drawn again only when it has changed, so a run moves nothing but the bands
      var key = JSON.stringify([S.st, S.lane, S.hi, S.gene, A.t, A.gap, A.dy, !!S.q && [S.q.p.type, S.q.done], pills.map(function(l){ return l.at; })]); if(key !== dnaKey || !dnaCv){ if(!dnaCv) dnaCv = document.createElement('canvas'); var w = Math.round(Math.min(G.W, G.dna[2] + 4) * dpr), h = Math.round(Math.min(G.H, G.dna[3] + 30) * dpr), dc; if(dnaCv.width !== w || dnaCv.height !== h){ dnaCv.width = w; dnaCv.height = h; } dc = dnaCv.getContext('2d'); dc.setTransform(1, 0, 0, 1, 0, 0); dc.clearRect(0, 0, w, h); dc.setTransform(dpr, 0, 0, dpr, 0, 0); drawDna(dc); dnaKey = key; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(dnaCv, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); gelLive(c);
    }

    /* ---- words */
    function words(){
      var st = S.st, t, q = S.q;
      if(read()){ var on = st.mm === st.band; if(!q) cause.set(X.chainRead(st.mm, on, st.log)); t = 'A gel beside a graph of distance against the length of the piece. The reading line is ' + st.mm + ' millimeters from the wells' + (q && !q.done ? '. Your piece is at ' + st.band + ' millimeters.' : ', about ' + X.two(X.size(st.mm)) + ' base pairs. Your piece is at ' + st.band + ' millimeters.'); }
      else {
        if(!q) cause.set(A.run != null ? [{ t: 'DNA is negative', role: 'p' }, { t: 'it moves toward the + end', role: 'g' }, { t: 'short pieces slip through faster', role: 'g' }] : X.chain(st, S.lane));
        t = 'A ' + (st.shape === 'circle' ? 'circular' : 'linear') + ' DNA of ' + X.kb(st.L) + ' kilobases beside a gel. '; if(!(q && q.p.type === 'count' && !q.done)) ['A', 'B'].forEach(function(e, i){ if(st.names[i]) t += st.names[i] + ' sites: ' + (st[e].length ? X.list(st[e].slice().sort(function(a, b){ return a - b; })) : 'none') + '. '; });
        lanes().forEach(function(l){ t += 'Lane ' + l.head + ': ' + (l.q ? 'not run yet' : l.ps === null ? 'the uncut circle' : X.list(X.lens(l.ps)) + ' kilobases') + '. '; });
      }
      cv.setAttribute('aria-label', t); if(!q) say(cause.text()); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function b0(){ return S.st.B && S.st.B.length ? kn.B[0] : kn.A[0]; }
    var cue = K.cue(layer, { key: 'cel-gl-site', text: 'Drag a cut site', side: 'below', at: function(){ var p = G && !read() ? pos(S.st.B.length ? S.st.B[0] : S.st.A[0] || 0, off(S.st.B.length ? 'B' : 'A')) : [0, 0]; return [p[0], p[1] + (G && !G.nar ? 60 : 24)]; } });
    var cue2 = K.cue(layer, { key: 'cel-gl-line', text: 'Drag the line to your band', side: 'above', at: function(){ return [G ? G.hx : 0, G ? yMm(S.st.mm) - 22 : 0]; } });
    var tour = K.tour({ key: 'cel-gl', label: 'Show me how', steps: [
      { id: 'site', text: 'Drag a cut site along the DNA. The pieces change length, and their bands move.', target: function(){ return b0().knob; } },
      { id: 'lane', text: 'Tap a lane to see the DNA cut with one enzyme, or with both.', target: function(){ return heads.A; } },
      { id: 'piece', text: 'Tap a piece to find its band in every lane.', target: function(){ var p = pills.filter(function(x){ return x.p; })[0]; return p ? p.el : heads.AB; } },
      { id: 'run', text: 'Run the gel again. Watch the short pieces pull ahead.', target: function(){ return bRun; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ if(tab !== 'cut'){ tabs.value('cut'); setTab('cut'); cue.hide(false); } EX.cut = X.start(); S.lane = 'AB'; S.hi = null; show(EX.cut); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; tour.stop && tour.stop(); cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); cueOn(); refHtml(); T.event('cellbiology-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ S.st = st; S.gene = S.q ? S.gene : null; A.bands = []; A.run = null; A.t = null; A.fade = 1; G = null; pills.forEach(function(p){ p.el.remove(); }); pills = []; layout('new'); sync(); if(G){ place(); labels(); paint(); } words(); }
    var ref = el('div', 'gl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(!read()){ var rows = []; [['A', st.names[0]], ['B', st.names[1]], ['AB', 'Both']].forEach(function(l){ var c = st.shape === 'circle' && !X.cutsOf(st, l[0]).length, L = X.lens(X.digest(st, l[0])); rows.push([l[1], String(X.cutsOf(st, l[0]).length), c ? 'uncut circle' : L.map(X.kb).join(', ') + ' kb', c ? 'not by length' : L.map(function(u){ return M.fixed(X.dist(u * 100), 0); }).join(', ') + ' mm']); }); o += '<h3 class="ls-title-l">This gel now</h3>' + T.dataTable(['Lane', 'Cuts', 'Pieces', 'Distance from the wells'], rows, (st.shape === 'circle' ? 'Circular' : 'Linear') + ' DNA, ' + X.kb(st.L) + ' kb'); } }
      ref.innerHTML = o + '<h3 class="ls-title-l">Counting pieces</h3><p>A circle gives as many pieces as cuts. A line gives one more. The pieces of each lane add up to the whole length. If they do not, two pieces of the same length may share a band.</p>' +
        '<h3 class="ls-title-l">Working back to a map</h3><p>1. Check that each lane adds up. 2. Count the cuts of each enzyme alone. 3. Find the piece of the first enzyme that is missing when both cut. 4. The second enzyme cuts inside that piece, and its two parts show where.</p>' +
        '<h3 class="ls-title-l">Reading a size</h3><p>Distance follows the log of the length. On this gel, every 18 mm farther means a piece three times shorter. So go part of the way between the logs of two ladder bands, not between the lengths.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The line on the graph is perfectly straight. On a real gel it bends for long pieces, which crowd together near the wells, and the distances change with the gel, the voltage and the time. Very short pieces are faint and blurred.</p><p>An uncut circle is drawn as two bands: coiled tightly, which runs fast, and open, which runs slowly. Where they really run depends on the gel. Neither can be read against the ladder. The enzymes here cut every site of every molecule. The few bases that a cut leaves hanging over are not counted.</p><p>The run is speeded up. A real one takes about an hour, and the bands show only under a stain and special light.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'gl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function startOf(p){ return p.type === 'size' ? { view: 'read', ladder: p.ladder, band: p.mm, mm: p.mm + (p.mm > 45 ? -13 : 13), log: true } : p.type === 'map' ? X.clone(p.start) : p.type === 'count' ? { shape: p.st.shape, L: p.st.L, A: [], B: [], names: p.st.names } : X.clone(p.st); }
    function openQ(){
      var q = S.q, p = q.p, map = p.type === 'map'; q.show = false; if(!q.st) q.st = startOf(p); q.touched = function(){}; S.hi = null; S.lane = map ? 'AB' : ''; S.gene = p.gene ? { from: p.gene.from, len: p.gene.len } : null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'gl-form'), msg = el('div', 'gl-msg'), sol = el('ol', 'gl-sol'), act = el('div', 'gl-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(/pieces|size/.test(p.type)){ num = el('label', 'gl-num', '<span class="gl-lab">' + (p.type === 'size' ? 'Length of your piece' : 'Lengths of all the pieces') + '</span><span class="gl-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + (p.type === 'size' ? 'bp' : 'kb') + '</span></span>'); inp = num.querySelector('input'); if(p.type === 'pieces') num.classList.add('is-w'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'gl-ops' + (p.type === 'count' || p.type === 'lane' ? ' is-row' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'gl-op', '<input type="radio" name="gl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri gl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; q.show = false; };
      function answer(){ if(inp) return inp.value; if(map) return S.st; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.join('</li><li>') + '</li></ul>' : v.why[0]) + (map ? '<p class="gl-key"><i></i>Your bands, dashed on the gel</p>' : '') + '</div>';
        if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(map){ q.show = true; change(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.type === 'size' ? X.two(p.key) : p.key.map(X.kb).join(', '); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        // now the picture plays the answer: the DNA is cut, and a hidden lane runs
        if(p.type === 'size'){ q.st.mm = p.mm; } else { if(p.type === 'orient'){ q.st = X.clone(p.after); S.gene = p.dir === 'none' ? null : { from: p.gene.from, len: p.gene.len, dir: p.dir }; } if(p.type === 'count' || map && shown) q.st = X.clone(p.st); S.lane = map ? 'AB' : p.lane; }
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'size' ? 'About ' + X.two(p.key) + ' bp' : p.type === 'map' ? (shown ? 'One map that fits is on the picture' : 'Your map gives the same bands') : inp ? X.list(p.key) + ' kb' : p.type === 'count' ? p.key + (p.key > 1 ? ' sites' : ' site') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(/pieces|lane|map/.test(p.type)) act.appendChild(btn('Open this DNA in Explore', 'gl-quiet', function(){ EX.cut = X.clone(q.st); S.keep = p.lane || 'AB'; tab = 'cut'; tabs.value('cut'); go2('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'gl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('cellbiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        S.st = q.st; sync(); q.place(); G = null; layout('x'); words(); if(p.type === 'pieces'){ bandsTo(true); run0(); } change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go2(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ S.was = S.lane || S.was; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; S.hi = null; S.gene = null; S.lane = S.keep || S.was || 'AB'; S.keep = null; head.purpose(WHY[tab]); show(EX[tab]); cueOn(); }
      refHtml(); if(user) T.event('cellbiology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'gl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go2(v, true); } });
    s.mode('explore'); if(/[?&]tab=read\b/.test(location.search)){ tab = 'read'; tabs.value('read'); head.purpose(WHY.read); } show(EX[tab]); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go2('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go2('quiz', false); else cueOn();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) go(); });

    // read by the checks, never by the page
    window.__gl = { S: S, A: A, G: function(){ return G; }, busy: function(){ return !!raf; }, q: function(){ return S.q; }, y: yMm, laneX: laneX, pills: function(){ return pills; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
