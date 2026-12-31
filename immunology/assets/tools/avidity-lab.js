/* Avidity Lab (immunology/tools/avidity-lab.html): docs/tools-v2-avidity-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: affinity is one site; avidity needs two sites to reach two epitopes at once, so the spacing decides it.

   The picture: a virus particle cut open at the top of the scene, with its surface protein repeated across it, and
   below it that surface seen close up at a nanometer scale, with antibodies drawn to scale. The student drags the
   spacing of the epitopes; arms swing, catch, and a molecule that can only hold with one arm visibly lets go.
   Beside it, share of sites filled against free antigen on a log axis, with the half filled point marked.
   Everything that moves is on a LevlFx.canvas over the SVG that holds the axes and the labels.
   Model: ImmMath.avidityLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.avidityLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'avidity-lab', A = FX.art, P = X.P;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  /* one color per idea: the antibody blue, an arm that holds green, an arm that cannot reach red, the epitope amber */
  var C = { ab: '#2C5CC5', hold: '#15803D', miss: '#B91C1C', ep: '#B45309', one: '#64748B', two: '#1D4ED8', ink: '#1F2A33', virus: '#7C3AED' };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null };
    var st = { nm: 10, ab: 'igg', free: false, kd: P.KD, L: P.KD, id: 'flu', t0: 0 };

    var stage = el('div', 'av-stage');
    var head = K.head({ purpose: 'Two arms help only if they can reach two epitopes', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'av-scene', '<svg class="av-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="av-bg"></g><g class="av-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.av-bg'), gCv = svg.querySelector('.av-cv');
    var field = el('div', 'av-field');
    field.setAttribute('aria-hidden', 'true'); scene.appendChild(field);
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'av-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var EXPLORE = [head.el, cause.el, ctl];
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the controls */
    function row(label, title){ var r = el('div', 'av-row'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); if(title) r.appendChild(el('span', 'av-row-t', title)); ctl.appendChild(r); return r; }
    function chip(r2, cls, key, text, fn, long){ var b = el('button', cls, long ? '<span class="av-long">' + long + '</span><span class="av-short">' + text + '</span>' : text); b.type = 'button'; b.setAttribute('data-id', key); if(long) b.setAttribute('aria-label', long); b.addEventListener('click', fn); r2.appendChild(b); return b; }
    var pre = row('Six cases to try'), abRow = row('Which antibody', 'Antibody');
    X.SURFACES.forEach(function(z){ chip(pre, 'av-p', z.id, z.short, function(){ setCase(z.id); }, z.t); });
    ['fab', 'igg', 'igm'].forEach(function(id){ chip(abRow, 'av-c', id, X.ABS[id].name, function(){ st.ab = id; cue.hide(true); tour.did('ab'); redo(); }, X.ABS[id].name + ': ' + X.ABS[id].t); });
    function paintCtl(){
      [[pre, function(id){ return id === st.id; }], [abRow, function(id){ return id === st.ab; }]].forEach(function(z){
        [].forEach.call(z[0].querySelectorAll('button'), function(b){ var on = z[1](b.getAttribute('data-id')); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      });
      pre.hidden = abRow.hidden = !!S.q;
      kNm.hide(!!S.q || st.free); kL.hide(!!S.q);
    }
    function setCase(id){
      var z = X.surface(id); cue.hide(true); tour.did('case');
      st.id = id; st.free = !!z.free; st.nm = z.nm || st.nm; st.ab = z.ab || (z.free ? st.ab : st.ab === 'igm' ? 'igg' : st.ab); st.kd = z.kd || P.KD;
      st.L = st.kd; st.t0 = now(); kNm.value(st.nm); kL.value(Math.log(st.L) / Math.LN10);
      redo(); say(z.t + '. ' + cause.text());
    }
    function redo(){ paintCtl(); layout(true); refLater(); if(FC) FC.kick(); say(cause.text()); }
    function now(){ return (window.performance && performance.now ? performance.now() : Date.now()) / 1000; }
    function gain(){ return X.kdApp({ kd: st.kd, nm: st.nm, ab: st.ab, free: st.free }); }

    /* ================================================================ layout */
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, plain: !!S.q, wide: W >= 820, low: H < 330 && W > 560 };
      if(g.plain) return g;
      var m = 10;
      if(g.wide || g.low){ var pw = clamp(W * 0.42, 300, 560); g.plot = [W - pw - m, m, pw, H - m * 2]; g.sur = [0, 0, W - pw - m * 2, H]; }
      else { var ph = clamp(H * 0.42, 150, 280); g.sur = [0, 0, W, H - ph - m]; g.plot = [m, H - ph, W - m * 2, ph - m]; }
      g.plot.push({ l: g.plot[0] + 56, r: g.plot[0] + g.plot[2] - 20, t: g.plot[1] + 34, b: g.plot[1] + g.plot[3] - 36 });
      // the surface box: the particle above, the close up below
      var s0 = g.sur, top = s0[3] * (g.low ? 0.2 : 0.24);
      g.vir = [s0[0], s0[1], s0[2], top];
      g.zoom = [s0[0] + 6, s0[1] + top, s0[2] - 12, s0[3] - top - (g.low ? 34 : 52)];
      g.ruler = g.zoom[1] + g.zoom[3] + (g.low ? 12 : 20);
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = S.q ? (W >= 700 ? 380 : 330) : W >= 820 ? 440 : clamp(W * 0.78, 220, 330) + clamp(W * 0.62, 150, 280) + 10;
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
      kNm.hide(!!S.q || st.free); kL.hide(!!S.q);
      if(!G.plain){ kNm.place(); kL.place(); }
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }
    /* the plot: free antigen on a log axis, share filled up */
    function lx(v){ var b = G.plot[4], u = (Math.log(Math.max(v, 1e-12)) / Math.LN10 + 12) / 7; return b.l + (b.r - b.l) * clamp(u, 0, 1); }   // 1e-12 to 1e-5 M
    function ly(v){ var b = G.plot[4]; return b.b - (b.b - b.t) * clamp(v, 0, 1); }
    function ulx(x){ var b = G.plot[4]; return Math.pow(10, -12 + 7 * clamp((x - b.l) / (b.r - b.l), 0, 1)); }
    // nanometers across the close up
    /* the close up is drawn to scale: u pixels to the nanometer, set by the room above the membrane, and the band
       shows as many nanometers as fit across it */
    function nmPx(){ return clamp(Math.min(G.zoom[2] / 52, G.zoom[3] / 25), 1.6, 20); }
    function span(){ return G.zoom[2] / nmPx(); }
    function bandX(){ return G.zoom[0]; }
    function zx(nm){ return bandX() + nm * nmPx(); }

    function tx(x, y, t, cls, a, fill){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + (fill ? ' style="fill:' + fill + '"' : '') + '>' + t + '</text>'; }
    var INK = '#1F2A33', FONT = 'sans-serif';
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--av-ink') || INK).trim(); FONT = cs.fontFamily || FONT; }
    function drawBg(){
      var o = '', W = G.W, H = G.H, id = A.uid();
      o += '<rect width="' + W + '" height="' + H + '" class="av-wall"/>';
      if(G.plain){ gBg.innerHTML = o; return; }
      o += '<defs>' + A.grad(id, [[0, '#0E2238'], [1, '#17344F']]) + '</defs>';
      o += '<rect x="' + f1(G.sur[0]) + '" y="' + f1(G.sur[1]) + '" width="' + f1(G.sur[2]) + '" height="' + f1(G.sur[3]) + '" fill="url(#' + id + ')"/>';
      o += '<rect x="' + f1(G.plot[0] + 2) + '" y="' + f1(G.plot[1] + 3) + '" width="' + f1(G.plot[2]) + '" height="' + f1(G.plot[3]) + '" rx="12" fill="#0B1B33" opacity=".14"/>' +
        '<rect x="' + f1(G.plot[0]) + '" y="' + f1(G.plot[1]) + '" width="' + f1(G.plot[2]) + '" height="' + f1(G.plot[3]) + '" rx="12" class="av-paper"/>';
      gBg.innerHTML = o;
    }
    /* ---- the binding curve */
    function curves(){
      var b = G.plot[4], o = '', i, g = gain(), one = st.kd, two = g.kd;
      o += '<path d="M' + f1(b.l) + ' ' + f1(b.t - 6) + 'V' + f1(b.b) + 'H' + f1(b.r) + '" class="av-ax"/>';
      for(i = 0; i <= 4; i++){ var y = b.b - (b.b - b.t) * i / 4; o += '<path d="M' + f1(b.l) + ' ' + f1(y) + 'H' + f1(b.r) + '" class="av-grid"/>' + tx(b.l - 6, y + 4, (i * 25) + '%', 'av-tk', 'end'); }
      for(i = 0; i <= 7; i++){ var x = b.l + (b.r - b.l) * i / 7; o += '<path d="M' + f1(x) + ' ' + f1(b.t) + 'V' + f1(b.b) + '" class="av-grid"/>';
        if(G.plot[2] > 330 || i % 2 === 1) o += tx(x, b.b + 14, ['1 pM', '10 pM', '100 pM', '1 nM', '10 nM', '100 nM', '1 \u00b5M', '10 \u00b5M'][i], 'av-tk', 'middle'); }
      o += tx((b.l + b.r) / 2, b.b + 30, 'free antigen', 'av-al', 'middle');
      o += '<text transform="translate(' + f1(b.l - 44) + ' ' + f1((b.t + b.b) / 2) + ') rotate(-90)" class="av-al" text-anchor="middle">share of sites filled</text>';
      function line(kd, cls, w){ var d = '', k; for(k = 0; k <= 70; k++){ var L = Math.pow(10, -12 + 7 * k / 70); d += (k ? 'L' : 'M') + f1(lx(L)) + ' ' + f1(ly(X.share(L, kd))); } return '<path d="' + d + '" class="' + cls + '" style="stroke-width:' + w + '"/>'; }
      o += line(one, 'av-one', 3);
      if(g.beta > 1.02) o += line(two, 'av-two', 4);
      // the half filled marks
      [[one, C.one, 'one site'], g.beta > 1.02 ? [two, C.two, 'both arms'] : null].forEach(function(z){
        if(!z) return;
        o += '<path d="M' + f1(lx(z[0])) + ' ' + f1(ly(0.5)) + 'V' + f1(b.b) + '" stroke="' + z[1] + '" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>' +
          '<circle cx="' + f1(lx(z[0])) + '" cy="' + f1(ly(0.5)) + '" r="6" fill="' + z[1] + '"/>';
      });
      o += '<path d="M' + f1(b.l) + ' ' + f1(ly(0.5)) + 'H' + f1(b.r) + '" class="av-half"/>' + tx(b.r - 4, ly(0.5) - 7, 'half filled', 'av-tk', 'end');
      // where the student has set the free antigen, and what is filled there
      var sh1 = X.share(st.L, one), sh2 = X.share(st.L, two);
      o += '<path d="M' + f1(lx(st.L)) + ' ' + f1(b.t) + 'V' + f1(b.b) + '" class="av-cur"/>';
      o += '<circle cx="' + f1(lx(st.L)) + '" cy="' + f1(ly(sh1)) + '" r="5" fill="' + C.one + '"/>';
      if(g.beta > 1.02) o += '<circle cx="' + f1(lx(st.L)) + '" cy="' + f1(ly(sh2)) + '" r="6" fill="' + C.two + '"/>';
      var key = [['one site: ' + f1(Math.round(sh1 * 1000) / 10) + '%', C.one]];
      if(g.beta > 1.02) key.push([(st.ab === 'igm' ? 'whole IgM' : 'whole IgG') + ': ' + f1(Math.round(sh2 * 1000) / 10) + '%', C.two]);
      key.forEach(function(z, i2){ var y = b.t + 16 + i2 * 19, x = b.l + 10; /* above the curves, where the plot is empty */
        o += '<path d="M' + f1(x) + ' ' + f1(y - 4) + 'h20" stroke="' + z[1] + '" stroke-width="4"/>' + tx(x + 26, y, z[0], 'av-tt'); });
      return o;
    }
    function render(){
      if(!G) return;
      if(G.plain){ var k = clamp(Math.min(G.W / 600, G.H / 420), 1, 1.6), g0 = G; G = { W: G.W / k, H: G.H / k, wide: G.wide, plain: true };
        gCv.innerHTML = '<g transform="scale(' + k.toFixed(3) + ')">' + drawQ(S.q.p, S.q.done) + '</g>'; G = g0; svg.setAttribute('aria-label', qAria(S.q.p)); return; }
      var o = curves();
      // the ruler the spacing is dragged along
      if(!st.free){
        var y = G.ruler, x0 = zx(0), x1 = zx(40);
        o += '<path d="M' + f1(x0) + ' ' + f1(y) + 'H' + f1(x1) + '" class="av-rule"/>';
        for(var n = 0; n <= 40; n += 5) o += '<path d="M' + f1(zx(n)) + ' ' + f1(y - 4) + 'v8" class="av-rule"/>' + (n % 10 === 0 ? tx(zx(n) + (n ? 0 : 4), y + (G.low ? 17 : 26), n, 'av-tk2', 'middle') : '');
        o += tx(zx(40) + 26, y + 4, zx(span()) - zx(40) > 165 ? 'nm between epitopes' : 'nm apart', 'av-tk2', 'start');
      }
      gCv.innerHTML = o;
      words();
    }
    function words(){
      var g = gain(), ab = X.ABS[st.ab], sh1 = X.share(st.L, st.kd), sh2 = X.share(st.L, g.kd);
      var L;
      var many = X.num(g.beta, g.beta < 10 ? 1 : 0), whole2 = 'Each site still has a Kd of ' + X.conc(st.kd) + ', but the whole molecule acts as if it had ' + X.conc(g.kd) + '.';
      if(st.free) L = '[[one|Every antigen floats alone]], so no arm can help another: ' + (ab.arms < 2 ? 'a Fab fills ' : ab.name + ' fills just what a Fab fills, ') + f1(Math.round(sh1 * 1000) / 10) + '% of its sites. This is affinity, one site at a time.';
      else if(ab.arms < 2) L = 'A [[one|Fab has one arm]], so the spacing cannot help it. Its Kd stays ' + X.conc(st.kd) + '.';
      else if(g.beta < 1.05) L = st.nm < 5 ? 'At [[miss|' + f1(st.nm) + ' nm]] the epitopes stand too close for two arms side by side. The molecule holds on by one arm and lets go as often as a Fab would.' : 'At [[miss|' + f1(st.nm) + ' nm]] the second arm cannot reach a neighbor. The molecule holds on by one arm and lets go as often as a Fab would.';
      else if(st.ab === 'igm') L = 'At [[hold|' + f1(st.nm) + ' nm]] two or more of the ten arms hold at once, so the molecule stays bound about [[two|' + many + ' times longer]]. ' + whole2;
      else if(st.nm > 17) L = 'At [[hold|' + f1(st.nm) + ' nm]] the second arm only just reaches, stretched, so the molecule stays bound only about [[two|' + many + ' times longer]]. ' + whole2;
      else L = 'At [[hold|' + f1(st.nm) + ' nm]] both arms reach, so the molecule stays bound about [[two|' + many + ' times longer]]. ' + whole2;
      cause.say(L);
      svg.setAttribute('aria-label', (st.free ? 'Single antigens floating free' : 'A surface carrying one epitope every ' + f1(st.nm) + ' nanometers') + ', with ' + ab.name + ' drawn on it, and a binding curve. One site fills ' +
        f1(Math.round(sh1 * 1000) / 10) + ' percent at this concentration; the whole molecule fills ' + f1(Math.round(sh2 * 1000) / 10) + ' percent, an avidity factor of ' + X.num(g.beta, 1) + '.');
    }

    /* ================================================================ the scene (canvas) */
    var clk = 0;
    /* ---- molecules, drawn once for the canvas and once for the SVG of a question. A pen has e(x, y, a, b, turn, fill), l(points, color, width)
       and p(points, fill). u: pixels to the nanometer. A Fab is about 7 nm long and made of four domains, the Fc is as long again */
    function inkPen(c){ return {
      e: function(x, y, a, b, r, f, s2){ c.beginPath(); c.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), r || 0, 0, 7); c.fillStyle = f; c.fill(); c.strokeStyle = s2 || 'rgba(8,20,36,.55)'; c.lineWidth = 1; c.stroke(); },
      l: function(q, col, w){ c.beginPath(); q.forEach(function(z, i){ if(i) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); }); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); },
      p: function(q, f){ c.beginPath(); q.forEach(function(z, i){ if(i) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); }); c.closePath(); c.fillStyle = f; c.fill(); } }; }
    function svgPen(){ var o = []; return { o: o,
      e: function(x, y, a, b, r, f, s2){ o.push('<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(a) + '" ry="' + f1(b) + '" transform="rotate(' + f1((r || 0) * 57.2958) + ' ' + f1(x) + ' ' + f1(y) + ')" fill="' + f + '" stroke="' + (s2 || 'rgba(8,20,36,.55)') + '"/>'); },
      l: function(q, col, w){ o.push('<polyline points="' + q.map(function(z){ return f1(z[0]) + ',' + f1(z[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + f1(w) + '" stroke-linecap="round" stroke-linejoin="round"/>'); },
      p: function(q, f){ o.push('<polygon points="' + q.map(function(z){ return f1(z[0]) + ',' + f1(z[1]); }).join(' ') + '" fill="' + f + '"/>'); } }; }
    var TONE = { ab: ['#4F83EA', '#A9C4FA'], hold: ['#22A35A', '#9FE3BB'], miss: ['#DC4B4B', '#F5B5B5'], back: ['#2F56A8', '#5F7FC0'] }, ARM = 7.6;
    function lerp(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    // one Fab from the hinge h to its tip q. Farther away than an arm is long, the hinge is stretched to a taut thread
    function fab(p, h, q, u, tone){
      var dx = q[0] - h[0], dy = q[1] - h[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, a = Math.atan2(dy, dx), taut = d > ARM * u * 1.06;
      p.l([h, [q[0] - ux * 5.4 * u, q[1] - uy * 5.4 * u]], taut ? '#F0A63A' : TONE[tone][0], Math.max(1.4, 0.55 * u));
      [4.75, 1.6].forEach(function(b){ [[1, 1], [-1, 0]].forEach(function(z){ p.e(q[0] - ux * b * u - uy * z[0] * 0.9 * u, q[1] - uy * b * u + ux * z[0] * 0.9 * u, 1.78 * u, 1.12 * u, a, TONE[tone][z[1]]); }); });
    }
    function fc(p, h, a, u, tone){ var ux = Math.cos(a), uy = Math.sin(a); p.l([h, [h[0] + ux * 2 * u, h[1] + uy * 2 * u]], TONE[tone][0], Math.max(1.4, 0.7 * u)); [2.4, 5.6].forEach(function(b){ [1, -1].forEach(function(z){ p.e(h[0] + ux * b * u - uy * z * 1.05 * u, h[1] + uy * b * u + ux * z * 1.05 * u, 1.75 * u, 1.2 * u, a, TONE[tone][0]); }); }); }
    function antigen(p, x, y, u, a){ p.e(x + Math.cos(a) * 2.5 * u, y + Math.sin(a) * 2.5 * u, 2.6 * u, 2 * u, a, '#8FA8C2'); p.e(x + Math.cos(a) * 0.4 * u, y + Math.sin(a) * 0.4 * u, 0.75 * u, 0.95 * u, a, C.ep); }
    // a whole IgG standing alone, stem at angle a; full: which of its two arms carry an antigen
    function whole(p, h, a, u, full, tone){ fc(p, h, a, u, tone || 'ab'); [-0.68, 0.68].forEach(function(w, i){ var b = a + Math.PI + w, q = [h[0] + Math.cos(b) * ARM * u, h[1] + Math.sin(b) * ARM * u]; if(full && full[i]) antigen(p, q[0], q[1], u, b); fab(p, h, q, u, full && full[i] ? 'hold' : tone || 'ab'); }); }
    function star(p, x, y, u, full){ for(var i = 0; i < 5; i++){ var a = i / 5 * 2 * Math.PI - Math.PI / 2; whole(p, [x + Math.cos(a) * 10.4 * u, y + Math.sin(a) * 10.4 * u], a + Math.PI, u, full ? [full(i * 2), full(i * 2 + 1)] : null); } p.e(x, y, 3 * u, 3 * u, 0, '#2F5FC0'); }
    /* the surface from the side, to scale: b the box, nm the spacing drawn, ab the antibody (none: ''), hold 0 to 1: how far the second arm has got home, t the clock.
       The arms reach down to the epitopes and the stem points away from the surface */
    function side(p, b, u, nm, ab, hold, t){
      var y0 = b[1] + b[3] - 3 * u, mid = b[0] + b[2] / 2, bow = Math.min(2.2 * u, b[3] * 0.08), eps = {}, k, i, K0 = Math.floor(b[2] / u / 2 / nm + 0.5);
      function surfY(x){ var z = (x - b[0]) / b[2] * 2 - 1; return y0 - bow * (1 - z * z); } var L = [], L1 = []; for(i = 0; i <= 40; i++){ var x = b[0] + b[2] * i / 40; L.push([x, surfY(x)]); }
      p.p(L.concat([[b[0] + b[2], b[1] + b[3] + 2], [b[0], b[1] + b[3] + 2]]), '#4C1D95'); L.forEach(function(z){ L1.push([z[0], z[1] + 0.7 * u]); }); p.l(L1, '#8B5CF6', 1.4 * u);
      for(k = -K0; k <= K0 + 1; k++){ var ex = mid + (k - 0.5) * nm * u; if(ex > b[0] + 1.2 * u && ex < b[0] + b[2] - 1.2 * u) eps[k] = [ex, surfY(ex) - 5.4 * u]; }
      function stands(k2, held){ var q = eps[k2], w = Math.min(1.5, nm * 0.42) * u; p.l([[q[0], surfY(q[0])], [q[0], q[1] + 2 * u]], '#3E86A0', Math.max(1.6, 0.9 * u)); p.e(q[0], q[1] + 1.7 * u, w, 1.7 * u, 0, '#5FB0C9'); p.e(q[0], q[1] + 0.3 * u, w * 0.8, 0.75 * u, 0, held ? '#22A35A' : '#F08A24'); }
      var held = {}, draw = [];
      if(ab === 'igm'){
        // five units under one ring, seen from the side: three in front, two behind. Each arm takes the nearest epitope that it can reach
        var top0 = (eps[0] || [mid, surfY(mid) - 5.4 * u])[1], yd = top0 - 8.9 * u + Math.sin(t * 0.9) * 0.25 * u, arms = []; [[-4.2, 0], [4.2, 0], [-8.4, 1], [0, 1], [8.4, 1]].forEach(function(z){ [-1, 1].forEach(function(sg){ arms.push({ h: [mid + z[0] * u, yd + 1.6 * u], sg: sg, f: z[1], q: null }); }); });
        [1, 0, 2, -1, 3, -2, 4, -3, 5, -4, 6, -5].forEach(function(k3){ var q = eps[k3]; if(!q) return; var must = k3 === 0 || k3 === 1, best = null, bd = (must ? 99 : 9.4) * u; arms.forEach(function(a){ if(a.q) return; var d = Math.hypot(a.h[0] + a.sg * 1.2 * u - q[0], a.h[1] - q[1]); if(d < bd){ bd = d; best = a; } }); if(best && hold > 0.5){ best.q = q; held[k3] = 1; } });
        draw.push(function(){ arms.forEach(function(a, n){ var w = 1.5708 - a.sg * 0.28 + Math.sin(t * 1.3 + n) * 0.07, q = a.q || [a.h[0] + Math.cos(w) * ARM * u, a.h[1] + Math.sin(w) * ARM * u * (a.f ? 0.86 : 0.7)]; if(a.q) return; fab(p, a.h, q, u, a.f ? 'ab' : 'back'); }); arms.forEach(function(a){ if(a.q) fab(p, a.h, a.q, u, 'hold'); }); for(var m = 0; m < 5; m++){ var xx = mid + (m - 2) * 4.2 * u; [1, -1].forEach(function(z){ p.e(xx, yd + z * 0.95 * u, 2.3 * u, 1.25 * u, 0, m % 2 ? '#3F6FD0' : TONE.ab[0]); }); } });
      } else if(ab === 'igg'){
        var step = Math.max(3, Math.ceil(16 / nm)); for(k = -9; k <= 9; k++) (function(k2){ // pairs, one epitope left free between them; without a second grip one arm to an epitope
          var A0 = eps[k2 * step], B0 = eps[k2 * step + 1]; if(!A0 || !B0 && hold > 0.05) return; if(!B0) B0 = [A0[0] + nm * u, A0[1]];
          var half = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]) / 2, up = Math.sqrt(Math.max(2.4 * 2.4 * u * u, ARM * ARM * u * u - half * half)), h1 = [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2 - up], wob = Math.sin(t * 1.3 + k2) * 0.05, h0 = [A0[0] + 2.4 * u, A0[1] - 7.1 * u], wa = 0.25 + Math.sin(t * 1.9 + k2 * 2) * 0.4, q0 = [h0[0] + Math.cos(wa) * ARM * u, h0[1] + Math.sin(wa) * ARM * u];
          var cyc = (t * 0.12 + 0.37 * (k2 + 9)) % 1, off = hold < 0.05 && cyc > 0.72 ? Math.sin((cyc - 0.72) / 0.28 * Math.PI) * 5 * u : 0, h = lerp(h0, h1, hold), q = lerp(q0, B0, hold), a = -1.5708 + wob + (1 - hold) * -0.35; h[1] -= off; q[1] -= off; if(!off) held[k2 * step] = 1; if(hold > 0.95) held[k2 * step + 1] = 1;
          draw.push(function(){ fc(p, h, a, u, 'ab'); fab(p, h, q, u, hold > 0.95 ? 'hold' : 'miss'); fab(p, h, [A0[0], A0[1] - off], u, off ? 'ab' : 'hold'); }); })(k);
      } else if(ab === 'fab'){
        var ev = nm < 5 ? 3 : nm < 9 ? 2 : 1; for(k = -12; k <= 12; k++) (function(k2){ var q = eps[k2 * ev]; if(!q) return; var cyc = (t * 0.12 + 0.37 * (k2 + 12)) % 1, off = cyc > 0.7 ? Math.sin((cyc - 0.7) / 0.3 * Math.PI) * 6 * u : 0, w = Math.sin(t * 1.4 + k2) * 0.6 * u; if(!off) held[k2 * ev] = 1; draw.push(function(){ fab(p, [q[0] + w, q[1] - 5.6 * u - off], [q[0], q[1] - off], u, off ? 'ab' : 'hold'); }); })(k);
      }
      Object.keys(eps).forEach(function(z){ stands(z, held[z]); }); draw.forEach(function(f){ f(); });
      return { a: eps[0], b: eps[1], y: y0 + 1.2 * u };
    }
    var FC = FX.canvas(field, { cls: 'av-fc', step: function(dt){ clk += dt; },
      draw: function(c, w, h, tt, dt){
        if(!G || G.plain || !w) return;
        if(!K.reduced()) clk += dt; else clk = 2.2;
        virus(c); close(c, dt || 0.016);
      } });
    /* the particle, with its surface protein repeated across it */
    function virus(c){
      var b = G.vir, R = Math.min(b[3] * 0.42, b[2] * 0.15), cx = b[0] + R + 16, cy = b[1] + b[3] * 0.55, i;
      if(st.free) return; c.save();
      var n = clamp(Math.round(2 * Math.PI * R / (st.nm * (R / (P.VIRUS / 2)))), 6, 120);
      var g = c.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#A78BFA'); g.addColorStop(0.6, '#7C3AED'); g.addColorStop(1, '#4C1D95');
      c.strokeStyle = '#6D33D6'; c.lineWidth = Math.max(1.4, R * 0.022);
      for(i = 0; i < n; i++){
        var a = i / n * 6.2832, sx = cx + Math.cos(a) * R, sy = cy + Math.sin(a) * R, L2 = R * 0.13;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * L2, sy + Math.sin(a) * L2); c.stroke();
        c.fillStyle = C.ep; c.beginPath(); c.arc(sx + Math.cos(a) * L2, sy + Math.sin(a) * L2, Math.max(1.5, R * 0.045), 0, 7); c.fill();
      }
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx - R * 0.2, cy - R * 0.22, R * 0.55, 2.4, 4.6); c.stroke();
      // the slice the close up is taken from: a wedge on the particle, and a cone down to the band
      var half = Math.min(0.9, span() / P.VIRUS), a0 = -1.5708 - half / 2, a1 = -1.5708 + half / 2;
      c.strokeStyle = '#FFD166'; c.lineWidth = 2.5; c.setLineDash([5, 4]);
      c.beginPath(); c.arc(cx, cy, R * 1.2, a0, a1); c.stroke(); c.setLineDash([]);
      var zx0 = G.zoom[0], zy0 = G.zoom[1] + 2, zx1 = G.zoom[0] + G.zoom[2];
      var gg = c.createLinearGradient(cx, cy - R, (zx0 + zx1) / 2, zy0);
      gg.addColorStop(0, 'rgba(255,209,102,.2)'); gg.addColorStop(1, 'rgba(255,209,102,0)');
      c.fillStyle = gg; c.beginPath();
      c.moveTo(cx + Math.cos(a0) * R * 1.2, cy + Math.sin(a0) * R * 1.2); c.lineTo(zx0, zy0); c.lineTo(zx1, zy0);
      c.lineTo(cx + Math.cos(a1) * R * 1.2, cy + Math.sin(a1) * R * 1.2); c.closePath(); c.fill();
      label(c, cx + R * 1.35 + 14, cy - 11, 'one particle, ' + P.VIRUS + ' nm across', 'left');
      label(c, cx + R * 1.35 + 14, cy + 11, 'about ' + X.com(X.onVirus(st.nm)) + ' epitopes', 'left');
      c.restore();
    }
    /* the surface close up, to scale; for free antigens, the molecules in solution */
    var vis = 0, grip = 1;
    function close(c, dt){
      var z = G.zoom, u = nmPx(), p = inkPen(c), still = K.reduced(), i; c.save();
      if(st.free){
        var sh = X.share(st.L, st.kd), b = [G.sur[0], G.sur[1] + 24, G.sur[2], G.sur[3] - 34], u2 = Math.min(b[3] / (st.ab === 'igm' ? 46 : 24), b[2] / (st.ab === 'igm' ? 48 : 62)), cy = b[1] + b[3] / 2, n = st.ab === 'igm' ? 10 : st.ab === 'igg' ? 6 : 5;
        c.beginPath(); c.rect(G.sur[0], G.sur[1], G.sur[2], G.sur[3]); c.clip();
        for(i = 0; i < 12; i++) antigen(p, b[0] + b[2] * ((rnd(i, 1) + (still ? 0 : clk * 0.006 * (1 + rnd(i, 4)))) % 1), b[1] + b[3] * (0.08 + 0.84 * rnd(i, 2)) + Math.sin(clk * 0.4 + i * 2) * 5, u2 * 0.8, rnd(i, 3) * 6 + clk * 0.1);
        var full = function(k){ return ((k * 0.618 + 0.31) % 1) < sh; }; // as many arms carry an antigen as the curve says
        if(st.ab === 'igm') star(p, b[0] + b[2] / 2, cy, u2, full);
        else for(i = 0; i < (st.ab === 'igg' ? 3 : 5); i++){ var cx = b[0] + b[2] * (i + 0.5) / (st.ab === 'igg' ? 3 : 5), y = cy + Math.sin(clk * 0.6 + i * 2) * 5; if(st.ab === 'igg') whole(p, [cx, y], 1.5708 + Math.sin(clk * 0.35 + i) * 0.12, u2, [full(i * 2), full(i * 2 + 1)]); else { var q = [cx, y - 3 * u2]; if(full(i)) antigen(p, q[0], q[1], u2, -1.5708); fab(p, [cx, y + 4 * u2], q, u2, full(i) ? 'hold' : 'ab'); } }
        label(c, G.sur[0] + 12, G.sur[1] + 16, 'single antigens, each floating alone', 'left'); c.restore(); return;
      }
      vis = !vis || still ? st.nm : vis + (st.nm - vis) * Math.min(1, dt * 16); var can = X.ABS[st.ab].arms > 1 && X.beta(st.nm, st.ab) > 1.05 ? 1 : 0; grip = still ? can : clamp(grip + (can > grip ? 1 : -1) * Math.min(Math.abs(can - grip), dt * 3.5), 0, 1);
      c.beginPath(); c.rect(z[0], G.sur[1], z[2], z[1] + z[3] - G.sur[1] + 2); c.clip();
      var r = side(p, z, u, vis, st.ab, ease(grip), clk);
      // the spacing, written between the two epitopes in the middle
      if(r.a && r.b){ p.l([r.a, r.b].map(function(q){ return [q[0], r.y]; }), '#FFE08A', 2.5); [r.a, r.b].forEach(function(q){ p.l([[q[0], r.y - 5], [q[0], r.y + 5]], '#FFE08A', 2.5); }); var t2 = f1(st.nm) + ' nm'; c.font = '900 ' + (G.wide ? 15 : 13) + 'px ' + FONT; var w = c.measureText(t2).width + 14, mx = (r.a[0] + r.b[0]) / 2; c.fillStyle = '#FFE08A'; c.beginPath(); if(c.roundRect) c.roundRect(mx - w / 2, r.y - 11, w, 22, 11); else c.rect(mx - w / 2, r.y - 11, w, 22); c.fill(); c.fillStyle = '#1F2A33'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t2, mx, r.y + 1); }
      c.restore();
    }
    function label(c, x, y, t, al){
      c.font = '800 ' + (G.wide ? 12.5 : 11.5) + 'px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle';
      var w2 = c.measureText(t).width, x0 = al === 'left' ? x : al === 'right' ? x - w2 : x - w2 / 2; c.fillStyle = 'rgba(10,25,45,.72)';
      c.beginPath(); if(c.roundRect) c.roundRect(x0 - 6, y - 9, w2 + 12, 18, 9); else c.rect(x0 - 6, y - 9, w2 + 12, 18); c.fill();
      c.fillStyle = '#D7E6F3'; c.fillText(t, x0, y);
    }

    /* ---- the two drags */
    var kNm = K.handle(layer, { key: 'imm-av', label: 'Nanometers between epitopes', min: 3, max: 40, step: 0.5, value: 10,
      at: function(){ return G && !G.plain ? [zx(clamp(st.nm, 0, span())), G.ruler] : [0, 0]; },
      pick: function(x){ st.nm = clamp(Math.round((x - bandX()) / nmPx() * 2) / 2, 3, 40); nmMoved(); return st.nm; },
      valuetext: function(){ var g = gain(); return f1(st.nm) + ' nanometers apart. ' + (g.beta > 1.05 ? 'Both arms reach, and the molecule holds about ' + X.num(g.beta, 1) + ' times longer' : (st.nm < 5 ? 'Too close for a second arm' : 'Too far for a second arm')); },
      chip: false,
      onInput: function(v){ st.nm = v; nmMoved(); }, onEnd: function(){ say(cause.text()); } });
    var kL = K.handle(layer, { key: 'imm-av-l', label: 'How much free antigen there is', min: -12, max: -5, step: 0.05, value: Math.log(P.KD) / Math.LN10, quiet: true,
      at: function(){ return G && !G.plain ? [lx(st.L), ly(X.share(st.L, gain().kd))] : [0, 0]; },
      pick: function(x){ st.L = ulx(x); lMoved(); return Math.log(st.L) / Math.LN10; },
      valuetext: function(){ return X.conc(st.L) + ' of free antigen. ' + f1(Math.round(X.share(st.L, gain().kd) * 1000) / 10) + ' percent of the sites filled'; },
      tag: function(){ return X.conc(st.L); }, tagSide: function(){ return X.share(st.L, gain().kd) > 0.8 ? 'down' : 'up'; },
      onInput: function(v){ st.L = Math.pow(10, v); lMoved(); }, onEnd: function(){ say(cause.text()); } });
    function nmMoved(){ cue.hide(true); tour.did('nm'); st.id = ''; paintCtl(); render(); kNm.place(); kL.place(); if(FC) FC.kick(); }
    function lMoved(){ cue.hide(true); tour.did('L'); render(); kL.place(); kNm.place(); if(FC) FC.kick(); }

    var cue = K.cue(layer, { key: 'imm-av', text: 'Drag the epitopes apart', side: 'below',
      at: function(){ return G && !G.plain ? [zx(clamp(st.nm, 0, span())), G.ruler + 6] : [0, 0]; } });
    var tour = K.tour({ key: 'imm-av', label: 'Show me how', steps: [
      { id: 'nm', text: 'Drag the spacing along the ruler. Watch the second arm reach, or wave and let go, and watch the curve beside it move.', target: function(){ return kNm.knob; } },
      { id: 'ab', text: 'Try a Fab, which has one arm, and an IgM, which has ten. Only the whole molecule gains; each site is what it always was.', target: function(){ return abRow; } },
      { id: 'L', text: 'Drag the dot along the curve to change how much free antigen there is. Half the sites are filled at the Kd: that is what a Kd means.', target: function(){ return kL.knob; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }

    var ref = el('div', 'av-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<p><b>Every antibody and surface here is invented</b>, and nothing here is advice: not advice about any antibody drug, and not a picture of any one real antibody.</p>' +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>Above, one virus particle with its surface protein repeated across it. Below, the same surface close up at a nanometer scale, with the antibody drawn to the same scale: two arms on a hinge, about 7 nm each, and a stem that points away from the surface. An arm that has caught an epitope turns green; an arm that cannot reach one waves, and the molecule lets go. Beside it, the share of sites filled against free antigen, with a line for one site and, when two arms can hold, a second line for the whole molecule. The dot on the curve is yours to drag.</p>' +
        '<h3 class="ls-title-l">What the model does</h3>' +
        T.dataTable(['Part', 'How it works'], [
          ['One site', 'share filled = L / (L + Kd), the course notes\u2019 equation'],
          ['Two arms', 'a second arm that reaches means the molecule lets go far less often, so the apparent Kd is the real one divided by an avidity factor'],
          ['The factor', 'measured on rods with a set spacing: 16.8 times at 6 nm, 30 at 13 nm, 12.8 at 20 nm. Between and beyond those points the curve is drawn to fade to a single site where two arms were measured to stop reaching'],
          ['Ten arms', 'IgM reaches further and is given a further factor of ' + P.PAIRS + ', which is chosen, not measured'],
          ['Free antigen', 'nothing is linked, so no arm can help another and the two curves are the same line']], 'The model, part by part') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>The occupancy equation, the typical Kd range of 10<sup>-7</sup> to 10<sup>-10</sup> M, the marks at a tenth, one and nine times the Kd, the worked IgG and Fab case (30 nM free, 0.3 nM on a virus, a hundredfold) and the rule of thumb on cross-reaction: the course notes, <i>Affinity, avidity and cross-reactivity</i>.</li>' +
        '<li>The avidity factors by spacing, and a monovalent Kd of 340 nM at pH 5.8: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8209022/">Nanoscale spatial dependence of avidity in an IgG1 antibody</a>.</li>' +
        '<li>Where two arms can reach at all: on DNA origami, bivalent binding from about 3 to 17 nm, best near 16 nm, about tenfold worse one nanometer further out, and a single site again by 29 nm; a monomeric IgM still held two epitopes 29 nm apart: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6420075">Binding to nanopatterned antigens is dominated by the spatial tolerance of antibodies</a>.</li>' +
        '<li>The two particles: influenza carries about ' + P.FLU.spikes + ' spikes, spaced ' + P.FLU.nm + ' nm or less; HIV about ' + P.HIV.spikes + ' (4 to 35), usually more than 20 nm apart; both are about ' + P.VIRUS + ' nm across; the two binding sites of an IgG sit about 10 to 15 nm apart (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2877745/">Klein and Bjorkman 2010</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6892280">Einav and colleagues 2019</a>).</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>The two measurements above disagree about the far end: the rods showed little loss out to 20 nm, the origami a sharp fall after 17 nm. The curve here follows the measured points and then fades, so the far end is an interpolation, not a measurement. One epitope type, evenly spaced; a real surface is patchy. The hinge is drawn as a thread that stretches, the particle is drawn far smaller than ' + P.VIRUS + ' nm would be beside a 15 nm antibody, and the number of epitopes on a particle is worked out from the spacing rather than measured. IgM\u2019s ten sites are treated as arms with a longer reach and one chosen extra factor.</p>' +
        '<p>A molecule with ten arms has higher <b>avidity</b>, never higher affinity. Each site is what it always was.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    function qCurve(pane, kds, L, marks2){
      var b = pane[4], o = '', i;
      o += '<path d="M' + f1(b.l) + ' ' + f1(b.t - 6) + 'V' + f1(b.b) + 'H' + f1(b.r) + '" class="av-ax"/>';
      function X2(v){ var u = (Math.log(Math.max(v, 1e-12)) / Math.LN10 + 12) / 7; return b.l + (b.r - b.l) * clamp(u, 0, 1); }
      function Y2(v){ return b.b - (b.b - b.t) * clamp(v, 0, 1); }
      for(i = 0; i <= 4; i++){ var y = b.b - (b.b - b.t) * i / 4; o += '<path d="M' + f1(b.l) + ' ' + f1(y) + 'H' + f1(b.r) + '" class="av-grid"/>' + tx(b.l - 6, y + 4, (i * 25) + '%', 'av-tk', 'end'); }
      for(i = 0; i <= 7; i++){ var x = b.l + (b.r - b.l) * i / 7; o += '<path d="M' + f1(x) + ' ' + f1(b.t) + 'V' + f1(b.b) + '" class="av-grid"/>' +
        (i % 2 === 1 || pane[2] > 400 ? tx(x, b.b + 14, ['1 pM', '10 pM', '100 pM', '1 nM', '10 nM', '100 nM', '1 \u00b5M', '10 \u00b5M'][i], 'av-tk', 'middle') : ''); }
      o += tx((b.l + b.r) / 2, b.b + 30, 'free antigen', 'av-al', 'middle') +
        '<text transform="translate(' + f1(b.l - 44) + ' ' + f1((b.t + b.b) / 2) + ') rotate(-90)" class="av-al" text-anchor="middle">share of sites filled</text>';
      kds.forEach(function(z, n9){ var d = '', k; for(k = 0; k <= 70; k++){ var LL = Math.pow(10, -12 + 7 * k / 70); d += (k ? 'L' : 'M') + f1(X2(LL)) + ' ' + f1(Y2(X.share(LL, z[0]))); }
        o += '<path d="' + d + '" fill="none" stroke="' + z[1] + '" stroke-width="3.5"/>' + (z[2] ? '<path d="M' + f1(b.l + 12) + ' ' + f1(b.t + 14 + n9 * 21) + 'h22" stroke="' + z[1] + '" stroke-width="4"/>' + tx(b.l + 41, b.t + 18 + n9 * 21, z[2], 'av-tt', 'start', z[1]) : ''); });
      o += '<path d="M' + f1(b.l) + ' ' + f1(Y2(0.5)) + 'H' + f1(b.r) + '" class="av-half"/>';
      if(L) o += '<path d="M' + f1(X2(L)) + ' ' + f1(b.t) + 'V' + f1(b.b) + '" class="av-cur"/>' + kds.map(function(z){ return '<circle cx="' + f1(X2(L)) + '" cy="' + f1(Y2(X.share(L, z[0]))) + '" r="6" fill="' + z[1] + '"/>'; }).join('');
      if(marks2) X.marks(kds[0][0]).forEach(function(m){ o += '<circle cx="' + f1(X2(m[0])) + '" cy="' + f1(Y2(m[1])) + '" r="4.5" fill="none" stroke="' + C.one + '" stroke-width="2.5"/>' + tx(X2(m[0]), Y2(m[1]) - 12, f1(Math.round(m[1] * 1000) / 10) + '%', 'av-tk', 'middle'); });
      return o;
    }
    function qSurface(b, nm, abId, done){
      var p = svgPen(), u = Math.min(b[2] / 62, (b[3] - 6) / 25), can = X.ABS[abId].arms > 1 && X.beta(nm, abId) > 1.05; side(p, [b[0] + 2, b[1] + 2, b[2] - 4, b[3] - 5], u, nm, done ? abId : '', can ? 1 : 0, 0.4);
      return p.o.join('') + tx(b[0] + b[2] / 2, b[1] + b[3] - 7, 'one epitope every ' + f1(nm) + ' nm', 'av-tt', 'middle', '#FFFFFF');
    }
    function drawQ(p, done){
      var W = G.W, H = G.H, o = '', pane = [12, 10, W - 24, H - 20];
      pane.push({ l: pane[0] + 62, r: pane[0] + pane[2] - 22, t: pane[1] + 26, b: pane[1] + pane[3] - 40 });
      o += '<rect x="12" y="10" width="' + f1(W - 24) + '" height="' + f1(H - 20) + '" rx="12" class="av-paper"/>';
      if(p.type === 'share' || p.type === 'cross') return o + qCurve(pane, [[p.type === 'cross' ? p.kd * p.f : p.kd, C.one, done ? 'half filled at the Kd, ' + X.conc(p.type === 'cross' ? p.kd * p.f : p.kd) : '']], done ? p.L : 0);
      if(p.type === 'marks') return o + qCurve(pane, [[p.kd, C.one, '']], done ? X.need(p.sh, p.kd) : 0, true);
      if(p.type === 'gain') return o + qCurve(pane, [[p.kd, C.one, 'one site', 0]].concat(done ? [[p.ask === 'factor' ? p.app : p.kd / p.b, C.two, 'the whole molecule', 22]] : []), 0);
      if(p.type === 'tight') return o + qCurve(pane, [[p.a, C.two, done ? 'antibody ' + p.one : '', 22], [p.b, C.one, done ? 'antibody ' + (3 - p.one) : '', 0]], 0);
      if(p.type === 'spacing'){
        var h2 = (H - 40) / 2;
        [[p.from, 14], [p.to, 24 + h2]].forEach(function(z, k){
          var b = [16, z[1], W - 32, h2 - 12];
          o += '<rect x="' + f1(b[0]) + '" y="' + f1(b[1]) + '" width="' + f1(b[2]) + '" height="' + f1(b[3]) + '" rx="10" class="av-paper2"/>' + qSurface(b, z[0], 'igg', done) + tx(b[0] + 10, b[1] + 16, k ? 'after' : 'before', 'av-tt');
        });
        return o;
      }
      if(p.type === 'which' || p.type === 'arms'){
        // the three molecules, drawn to scale, and what each can hold
        var kinds = [['fab', 'Fab', 1], ['igg', 'IgG', 2], ['igm', 'IgM', 10]], wq = (W - 40) / 3;
        kinds.forEach(function(z, k){
          var b = [20 + k * wq, 24, wq - 10, H - 56];
          o += '<rect x="' + f1(b[0]) + '" y="' + f1(b[1]) + '" width="' + f1(b[2]) + '" height="' + f1(b[3]) + '" rx="10" class="av-paper2"/>' + tx(b[0] + b[2] / 2, b[1] + 18, z[1], 'av-tt', 'middle');
          var cx = b[0] + b[2] / 2, cy = b[1] + b[3] * 0.5, u = Math.min(b[2] / 41, (b[3] - 60) / 41), pn = svgPen(); // one scale for all three
          if(z[2] === 10) star(pn, cx, cy, u); else if(z[2] === 2) whole(pn, [cx, cy], 1.5708, u); else fab(pn, [cx, cy + 3.6 * u], [cx, cy - 3.6 * u], u, 'ab'); o += pn.o.join('');
          o += tx(b[0] + b[2] / 2, b[1] + b[3] - 14, z[2] === 1 ? 'one site' : z[2] + ' sites', 'av-tk', 'middle');
        });
        return o;
      }
      return o + qCurve(pane, [[P.KD, C.one, '']], 0);
    }
    function qAria(p){
      var m = { share: 'A binding curve: share of sites filled against free antigen, on a log axis.', cross: 'A binding curve for the weaker, related epitope.',
        marks: 'A binding curve with the marks at a tenth of the Kd, the Kd and nine times the Kd.', gain: 'A binding curve for one site, and for the whole molecule.',
        tight: 'Two binding curves, one for each antibody.', spacing: 'The same surface before and after, with the epitopes further apart.',
        which: 'A Fab, an IgG and an IgM drawn side by side.', arms: 'A Fab, an IgG and an IgM drawn side by side.' };
      return m[p.type] || '';
    }

/* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'av-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0], U = p.options ? '' : (p.unit || '');
      layout(true);
      s.done(false, 'quiz'); s.root.classList.remove('av-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'av-form'), msg = el('div', 'av-msg'), sol = el('ol', 'av-sol'), act = el('div', 'av-act'), inp = null, opts2 = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'av-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'av-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts2.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'av-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri av-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
        q.done = true; s.root.classList.add('av-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts2.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? (U === '%' ? '' : ' ') + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'av-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'av-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
      else { s.root.classList.remove('av-done'); paintCtl(); layout(true); cue.show(); if(FC) FC.kick(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'av-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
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
    window.__av = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cause: function(){ return cause.text(); },
      setCase: setCase, nm: function(v){ st.nm = v; kNm.value(v); nmMoved(); }, L: function(v){ st.L = v; kL.value(Math.log(v) / Math.LN10); lMoved(); },
      ab: function(v){ st.ab = v; redo(); }, gain: gain,
      problem: function(sd, t){ Z.type = t || ''; newProblem(sd); }, mode: function(m){ go(m, true); } };
  });
})();
