/* Flow Gating Lab (immunology/tools/flow-gating-lab.html): docs/tools-v2-flow-gating-lab-brief.md.
   OWNED BY THIS TOOL ONLY.
   One idea: a percentage means nothing until you say what it is a percentage of.

   The picture: the machine in section on the left, with cells in single file through the beam and a flash as each one
   passes; the plots on the right, filling dot by dot, so a dot is visibly one cell. The student drags a gate on the
   first plot and the cells inside it light up in the stream and are the only ones on the second plot, whose
   percentage is written as "x% of y". Cells, stream and dots are drawn on a LevlFx.canvas over the SVG that holds the
   axes and the labels. Model: ImmMath.flowGatingLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.flowGatingLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'flow-gating-lab', A = FX.art, P = X.P;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  /* one color per idea: the gate blue, cells inside it lit, CD4 teal, CD8 amber, CD19 violet, the laser red */
  var C = { gate: '#1D4ED8', lit: '#1D4ED8', dim: '#94A3B8', CD4: '#0F766E', CD8: '#B45309', CD19: '#6D28D9', CD3: '#0E7490', CD56: '#7C2D92', both: '#D6246E',
    laser: '#E0245E', beam: '#FF4D6D', ok: '#15803D', warn: '#B45309' };
  var POPC = { lymph: '#4D9A2A', mono: '#7C3AED', neut: '#D97706', debris: '#94A3B8', doublet: '#DB2777' };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null };
    var st = { id: 'healthy', g: { x: 'fsc', y: 'ssc', x0: 180, x1: 460, y0: 40, y1: 300 }, cut: P.CUT, tube: 'stained', comp: false,
      yCh: 'CD8', run: 0, t0: 0 };

    /* ---- the stage */
    var stage = el('div', 'fg-stage');
    var head = K.head({ purpose: 'A percentage is always a percentage of something', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'fg-scene', '<svg class="fg-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="fg-bg"></g><g class="fg-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.fg-bg'), gCv = svg.querySelector('.fg-cv');
    var field = el('div', 'fg-field');
    field.setAttribute('aria-hidden', 'true');
    scene.appendChild(field);
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'fg-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var EXPLORE = [head.el, cause.el, ctl];
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the cells of this sample, and what the gate holds */
    function list(){ return X.cells(st.id, st.id === 'control' && st.tube !== 'stained' ? st.tube : ''); }
    function spill(){ return st.id === 'spill' && !st.comp; }
    function shown(){ return st.run >= 1 ? list().length : Math.round(list().length * st.run); }
    function got(){ return st.run >= 1 ? list() : list().slice(0, shown()); } // the cells that have passed the beam: the plots, the numbers and the words all count these
    function inside(){ return X.gated(got(), st.g, spill()); }
    function pIn(){ var l = got(); return l.length ? 100 * X.count(l, st.g, spill()) / l.length : 0; }

    /* ---- the controls */
    function row(label, title){ var r = el('div', 'fg-row'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); if(title) r.appendChild(el('span', 'fg-row-t', title)); ctl.appendChild(r); return r; }
    function chip(r2, cls, key, text, fn, long){ var b = el('button', cls, long ? '<span class="fg-long">' + long + '</span><span class="fg-short">' + text + '</span>' : text); b.type = 'button'; b.setAttribute('data-id', key); if(long) b.setAttribute('aria-label', long); b.addEventListener('click', fn); r2.appendChild(b); return b; }
    var pre = row('Five samples to try'), extra = row('What is in the tube', ''), axis = row('The second plot', 'Second plot');
    X.ORDER.forEach(function(id){ var S2 = X.SAMPLES[id]; chip(pre, 'fg-p', id, S2.short, function(){ setSample(id); }, S2.t); });
    [['stained', 'Stained'], ['unstained', 'Unstained'], ['isotype', 'Isotype control']].forEach(function(t){
      chip(extra, 'fg-c', t[0], t[1], function(){ st.tube = t[0]; cue.hide(true); tour.did('tube'); redo(); }); });
    chip(extra, 'fg-c', 'comp', 'Compensation on', function(){ st.comp = !st.comp; cue.hide(true); tour.did('comp'); redo(); });
    [['CD8', 'CD8 up'], ['CD19', 'CD19 up'], ['CD56', 'CD56 up']].forEach(function(t){ chip(axis, 'fg-c', t[0], t[1], function(){ st.yCh = t[0]; cue.hide(true); redo(); }); });
    function paintCtl(){
      var S2 = X.SAMPLES[st.id];
      [].forEach.call(pre.querySelectorAll('button'), function(b){ var on = b.getAttribute('data-id') === st.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      extra.hidden = !(S2.control || S2.spill);
      [].forEach.call(extra.querySelectorAll('button'), function(b){
        var k = b.getAttribute('data-id'), is = k === 'comp';
        b.hidden = is ? !S2.spill : !S2.control;
        var on = is ? st.comp : st.tube === k;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var t2 = extra.querySelector('.fg-row-t'); if(t2) t2.textContent = S2.spill ? 'Two colors overlap' : 'In the tube';
      [].forEach.call(axis.querySelectorAll('button'), function(b){ var on = b.getAttribute('data-id') === st.yCh; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      axis.hidden = !!S.q; pre.hidden = !!S.q;
      if(S.q) extra.hidden = true;
    }
    function setSample(id){
      cue.hide(true); tour.did('sample');
      st.id = id; st.tube = 'stained'; st.comp = false; st.yCh = id === 'doublet' ? 'CD19' : 'CD8';
      st.cut = P.CUT;
      st.g = id === 'doublet' ? { x: 'fsc', y: 'ssc', x0: 180, x1: 760, y0: 40, y1: 470 } : { x: 'fsc', y: 'ssc', x0: 180, x1: 460, y0: 40, y1: 300 };
      st.run = 0; st.t0 = now();
      paintCtl(); layout(true); refLater(); say(X.SAMPLES[id].t + '. ' + cause.text());
      if(FC) FC.kick();
    }
    function redo(){ paintCtl(); layout(true); refLater(); if(FC) FC.kick(); say(cause.text()); }
    function now(){ return (window.performance && performance.now ? performance.now() : Date.now()) / 1000; }

    /* ================================================================ layout */
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, plain: !!S.q, low: H < 330 && W > 560 };
      g.wide = W >= 900 || g.low;
      if(g.plain) return g;
      var m = 10;
      if(g.low){
        g.mw = clamp(W * 0.2, 110, 200);
        var lw = (W - g.mw - m * 3) / 2, lh = H - m * 2;
        g.mach = [0, 0, g.mw, H];
        g.p1 = [g.mw + m, m, lw, lh]; g.p2 = [g.mw + m * 2 + lw, m, lw, lh];
      } else if(g.wide){
        g.mw = clamp(W * 0.3, 190, 330);
        var pw = W - g.mw - m * 2, ph = (H - m * 3) / 2;
        g.p1 = [g.mw + m, m, pw, ph]; g.p2 = [g.mw + m, m * 2 + ph, pw, ph];
        g.mach = [0, 0, g.mw, H];
      } else {
        g.mh = clamp(H * 0.27, 100, 165);
        var ph2 = (H - g.mh - m * 3) / 2, pw2 = W - m * 2;
        g.mach = [0, 0, W, g.mh];
        g.p1 = [m, g.mh + m, pw2, ph2]; g.p2 = [m, g.mh + m * 2 + ph2, pw2, ph2];
      }
      [g.p1, g.p2].forEach(function(p){ p.push({ l: p[0] + 46, r: p[0] + p[2] - 14, t: p[1] + 36, b: p[1] + p[3] - (p === g.p2 ? 34 : 24) }); });
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = S.q ? (W >= 700 ? 380 : 330) : W >= 900 ? 460 : 165 + 2 * clamp(W * 0.72, 180, 290);
      if(vh < 640) want = Math.max(236, Math.min(want, vh - 156));
      scene.style.height = f1(want) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); themeIn();
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      field.hidden = G.plain;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-low', !!G.low);
      drawBg(); render();
      placeKnobs();
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }
    /* where a value sits on a plot */
    function px(p, v){ var b = p[4]; return b.l + (b.r - b.l) * clamp(v, 0, 1000) / 1000; }
    function py(p, v){ var b = p[4]; return b.b - (b.b - b.t) * clamp(v, 0, 1000) / 1000; }
    function lx(p, v){ var b = p[4], u = (Math.log(Math.max(v, 10)) / Math.LN10 - 1) / 5; return b.l + (b.r - b.l) * clamp(u, 0, 1); }
    function ly(p, v){ var b = p[4], u = (Math.log(Math.max(v, 10)) / Math.LN10 - 1) / 5; return b.b - (b.b - b.t) * clamp(u, 0, 1); }
    function ux(p, X2){ var b = p[4]; return clamp((X2 - b.l) / (b.r - b.l), 0, 1) * 1000; }
    function uy(p, Y2){ var b = p[4]; return clamp((b.b - Y2) / (b.b - b.t), 0, 1) * 1000; }
    function ucut(p, X2){ var b = p[4]; return Math.pow(10, 1 + 5 * clamp((X2 - b.l) / (b.r - b.l), 0, 1)); }

    /* ================================================================ the SVG: axes, labels, the numbers */
    function tx(x, y, t, cls, a, fill){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + (fill ? ' style="fill:' + fill + '"' : '') + '>' + t + '</text>'; }
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--fg-ink') || INK).trim(); FONT = cs.fontFamily || FONT; }
    var INK = '#1F2A33', FONT = 'sans-serif';
    function drawBg(){
      var o = '', W = G.W, H = G.H;
      o += '<rect width="' + W + '" height="' + H + '" class="fg-wall"/>';
      if(G.plain){ gBg.innerHTML = o; return; }
      o += '<rect x="' + f1(G.mach[0]) + '" y="' + f1(G.mach[1]) + '" width="' + f1(G.mach[2]) + '" height="' + f1(G.mach[3]) + '" class="fg-bench"/>';
      [G.p1, G.p2].forEach(function(p){
        o += '<rect x="' + f1(p[0] + 2) + '" y="' + f1(p[1] + 3) + '" width="' + f1(p[2]) + '" height="' + f1(p[3]) + '" rx="12" fill="#0B1B33" opacity=".14"/>' +
          '<rect x="' + f1(p[0]) + '" y="' + f1(p[1]) + '" width="' + f1(p[2]) + '" height="' + f1(p[3]) + '" rx="12" class="fg-paper"/>';
      });
      gBg.innerHTML = o;
    }
    function axes(p, kind, xl, yl){
      var b = p[4], o = '', i;
      o += '<path d="M' + f1(b.l) + ' ' + f1(b.t) + 'V' + f1(b.b) + 'H' + f1(b.r) + '" class="fg-ax"/>';
      if(kind === 'lin'){ for(i = 0; i <= 4; i++){ var gx = b.l + (b.r - b.l) * i / 4, gy = b.b - (b.b - b.t) * i / 4;
          o += '<path d="M' + f1(gx) + ' ' + f1(b.t) + 'V' + f1(b.b) + 'M' + f1(b.l) + ' ' + f1(gy) + 'H' + f1(b.r) + '" class="fg-grid"/>'; } }
      else { for(i = 0; i <= 5; i++){ var gx2 = b.l + (b.r - b.l) * i / 5, gy2 = b.b - (b.b - b.t) * i / 5;
          o += '<path d="M' + f1(gx2) + ' ' + f1(b.t) + 'V' + f1(b.b) + 'M' + f1(b.l) + ' ' + f1(gy2) + 'H' + f1(b.r) + '" class="fg-grid"/>';
          if(p[3] > 190 ? G.W >= 700 || i % 2 === 0 : i % 2 === 0){ o += tx(gx2, b.b + 13, '10' + sup(i + 1), 'fg-tk', 'middle') + tx(b.l - 5, gy2 + 4, '10' + sup(i + 1), 'fg-tk', 'end'); } } }
      o += tx((b.l + b.r) / 2, b.b + (kind === 'lin' ? 15 : 26), xl, 'fg-al', 'middle');
      o += '<text transform="translate(' + f1(b.l - (kind === 'lin' ? 12 : 28)) + ' ' + f1((b.t + b.b) / 2) + ') rotate(-90)" class="fg-al" text-anchor="middle">' + yl + '</text>';
      return o;
    }
    function sup(n){ return '<tspan class="fg-sup" dy="-5">' + n + '</tspan><tspan dy="5"></tspan>'; }
    function pill(x, y, t, col, end){ var w = t.length * 6.6 + 16; return '<rect x="' + f1(end ? x - w : x) + '" y="' + f1(y - 11) + '" width="' + f1(w) + '" height="22" rx="11" fill="' + col + '"/>' + tx(end ? x - w / 2 : x + w / 2, y + 4.5, t, 'fg-pill', 'middle'); }
    function render(){
      if(!G) return;
      if(G.plain){ var k = clamp(Math.min(G.W / 600, G.H / 420), 1, 1.6), g0 = G; G = { W: G.W / k, H: G.H / k, wide: G.wide, plain: true };
        gCv.innerHTML = '<g transform="scale(' + k.toFixed(3) + ')">' + drawQ(S.q.p, S.q.done) + '</g>'; G = g0; svg.setAttribute('aria-label', qAria(S.q.p)); return; }
      var l = got(), ins = inside(), nIn = ins.length, n = l.length, o = '';
      var q = X.quads(ins, 'CD4', st.yCh, st.cut, spill());
      var big = G.p1[3] > 190;
      o += axes(G.p1, 'lin', big ? 'forward scatter: size' : 'forward scatter', big ? 'side scatter: what is inside' : 'side scatter');
      o += axes(G.p2, 'log', 'CD4', st.yCh);
      // what each plot is a percentage of, in words
      o += tx(G.p1[0] + 14, G.p1[1] + 21, (G.p1[2] > 300 ? 'All ' : '') + X.com(n) + (G.p1[2] > 300 ? ' recorded cells' : ' recorded'), 'fg-tt');
      o += pill(G.p1[0] + G.p1[2] - 10, G.p1[1] + 17, f1(Math.round(pIn() * 10) / 10) + '% in the gate', C.gate, true);
      o += tx(G.p2[0] + 14, G.p2[1] + 21, G.p2[2] > 420 ? 'Only the ' + X.com(nIn) + ' cells in the gate' : X.com(nIn) + ' gated cells', 'fg-tt');
      o += pill(G.p2[0] + G.p2[2] - 10, G.p2[1] + 17, f1(Math.round((q.xnP + q.xyP) * 10) / 10) + '% of them CD4+', C.CD4, true);
      // the gate, and the quadrant lines, drawn in SVG so they stay crisp
      var g = st.g, b = G.p1[4];
      o += '<rect x="' + f1(px(G.p1, g.x0)) + '" y="' + f1(py(G.p1, g.y1)) + '" width="' + f1(px(G.p1, g.x1) - px(G.p1, g.x0)) + '" height="' + f1(py(G.p1, g.y0) - py(G.p1, g.y1)) + '" class="fg-gate"/>';
      o += tx(px(G.p1, (g.x0 + g.x1) / 2), py(G.p1, g.y1) - 6, 'the gate', 'fg-gl', 'middle');
      var b2 = G.p2[4], cx = lx(G.p2, st.cut), cy = ly(G.p2, st.cut);
      o += '<path d="M' + f1(cx) + ' ' + f1(b2.t) + 'V' + f1(b2.b) + 'M' + f1(b2.l) + ' ' + f1(cy) + 'H' + f1(b2.r) + '" class="fg-cut"/>';
      if(!S.q){
        var QQ = [['nn', b2.l + 6, b2.b - 8, 'start'], ['xn', b2.r - 6, b2.b - 8, 'end'], ['ny', b2.l + 6, b2.t + 16, 'start'], ['xy', b2.r - 6, b2.t + 16, 'end']];
        QQ.forEach(function(k2){ o += tx(k2[1], k2[2], f1(Math.round(q[k2[0] + 'P'] * 10) / 10) + '%', 'fg-qp', k2[3], k2[0] === 'xn' ? C.CD4 : k2[0] === 'ny' ? C[st.yCh] : null); });
      }
      gCv.innerHTML = o;
      words(n, nIn, q);
    }
    function words(n, nIn, q){
      var S2 = X.SAMPLES[st.id], pc = pIn(), both = q.xyP, name = gateName();
      if(st.run < 1){ cause.say('The cells pass the beam one at a time, and each one becomes one dot.'); return; }
      if(!nIn){ cause.say('Your gate holds no cells, so there is nothing to take a percentage of. Drag it over one of the clouds.'); return; }
      var L = 'Your gate holds [[gate|' + X.com(nIn) + ' of the ' + X.com(n) + ' recorded cells]], which is ' + f1(Math.round(pc * 10) / 10) + '%' + (name ? ': ' + name : '') + '. ';
      if(st.tube === 'unstained') L += 'Nothing was stained, so every cell sits low on both axes. That is the light cells give off by themselves, and the line for positive has to go above it.';
      else if(st.tube === 'isotype') L += 'The isotype control fits nothing on these cells, and it still sits [[warn|above the unstained cloud]]. The line for positive has to go above this cloud too: a cell inside it is not positive.';
      else if(spill()) L += 'With no compensation the CD4 detector also reads about ' + Math.round(P.SPILL * 100) + '% of the CD3 dye, so [[warn|' + f1(Math.round(both * 10) / 10) + '% of the gated cells look bright for both]]. Turn compensation on and that corner empties.';
      else if(st.cut < 250) L += 'Your line for positive sits [[warn|down among the control cells]], so ' + f1(Math.round((q.xnP + q.xyP) * 10) / 10) + '% now count as CD4 positive, many of them for no more than their own glow and antibody that stuck by chance.';
      else if(st.id === 'doublet' && st.yCh === 'CD19') L += '[[warn|' + f1(Math.round(both * 10) / 10) + '% of them are bright for CD4 and CD19 at once]], which no single cell is: those events are two cells that crossed the beam together.';
      else L += 'Of those, [[CD4|' + f1(Math.round((q.xnP + q.xyP) * 10) / 10) + '% are CD4 positive]]. The same cells are ' + f1(Math.round(pc * (q.xnP + q.xyP) / 100 * 10) / 10) + '% of everything recorded. Both numbers are right, so always say percent of what.';
      cause.say(L);
      svg.setAttribute('aria-label', 'A flow cytometer with cells passing the beam, and two plots. The first plots forward against side scatter for all ' + X.com(n) +
        ' recorded cells, with a gate holding ' + X.com(nIn) + ' of them, ' + f1(Math.round(pc * 10) / 10) + '%. The second plots CD4 against ' + st.yCh + ' for those gated cells: ' +
        f1(Math.round(q.xnP * 10) / 10) + '% CD4 positive only, ' + f1(Math.round(q.nyP * 10) / 10) + '% ' + st.yCh + ' positive only, ' + f1(Math.round(q.xyP * 10) / 10) + '% both.');
    }
    /* what the gate has caught, in words, when it sits squarely on one group */
    function gateName(){
      var ins = inside(), cnt = {};
      ins.forEach(function(c){ cnt[c.kind] = (cnt[c.kind] || 0) + 1; });
      var best = '', bn = 0, k;
      for(k in cnt) if(cnt[k] > bn){ bn = cnt[k]; best = k; }
      if(!ins.length || bn / ins.length < 0.8) return ins.length ? 'a mixture' : '';
      return { lymph: 'the lymphocytes, small and smooth', mono: 'the monocytes, larger', neut: 'the neutrophils, full of granules',
        debris: 'debris, which is usually left out', doublet: 'the events where two cells crossed together' }[best] || '';
    }

    /* ================================================================ the stream and the dots (canvas) */
    var SPR = {};
    function dot(col){
      if(SPR[col]) return SPR[col];
      var e = document.createElement('canvas'), r = 10; e.width = e.height = r * 2; var c = e.getContext('2d'), g = c.createRadialGradient(r * 0.75, r * 0.7, 1, r, r, r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, col); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(r, r, r - 1, 0, 7); c.fill();
      return (SPR[col] = e);
    }
    var clk = 0;
    var FC = FX.canvas(field, { cls: 'fg-fc', step: function(dt){ clk += dt; },
      draw: function(c, w, h, tt, dt){
        if(!G || G.plain || !w) return;
        var still = K.reduced(); if(!still) clk += dt;
        if(st.run < 1){ st.run = still ? 1 : clamp((now() - st.t0) / 2.4, 0, 1); if(st.run >= 1){ st.run = 1; render(); } else render(); }
        machine(c);
        var l = list(), n = shown(), i, sp = spill(), g = st.g;
        // plot 1: every recorded cell so far
        for(i = 0; i < n; i++){
          var cc = l[i], on = X.inGate(cc, g, sp);
          c.globalAlpha = on ? 0.85 : 0.4;
          var r = on ? 2.6 : 2.2;
          c.drawImage(dot(on ? C.lit : POPC[cc.kind] || C.dim), px(G.p1, cc.fsc) - r, py(G.p1, cc.ssc) - r, r * 2, r * 2);
        }
        // plot 2: only what the gate holds
        c.globalAlpha = 0.85;
        for(i = 0; i < n; i++){
          var c2 = l[i];
          if(!X.inGate(c2, g, sp)) continue;
          var xv = X.reads(c2, 'CD4', sp), yv = X.reads(c2, st.yCh, sp), hot = xv >= st.cut, hy = yv >= st.cut;
          c.drawImage(dot(hot && hy ? C.both : hot ? C.CD4 : hy ? C[st.yCh] : C.dim), lx(G.p2, xv) - 2.4, ly(G.p2, yv) - 2.4, 4.8, 4.8);
        }
        c.globalAlpha = 1;
      } });
    /* the machine in section: the stream narrows to a thread, the laser crosses it, and two detectors give the two scatter axes.
       u runs along the stream, v across it; upright beside the plots, lying down above them on a phone */
    function machine(c){
      var m = G.mach, vert = G.wide, L = vert ? m[3] : m[2], B = vert ? m[2] : m[3], k = clamp(B / 250, 0.55, 1.25), l = list(), sp = spill(), i;
      function pt(u, v){ return vert ? [m[0] + B * 0.5 + v, m[1] + u] : [m[0] + u, m[1] + B * 0.5 + v]; }
      function path(list2, close){ c.beginPath(); list2.forEach(function(q, n){ var a = pt(q[0], q[1]); if(n) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }); if(close) c.closePath(); }
      var W0 = B * 0.2, N0 = Math.max(9, 12 * k), u1 = L * 0.36, bp = L * (vert ? 0.62 : 0.6), D = B * 0.36, half = B * 0.5 - 8;
      c.save();
      // housing
      var h0 = pt(8, -half), h1 = pt(L - 8, half), hg = c.createLinearGradient(h0[0], h0[1], h1[0], h1[1]); hg.addColorStop(0, '#FBFDFE'); hg.addColorStop(1, '#DDE7EE');
      c.fillStyle = hg; c.strokeStyle = '#A9BDCB'; c.lineWidth = 2; c.beginPath(); if(c.roundRect) c.roundRect(h0[0], h0[1], h1[0] - h0[0], h1[1] - h0[1], 16); else c.rect(h0[0], h0[1], h1[0] - h0[0], h1[1] - h0[1]); c.fill(); c.stroke();
      // the glass and the water in it
      var g0 = pt(0, -W0), g1 = pt(0, W0), gg = c.createLinearGradient(g0[0], g0[1], vert ? g1[0] : g0[0], vert ? g0[1] : g1[1]); gg.addColorStop(0, '#A9CFE8'); gg.addColorStop(0.35, '#E6F4FC'); gg.addColorStop(1, '#9CC5E1');
      function edge(sg){ var o2 = [[9, sg * W0], [u1 * 0.55, sg * W0]]; for(var e = 1; e <= 8; e++){ var f = e / 8, z = f * f * (3 - 2 * f); o2.push([u1 * (0.55 + 0.45 * f), sg * (W0 + (N0 - W0) * z)]); } o2.push([L - 9, sg * N0]); return o2; }
      path(edge(-1).concat(edge(1).reverse()), true); c.fillStyle = gg; c.fill(); c.strokeStyle = '#6F9DBB'; c.lineWidth = 2.4; c.stroke();
      // flow lines in the sheath water, moving
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.setLineDash([10, 16]); c.lineDashOffset = -clk * 50;
      [-0.72, 0.72].forEach(function(f){ path([[12, f * W0], [u1 * 0.5, f * W0], [u1, f * N0], [L - 10, f * N0]]); c.stroke(); }); c.setLineDash([]);
      // beam from the laser box to the forward detector; the side detector at a slant
      var A0 = pt(bp, -D), A1 = pt(bp, D), S1 = [bp + D * 0.86, D * 0.8], S2 = pt(S1[0], S1[1]);
      c.globalAlpha = 0.25; c.strokeStyle = C.beam; c.lineWidth = 9 * k; c.beginPath(); c.moveTo(A0[0], A0[1]); c.lineTo(A1[0], A1[1]); c.stroke();
      c.globalAlpha = 0.95; c.lineWidth = 2.6; c.stroke(); c.globalAlpha = 1;
      function box(q, col, w2, h2, rot){ c.save(); c.translate(q[0], q[1]); c.rotate(rot); c.fillStyle = col; c.strokeStyle = '#25364A'; c.lineWidth = 1.5; c.beginPath(); if(c.roundRect) c.roundRect(-w2 / 2, -h2 / 2, w2, h2, 4); else c.rect(-w2 / 2, -h2 / 2, w2, h2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-w2 / 2 + 3, -h2 / 2 + 3, 3, h2 - 6); c.restore(); }
      var turn = vert ? 0 : 1.5708;
      box(A0, C.laser, 26 * k, 26 * k, turn); box(A1, '#4B6377', 16 * k, 34 * k, turn); box(S2, '#8A5A12', 16 * k, 34 * k, vert ? 0.75 : 0.8);
      // the cells: loose above, then one by one through the beam
      var N = G.low ? 8 : 11, v0 = still2() ? 0.4 : clk * 0.16;
      for(i = 0; i < N; i++){
        var lap = v0 + i / N, ph = lap - Math.floor(lap), cc = l[(Math.floor(lap) * 53 + i * 97 + 5) % l.length], u = 14 + ph * (L - 30), sq = clamp((u - u1 * 0.5) / (u1 * 0.5), 0, 1), v = (rnd(i + Math.floor(lap) * 7, 3) - 0.5) * W0 * 1.35 * (1 - sq);
        var on = X.inGate(cc, st.g, sp), R = ({ neut: 10.5, mono: 10.5, debris: 4, doublet: 8 }[cc.kind] || 8) * k, q = pt(u, v), near = Math.max(0, 1 - Math.abs(u - bp) / (12 * k));
        if(near > 0){
          var fl = c.createRadialGradient(q[0], q[1], 1, q[0], q[1], R * 3.2); fl.addColorStop(0, 'rgba(255,214,90,' + 0.95 * near + ')'); fl.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = fl; c.beginPath(); c.arc(q[0], q[1], R * 3.2, 0, 7); c.fill();
          // more light to the side from a cell with more inside; more straight on from a larger one
          c.lineCap = 'round'; c.globalAlpha = near; c.strokeStyle = '#F2A900';
          c.lineWidth = 1 + cc.ssc / 130; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(S2[0], S2[1]); c.stroke();
          c.lineWidth = 1 + cc.fsc / 130; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(A1[0], A1[1]); c.stroke(); c.globalAlpha = 1;
        }
        cell(c, q[0], q[1], R, cc, on, i);
        if(cc.kind === 'doublet'){ var q2 = pt(u + R * 1.7, v); cell(c, q2[0], q2[1], R, cc, on, i + 3); }
      }
      c.font = '800 ' + (G.W < 420 ? 11 : 12.5) + 'px ' + FONT; c.textBaseline = 'middle';
      function lab(t2, x, y, al){ c.textAlign = al; var w2 = c.measureText(t2).width + 10, x0 = al === 'left' ? x - 5 : al === 'right' ? x - w2 + 5 : x - w2 / 2; c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); if(c.roundRect) c.roundRect(x0, y - 9, w2, 18, 9); else c.rect(x0, y - 9, w2, 18); c.fill(); c.fillStyle = '#22313B'; c.fillText(t2, x, y); }
      if(vert){ lab('laser', A0[0], A0[1] - 24 * k, 'center'); lab(B > 230 ? 'forward' : 'fwd', A1[0], A1[1] - 28 * k, 'center'); lab('side', S2[0], S2[1] + 29 * k, 'center'); }
      else { lab('laser', A0[0] - 22 * k, A0[1], 'right'); lab('forward', A1[0] - 24 * k, A1[1], 'right'); lab('side', S2[0] + 26 * k, S2[1] - 4, 'left'); }
      c.restore();
    }
    function still2(){ return K.reduced(); }
    /* a white blood cell as it looks: lobes and granules in a neutrophil, a kidney shaped nucleus in a monocyte, a round one in a lymphocyte */
    function cell(c, x, y, R, cc, on, seed){
      var g = c.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, cc.kind === 'neut' ? '#F6D9B8' : cc.kind === 'debris' ? '#C5CED6' : '#D5DDF3');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? C.lit : POPC[cc.kind]; c.stroke();
      if(cc.kind === 'debris') return;
      c.fillStyle = '#7B62B4';
      if(cc.kind === 'neut'){ [[-0.38, -0.2], [0.05, -0.38], [0.38, 0.02]].forEach(function(q){ c.beginPath(); c.arc(x + q[0] * R, y + q[1] * R, R * 0.27, 0, 7); c.fill(); }); c.fillStyle = '#C2410C'; for(var j = 0; j < 8; j++){ c.beginPath(); c.arc(x + (rnd(j, seed + 1) - 0.5) * R * 1.3, y + (rnd(j, seed + 2) - 0.1) * R * 0.8, Math.max(0.8, R * 0.085), 0, 7); c.fill(); } }
      else if(cc.kind === 'mono'){ c.beginPath(); c.ellipse(x, y, R * 0.62, R * 0.46, 0.4, 0, 7); c.fill(); c.fillStyle = '#E4E9F8'; c.beginPath(); c.arc(x + R * 0.12, y + R * 0.42, R * 0.28, 0, 7); c.fill(); }
      else { c.beginPath(); c.arc(x + R * 0.06, y + R * 0.04, R * 0.68, 0, 7); c.fill(); }
    }

    /* ---- the gate's corners and the positive lines, as kit knobs */
    var kA = K.handle(layer, { key: 'imm-fg-a', label: 'Gate corner, low size and low granularity', value: 0, min: 0, max: 1, step: 1,
      at: function(){ return G && !G.plain ? [px(G.p1, st.g.x0), py(G.p1, st.g.y0)] : [0, 0]; },
      pick: function(x, y){ var a = ux(G.p1, x), b = uy(G.p1, y); st.g.x0 = Math.min(a, st.g.x1 - 40); st.g.y0 = Math.min(b, st.g.y1 - 40); gateMoved(); return 0; },
      keys: function(v, key, shift){ var d = shift ? 60 : 15;
        if(key === 'ArrowLeft') st.g.x0 = clamp(st.g.x0 - d, 0, st.g.x1 - 40); else if(key === 'ArrowRight') st.g.x0 = clamp(st.g.x0 + d, 0, st.g.x1 - 40);
        else if(key === 'ArrowDown') st.g.y0 = clamp(st.g.y0 - d, 0, st.g.y1 - 40); else if(key === 'ArrowUp') st.g.y0 = clamp(st.g.y0 + d, 0, st.g.y1 - 40); else return undefined;
        gateMoved(); return 0; },
      valuetext: function(){ return 'Gate from ' + Math.round(st.g.x0) + ' size and ' + Math.round(st.g.y0) + ' granularity. ' + f1(Math.round(pIn() * 10) / 10) + ' percent of cells inside'; },
      chip: false, onEnd: function(){ say(cause.text()); } });
    var kB = K.handle(layer, { key: 'imm-fg', label: 'Gate corner, high size and high granularity', value: 0, min: 0, max: 1, step: 1,
      at: function(){ return G && !G.plain ? [px(G.p1, st.g.x1), py(G.p1, st.g.y1)] : [0, 0]; },
      pick: function(x, y){ var a = ux(G.p1, x), b = uy(G.p1, y); st.g.x1 = Math.max(a, st.g.x0 + 40); st.g.y1 = Math.max(b, st.g.y0 + 40); gateMoved(); return 0; },
      keys: function(v, key, shift){ var d = shift ? 60 : 15;
        if(key === 'ArrowLeft') st.g.x1 = clamp(st.g.x1 - d, st.g.x0 + 40, 1000); else if(key === 'ArrowRight') st.g.x1 = clamp(st.g.x1 + d, st.g.x0 + 40, 1000);
        else if(key === 'ArrowDown') st.g.y1 = clamp(st.g.y1 - d, st.g.y0 + 40, 1000); else if(key === 'ArrowUp') st.g.y1 = clamp(st.g.y1 + d, st.g.y0 + 40, 1000); else return undefined;
        gateMoved(); return 0; },
      valuetext: function(){ return 'Gate up to ' + Math.round(st.g.x1) + ' size and ' + Math.round(st.g.y1) + ' granularity. ' + f1(Math.round(pIn() * 10) / 10) + ' percent of cells inside'; },
      chip: false, onEnd: function(){ say(cause.text()); } });
    var kC = K.handle(layer, { key: 'imm-fg-c', label: 'The line above which a cell counts as positive', value: 0, min: 0, max: 1, step: 1, quiet: true,
      at: function(){ return G && !G.plain ? [lx(G.p2, st.cut), ly(G.p2, st.cut)] : [0, 0]; },
      pick: function(x){ st.cut = clamp(ucut(G.p2, x), 30, 200000); cutMoved(); return 0; },
      keys: function(v, key, shift){ var d = shift ? 1.6 : 1.15;
        if(key === 'ArrowLeft' || key === 'ArrowDown') st.cut = clamp(st.cut / d, 30, 200000); else if(key === 'ArrowRight' || key === 'ArrowUp') st.cut = clamp(st.cut * d, 30, 200000); else return undefined;
        cutMoved(); return 0; },
      valuetext: function(){ return 'Positive above ' + X.com(st.cut) + '. ' + f1(Math.round(X.quads(inside(), 'CD4', st.yCh, st.cut, spill()).xnP * 10) / 10) + ' percent of gated cells are CD4 positive'; },
      chip: false, onEnd: function(){ say(cause.text()); } });
    function gateMoved(){ cue.hide(true); tour.did('gate'); render(); placeKnobs(); if(FC) FC.kick(); }
    function cutMoved(){ cue.hide(true); tour.did('cut'); render(); placeKnobs(); if(FC) FC.kick(); }
    function placeKnobs(){ [kA, kB, kC].forEach(function(k){ k.hide(!!S.q || !G || G.plain); if(!S.q) k.place(); }); }
    // a drag anywhere on the first plot draws a fresh gate
    scene.addEventListener('pointerdown', function(e){
      if(S.q || !G || G.plain || kA.dragging() || kB.dragging() || kC.dragging() || (e.target.closest && e.target.closest('button,input,[role=slider]'))) return;
      var r = scene.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = G.p1[4];
      if(x < b.l || x > b.r || y < b.t || y > b.b) return;
      var x0 = ux(G.p1, x), y0 = uy(G.p1, y), moved = false;
      scene.setPointerCapture(e.pointerId);
      function mv(ev){
        var a = ux(G.p1, ev.clientX - r.left), b2 = uy(G.p1, ev.clientY - r.top);
        if(!moved && Math.abs(a - x0) < 30 && Math.abs(b2 - y0) < 30) return;
        moved = true;
        st.g = { x: 'fsc', y: 'ssc', x0: Math.min(x0, a), x1: Math.max(x0, a), y0: Math.min(y0, b2), y1: Math.max(y0, b2) };
        gateMoved();
      }
      function up(){ scene.removeEventListener('pointermove', mv); scene.removeEventListener('pointerup', up); scene.removeEventListener('pointercancel', up); if(moved) say(cause.text()); }
      scene.addEventListener('pointermove', mv); scene.addEventListener('pointerup', up); scene.addEventListener('pointercancel', up);
      if(e.pointerType === 'mouse') e.preventDefault();
    });

    /* ---- the first cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'imm-fg', text: 'Drag a corner of the gate', side: 'above',
      at: function(){ return G && !G.plain ? [px(G.p1, st.g.x1), py(G.p1, st.g.y1) - 20] : [0, 0]; } });
    var tour = K.tour({ key: 'imm-fg', label: 'Show me how', steps: [
      { id: 'gate', text: 'Drag a corner of the gate, or draw a new one anywhere on the first plot. The second plot shows only what the gate holds, and says so above it.', target: function(){ return kB.knob; } },
      { id: 'cut', text: 'Drag the crossed lines to move where positive starts. The cells do not change; only how many clear the line does.', target: function(){ return kC.knob; } },
      { id: 'sample', text: 'The samples show what a gate can hide: a patient with few helper T cells, two cells stuck together, the control tubes, and two colors that spill into each other.', target: function(){ return pre; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'fg-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<p><b>Every sample here is invented.</b> This is a picture of an idea, not a diagnosis and not advice.</p>' +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>Cells are squeezed into single file and pass a laser one at a time. Each one gives a reading, and each reading is one dot. The first plot is forward scatter (roughly size) against side scatter (how much structure is inside), for every recorded cell. The gate you draw on it picks the parent of everything below: the second plot holds only those cells, and its percentages are of them. The crossed lines say where positive starts.</p>' +
        '<h3 class="ls-title-l">What the model does</h3>' +
        T.dataTable(['Part', 'How it works'], [
          ['The cells', X.com(P.N) + ' cells are drawn once for each sample from clouds with stated middles and spreads, and kept. Every percentage on screen is counted from the dots that are drawn'],
          ['The gate', 'a rectangle: a cell is in or out, and the count follows'],
          ['Positive', 'brightness at or above the line. The line is yours to move, which is the point'],
          ['Controls', 'unstained cells sit at ' + P.AUTO + ', an isotype control at about ' + P.ISO + ', and the line starts at ' + P.CUT + ', above both'],
          ['Spill', 'with no compensation the CD4 detector also reads ' + Math.round(P.SPILL * 100) + '% of the CD3 dye (a chosen amount)'],
          ['Doublets', 'two cells through the beam together: about twice the pulse area at a similar height, and the markers of both']], 'The model, part by part') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>What forward and side scatter mean, the three scatter groups, the markers (CD3, CD4, CD8, CD19, CD56 without CD3), gating, the controls, compensation, and percentage positive against median brightness: the course notes, <i>Flow cytometry and cell sorting</i>.</li>' +
        '<li>The shares this tool draws healthy blood with sit inside measured reference ranges for adults: CD3 61 to 85% of lymphocytes, CD4 28 to 58%, CD8 19 to 48%, CD19 7 to 23%, natural killer cells 6 to 29% (<a href="https://pubmed.ncbi.nlm.nih.gov/1712687/">this 1991 study</a>, healthy adults aged 18 to 70 at four sites). Among the drawn lymphocytes here they come to about 79%, 52%, 31%, 12% and 9%.</li>' +
        '<li>A healthy adult\u2019s CD4 count of about ' + X.com(P.LYMPH.cd4[0]) + ' to ' + X.com(P.LYMPH.cd4[1]) + ' per microliter, and how to turn shares into counts: the course notes.</li>' +
        '<li>Telling a doublet by pulse area against height: <a href="https://biotech.ufl.edu/wp-content/uploads/2019/08/flow-cytometry-basics-guide.pdf">a standard flow cytometry guide</a> (a doublet has about twice the area and width of a single cell while the height is about the same).</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>The samples are invented, and nobody here has a disease: a thin CD4 group is drawn to be read, not to be diagnosed. ' + X.com(P.N) + ' cells are drawn where a real run records tens of thousands, so the last digit of a percentage moves more than it would in a laboratory. Clouds are round in log space, with no instrument noise. The size of the spill and the place of every cloud were chosen for this tool. The side detector is drawn at a slant; in a real machine it stands at a right angle to both the beam and the stream. Spill is one number for one pair of colors, where a real machine measures every pair. A gate here is always a rectangle; in life it is often a hand-drawn shape.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    function qPlot(p, kind, xl, yl){ return axes(p, kind, xl, yl); }
    function dotsSvg(p, cells2, kind, chx, chy, cut, spill2, hide){
      var o = '';
      cells2.forEach(function(c){
        var x = kind === 'lin' ? px(p, c[chx]) : lx(p, X.reads(c, chx, spill2)), y = kind === 'lin' ? py(p, c[chy]) : ly(p, X.reads(c, chy, spill2));
        var col = kind === 'lin' ? (POPC[c.kind] || C.dim) : X.reads(c, chx, spill2) >= cut && X.reads(c, chy, spill2) >= cut ? C.both : X.reads(c, chx, spill2) >= cut ? C.CD4 : X.reads(c, chy, spill2) >= cut ? C[chy] : C.dim;
        o += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + (hide ? 1.7 : 2) + '" fill="' + col + '" opacity=".75"/>';
      });
      return o;
    }
    function drawQ(p, done){
      var W = G.W, H = G.H, o = '', i0, pane = [12, 10, W - 24, H - 20];
      pane.push({ l: pane[0] + 46, r: pane[0] + pane[2] - 14, t: pane[1] + 30, b: pane[1] + pane[3] - 34 });
      o += '<rect x="12" y="10" width="' + f1(W - 24) + '" height="' + f1(H - 20) + '" rx="12" class="fg-paper"/>';
      if(p.type === 'read'){
        var l = X.cells(p.id);
        o += qPlot(pane, 'lin', 'forward scatter: size', 'side scatter: what is inside') + dotsSvg(pane, l, 'lin', 'fsc', 'ssc');
        var g = p.g;
        o += '<rect x="' + f1(px(pane, g.x0)) + '" y="' + f1(py(pane, g.y1)) + '" width="' + f1(px(pane, g.x1) - px(pane, g.x0)) + '" height="' + f1(py(pane, g.y0) - py(pane, g.y1)) + '" class="fg-gate"/>';
        o += tx(pane[0] + 14, pane[1] + 19, X.com(p.n) + ' recorded cells, one dot each', 'fg-tt');
        if(done) o += pill(px(pane, (g.x0 + g.x1) / 2) + 46, py(pane, g.y1) - 10, X.com(p.in) + ' inside', C.gate, true);
        return o;
      }
      if(p.type === 'which'){
        var gw = W / 2, gh = H / 2; o = '';
        p.plots.forEach(function(ll, k){
          var b = [6 + (k % 2) * gw, 6 + Math.floor(k / 2) * gh, gw - 12, gh - 12], hit = done && p.ids[k] === p.right;
          b.push({ l: b[0] + 26, r: b[0] + b[2] - 10, t: b[1] + 26, b: b[1] + b[3] - 22 });
          o += '<rect x="' + f1(b[0]) + '" y="' + f1(b[1]) + '" width="' + f1(b[2]) + '" height="' + f1(b[3]) + '" rx="10" class="fg-paper"' + (hit ? ' style="stroke:' + C.ok + ';stroke-width:4"' : '') + '/><path d="M' + f1(b[4].l) + ' ' + f1(b[4].t) + 'V' + f1(b[4].b) + 'H' + f1(b[4].r) + '" class="fg-ax"/>';
          o += '<path d="M' + f1(lx(b, P.CUT)) + ' ' + f1(b[4].t) + 'V' + f1(b[4].b) + 'M' + f1(b[4].l) + ' ' + f1(ly(b, P.CUT)) + 'H' + f1(b[4].r) + '" class="fg-cut"/>';
          o += dotsSvg(b, ll, 'log', p.ch[0], p.ch[1], P.CUT, false, true) + tx(b[0] + 10, b[1] + 18, 'Plot ' + (k + 1), 'fg-tt') + tx(b[4].r, b[4].b + 15, p.ch[0], 'fg-tk', 'end') +
            '<text transform="translate(' + f1(b[4].l - 8) + ' ' + f1(b[4].t + 14) + ') rotate(-90)" class="fg-tk" text-anchor="middle">' + p.ch[1] + '</text>';
          if(done){ var qq = X.quads(ll, p.ch[0], p.ch[1], P.CUT); o += tx(b[4].r - 4, b[4].b - 6, Math.round(qq.xnP) + '%', 'fg-qp', 'end') + tx(b[4].l + 5, b[4].t + 12, Math.round(qq.nyP) + '%', 'fg-qp') + tx(b[4].l + 5, b[4].b - 6, Math.round(qq.nnP) + '%', 'fg-qp'); }
        });
        return o;
      }
      if(p.type === 'pos' || p.type === 'what'){
        // smooth curves of cells against brightness: a control and a stained tube, or before and after
        var b2 = pane[4], bell = function(m2, sd, n2){ return function(u){ var z = (u - Math.log(m2) / Math.LN10) / sd; return n2 * Math.exp(-z * z / 2) / sd; }; }, fs = [], two = p.type === 'what';
        if(two) [p.a, p.b].forEach(function(z){ var lo = bell(120, 0.24, 100 - z.s), hi = bell(z.m, 0.24, z.s); fs.push(function(u){ return lo(u) + hi(u); }); });
        else { var ctl0 = p.iso || P.ISO; fs = [bell(p.auto || P.AUTO, 0.17, 26), bell(ctl0, 0.2, 34)]; if(!p.iso) fs.push((function(){ var x1 = bell(ctl0, 0.22, 24), x2 = bell(7000, 0.26, 40); return function(u){ return x1(u) + x2(u); }; })()); }
        var mx = 0, u0; fs.forEach(function(f){ for(u0 = 1; u0 <= 6; u0 += 0.03) mx = Math.max(mx, f(u0)); });
        var cols = two ? ['#64748B', C.CD4] : ['#94A3B8', C.CD8, C.CD4], nm = two ? ['before', 'after'] : ['unstained', 'isotype control', 'stained'];
        fs.forEach(function(f, k){ var d = 'M' + f1(b2.l) + ' ' + f1(b2.b); for(u0 = 1; u0 <= 6.001; u0 += 0.04) d += 'L' + f1(b2.l + (b2.r - b2.l) * (u0 - 1) / 5) + ' ' + f1(b2.b - (b2.b - b2.t - 58) * f(u0) / mx); d += 'V' + f1(b2.b) + 'Z';
          o += '<path d="' + d + '" fill="' + cols[k] + '" fill-opacity="' + (two && !k ? 0.12 : 0.28) + '" stroke="' + cols[k] + '" stroke-width="3"' + (two && !k ? ' stroke-dasharray="8 6"' : '') + '/>'; });
        nm.slice(0, fs.length).forEach(function(z, k){ var y = pane[1] + 48 + k * 18, x = b2.r - 118; o += '<path d="M' + f1(x) + ' ' + f1(y - 4) + 'h22" stroke="' + cols[k] + '" stroke-width="5"' + (two && !k ? ' stroke-dasharray="7 4"' : '') + '/>' + tx(x + 28, y, z, 'fg-tk'); });
        o += '<path d="M' + f1(b2.l) + ' ' + f1(b2.t) + 'V' + f1(b2.b) + 'H' + f1(b2.r) + '" class="fg-ax"/>'; for(i0 = 0; i0 <= 5; i0++) o += tx(b2.l + (b2.r - b2.l) * i0 / 5, b2.b + 15, '10' + sup(i0 + 1), 'fg-tk', 'middle');
        o += tx((b2.l + b2.r) / 2, b2.b + 30, 'brightness', 'fg-al', 'middle') + tx(pane[0] + 14, pane[1] + 22, 'how many cells have each brightness', 'fg-tt');
        if(done && p.line){ var X3 = lx(pane, p.line), X4 = lx(pane, p.good); o += '<path d="M' + f1(X3) + ' ' + f1(b2.t + 20) + 'V' + f1(b2.b) + '" class="fg-cut"/><circle cx="' + f1(X4) + '" cy="' + f1(b2.b - 12) + '" r="7" fill="' + C.ok + '"/>' + tx(X4 + 12, b2.b - 8, 'positive', 'fg-tk'); }
        return o;
      }
      if(p.type === 'doublet'){
        if(p.events){                                            // four pulses are given as numbers; the picture shows what the numbers mean
          var bb = pane[4], pu = function(x, w2, hh, c2, a2, h2){ return '<path d="M' + f1(x - w2) + ' ' + f1(bb.b) + 'C' + f1(x - w2 * 0.55) + ' ' + f1(bb.b) + ' ' + f1(x - w2 * 0.6) + ' ' + f1(bb.b - hh) + ' ' + f1(x) + ' ' + f1(bb.b - hh) + 'S' + f1(x + w2 * 0.55) + ' ' + f1(bb.b) + ' ' + f1(x + w2) + ' ' + f1(bb.b) + 'z" fill="' + c2 + '" fill-opacity=".3" stroke="' + c2 + '" stroke-width="3"/>' + tx(x, bb.b - hh * 0.35, a2, 'fg-tt', 'middle') + '<path d="M' + f1(x + w2 + 8) + ' ' + f1(bb.b) + 'V' + f1(bb.b - hh) + 'm-4 6l4 -6l4 6" fill="none" class="fg-ax"/>' + tx(x + w2 + 16, bb.b - hh * 0.5, h2, 'fg-tk'); };
          o += tx(pane[0] + 14, pane[1] + 22, 'a pulse: the signal while an event crosses the beam', 'fg-tt') + '<path d="M' + f1(bb.l) + ' ' + f1(bb.b) + 'H' + f1(bb.r) + '" class="fg-ax"/>' + tx((bb.l + bb.r) / 2, bb.b + 20, 'time', 'fg-al', 'middle');
          if(done) o += pu(W * 0.27, W * 0.1, (bb.b - bb.t) * 0.72, C.CD4, 'one cell', '') + pu(W * 0.68, W * 0.2, (bb.b - bb.t) * 0.72, POPC.doublet, 'two cells', ''); // the same height, twice the area
          else o += pu(W * 0.42, W * 0.16, (bb.b - bb.t) * 0.72, C.CD4, 'area', 'height'); return o;
        }
        var l2 = X.cells('doublet'); o += qPlot(pane, 'lin', 'pulse area', 'pulse height');
        l2.forEach(function(c){ o += '<circle cx="' + f1(px(pane, c.fsc)) + '" cy="' + f1(py(pane, c.fscH)) + '" r="2.2" fill="' + (done && c.kind === 'doublet' ? POPC.doublet : C.dim) + '" opacity=".8"/>'; });
        o += tx(pane[0] + 14, pane[1] + 22, 'every recorded event', 'fg-tt'); if(done) o += tx(px(pane, 760), py(pane, 250), 'two cells at once', 'fg-gl', 'middle', POPC.doublet);
        return o;
      }
      if(p.type === 'scatter'){
        var l3 = X.cells('healthy'); pane[4].l += 20; pane[4].b -= 12;
        o += qPlot(pane, 'lin', '', '') + dotsSvg(pane, l3, 'lin', 'fsc', 'ssc') + tx((pane[4].l + pane[4].r) / 2, pane[4].b + 32, 'forward scatter: size', 'fg-al', 'middle') +
          '<text transform="translate(' + f1(pane[4].l - 42) + ' ' + f1((pane[4].t + pane[4].b) / 2) + ') rotate(-90)" class="fg-al" text-anchor="middle">side scatter: what is inside</text>';
        o += tx(pane[0] + 14, pane[1] + 22, 'white cells from an invented healthy adult', 'fg-tt');
        for(i0 = 0; i0 <= 1000; i0 += 200) o += tx(px(pane, i0), pane[4].b + 13, i0, 'fg-tk', 'middle') + (i0 ? tx(pane[4].l - 5, py(pane, i0) + 4, i0, 'fg-tk', 'end') : '');
        if(done && p.f) o += '<circle cx="' + f1(px(pane, p.f)) + '" cy="' + f1(py(pane, p.s)) + '" r="10" fill="none" stroke="' + C.both + '" stroke-width="4"/>';
        if(done){ [['lymph', 300, 300], ['mono', 640, 475], ['neut', 600, 925]].forEach(function(k3){
          o += tx(px(pane, k3[1]), py(pane, k3[2]), { lymph: 'lymphocytes', mono: 'monocytes', neut: 'neutrophils' }[k3[0]], 'fg-gl', 'middle', POPC[k3[0]]); }); }
        return o;
      }
      // parent and perul: the gate as a stack of parents
      var x0 = pane[0] + 24, bw = pane[2] - 48, rows2 = p.type === 'parent' ? [['All recorded cells: ' + X.com(p.rec), 1, '#94A3B8'], ['Lymphocyte gate: ' + p.lym + '% of the bar above', p.lym / 100, C.gate], ['Marker positive: ' + p.sub + '% of the bar above', p.lym * p.sub / 1e4, C.CD4]] : !done ? [['All recorded cells', 1, '#94A3B8'], ['Lymphocyte gate: ' + p.extra + '% of the bar above', p.extra / 100, C.gate], [p.mk + ' positive: ' + p.sub + '% of the bar above', p.extra * p.sub / 1e4, C.CD4]] : /* the machine before the answer, the blood after it */
        [['Lymphocytes in 1 \u00b5L of blood: ' + X.com(p.lym), 1, C.gate], [p.mk + ' positive: ' + p.sub + '% of the bar above', p.sub / 100, C.CD4]], gp = (pane[3] - 50) / rows2.length, hh = Math.min(50, gp * 0.42), prev = bw;
      o += tx(pane[0] + 24, pane[1] + 26, 'each bar is a share of the one above it', 'fg-tk');
      rows2.forEach(function(q, n){ var y = pane[1] + 66 + n * gp, w2 = Math.max(3, bw * q[1]); if(n) o += '<path d="M' + f1(x0) + ' ' + f1(y - gp + hh) + 'L' + f1(x0) + ' ' + f1(y) + 'H' + f1(x0 + w2) + 'L' + f1(x0 + prev) + ' ' + f1(y - gp + hh) + 'z" fill="' + q[2] + '" opacity=".12"/>'; o += '<rect x="' + f1(x0) + '" y="' + f1(y) + '" width="' + f1(w2) + '" height="' + f1(hh) + '" rx="' + Math.min(7, w2 / 2) + '" fill="' + q[2] + '"/>' + tx(x0, y - 9, q[0], 'fg-tt'); prev = w2; });
      return o;
    }
    function qAria(p){
      var m = { parent: 'Bars, each a share of the one above it: all recorded cells, the gate, then the marker.', read: 'A scatter plot of recorded cells with a gate drawn on it.',
        perul: 'Bars, each a share of the one above it: the recorded cells, the gate and the marker. After the answer: the lymphocytes per microliter and their share.', which: 'Four plots of CD4 against another marker, with the quadrant percentages hidden.',
        pos: 'A histogram of brightness with the control cloud, the stained cells and the line for positive.', what: 'Two curves of cell number against brightness, before and after.',
        scatter: 'A scatter plot of white blood cells, forward against side scatter.', doublet: 'A plot of pulse area against pulse height for every recorded event.' };
      if(p.type === 'what') return m.what + ' Before: ' + p.a.s + '% in the bright peak, median ' + X.com(p.a.m) + '. After: ' + p.b.s + '%, median ' + X.com(p.b.m) + '.';
      if(p.type === 'which') return 'Four plots of ' + p.ch[0] + ' across and ' + p.ch[1] + ' up. ' + p.plots.map(function(l4, k){ var z = X.quads(l4, p.ch[0], p.ch[1], P.CUT); return 'Plot ' + (k + 1) + ': ' + Math.round(z.xnP) + '% ' + p.ch[0] + ' only, ' + Math.round(z.nyP) + '% ' + p.ch[1] + ' only, ' + Math.round(z.nnP) + '% neither.'; }).join(' ');
      if(p.type === 'doublet' && p.events) return S.q && S.q.done ? 'Two pulses of the same height. That of two cells is twice as wide as that of one cell.' : 'One pulse, with its area and its height marked.';
      return m[p.type] || '';
    }

/* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'fg-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0], U = p.options ? '' : (p.unit || '');
      layout(true);
      s.done(false, 'quiz'); s.root.classList.remove('fg-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'fg-form'), msg = el('div', 'fg-msg'), sol = el('ol', 'fg-sol'), act = el('div', 'fg-act'), inp = null, opts2 = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'fg-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'fg-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts2.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'fg-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri fg-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){
          var had = document.activeElement === b;
          b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.');
          if(had){ var nx = opts2.filter(function(o){ return !o.disabled; })[0]; try{ (nx || msg).focus({ preventScroll: true }); }catch(e){} }
        }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true');
          inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || !inp) return;
        var r = inp.value.trim() ? window.ImmGrade.readNumber(inp.value) : null;
        answer(r ? { v: r.value, unit: r.unit, frac: r.frac } : null);
      });
      function keyText(){ return X.keyText ? X.keyText(p) : p.key >= 1000 ? Math.round(p.key).toLocaleString('en-US') : X.num(p.key, Math.abs(p.key - Math.round(p.key)) > 1e-9 ? 1 : 0); }
      function finish(sh){
        q.done = true; s.root.classList.add('fg-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts2.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? (U === '%' ? '' : ' ') + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'fg-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'fg-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice,
          level: p.level, diff: p.level === 'analyze' ? 3 : p.level === 'recall' ? 1 : 2, group: p.type }]);
        T.event('immunology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        layout(true);                                            // the picture may show its answer now
        if(!K.reduced() && gCv.animate) gCv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){
      var t = s.root.querySelector('.ls-task-t');
      if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){}
        if(window.innerWidth < 1000 && stage.scrollIntoView) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); EXPLORE.forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      if(!quiz && S.mode === 'quiz') S.q = null;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { s.root.classList.remove('fg-done'); paintCtl(); layout(true); cue.show(); if(FC) FC.kick(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fg-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES),
      onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ if(v !== S.mode) go(v, true); } });
    paintCtl(); refHtml(); layout(true);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z0-9]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    if(window.MutationObserver) new MutationObserver(function(){ layout(true); if(FC) FC.kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // read by the checks, never by the page
    window.__fg = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cause: function(){ return cause.text(); },
      sample: setSample, gate: function(g){ st.g = g; gateMoved(); }, cut: function(v){ st.cut = v; cutMoved(); }, tube: function(v){ st.tube = v; redo(); },
      comp: function(v){ st.comp = v; redo(); }, yCh: function(v){ st.yCh = v; redo(); }, pIn: pIn,
      problem: function(sd, t){ Z.type = t || ''; newProblem(sd); }, mode: function(m){ go(m, true); } };
  });
})();
