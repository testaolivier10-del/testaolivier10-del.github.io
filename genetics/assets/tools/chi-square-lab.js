/* Chi-Square Lab (genetics/tools/chi-square-lab.html): docs/tools-v2-genetics-chi-square-lab-brief.md. OWNED BY THIS
   TOOL ONLY. One idea: chance alone makes real counts miss the expected ratio, and p says how often it misses by this
   much or more. An ear of corn (every kernel is one offspring) is peeled, its kernels are counted on a sheet, and the
   ear drops into a trough at its chi-square. The pile grows into the curve.

   The scenery and labels are SVG, the ear and the pile one canvas between two SVG layers, the count sheet an HTML
   table. Everything written comes from what is drawn: the sheet counts peeled kernels, the tallies count landed ears.
   Model: GenMath.chiSquareLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.chiSquareLab;
  if(!T || !X) return;
  var MAXN = 500, CAP = X.TRAYS + 1;
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function rs(l){ return l.join(' : '); }
  function nb(t){ return t.replace(/(\d+(?:\.\d+)?)((?: : \d+)+)/g, function(m){ return m.replace(/ : /g, ' : '); }).replace(/χ² = /g, 'χ² = ').replace(/p = /g, 'p = '); }
  function say1(t){ return t.replace(/ : /g, ' to '); }
  function numOf(raw){ raw = String(raw || '').trim(); if(!raw) return null; var v = window.GenQuestions.parseNumber(raw); return v == null || !isFinite(v) ? null : /%\s*$/.test(raw) ? v / 100 : v; }

  /* ================================================================ kernels: a unit box, -1 to 1 both ways */
  var KOL = [{ a: '#B98AE0', b: '#6E35A3', c: '#3E1763', e: '#2A0D47' }, { a: '#FFF1A8', b: '#F2C230', c: '#C08A0C', e: '#85600A' }];
  var SMO = 'M-.86 -.62Q-.8 -.97 -.3 -.97H.3Q.8 -.97 .86 -.62L.93 .5Q.9 .97 .4 .97H-.4Q-.9 .97 -.93 .5Z';
  var WRI = 'M-.8 -.5Q-.86 -.86 -.5 -.84Q-.2 -.98 .06 -.8Q.4 -.98 .62 -.8Q.9 -.66 .8 -.3Q.98 0 .84 .34Q.96 .7 .62 .84Q.3 .74 .1 .92Q-.2 1 -.44 .82Q-.84 .94 -.86 .5Q-.96 .2 -.78 -.06Q-.92 -.3 -.8 -.5Z';
  var CRE = 'M-.5 -.5C-.2 -.3 -.45 0 -.2 .2S-.4 .6 -.2 .72M.1 -.66C.3 -.4 0 -.2 .2 .1S.1 .5 .3 .66M.56 -.4C.44 -.1 .64 .1 .52 .4';
  var P2 = {}; function p2(d){ return P2[d] || (P2[d] = new Path2D(d)); }
  function kernel(c, x, y, w, h, k){
    var q = KOL[k.y];
    c.save(); c.translate(x, y); c.scale(w / 2, h / 2);
    var g = c.createRadialGradient(-0.25, -0.35, 0.1, 0, 0, 1.35); g.addColorStop(0, q.a); g.addColorStop(0.42, q.b); g.addColorStop(1, q.c);
    c.fillStyle = g; c.strokeStyle = q.e; c.lineWidth = 0.1; c.lineJoin = 'round';
    var d = p2(k.w ? WRI : SMO); c.fill(d); c.stroke(d);
    if(k.w){ c.lineWidth = 0.15; c.lineCap = 'round'; c.globalAlpha = 0.7; c.stroke(p2(CRE)); }
    else { c.globalAlpha = k.y ? 0.85 : 0.55; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-0.3, -0.5, 0.3, 0.16, -0.25, 0, 7); c.fill(); }
    c.restore();
  }
  function icon(k){ var v = document.createElement('canvas'); v.width = 40; v.height = 48; v.className = 'cs-ic'; v.setAttribute('aria-hidden', 'true'); kernel(v.getContext('2d'), 20, 24, 36, 43, k); return v; }

  var PAL = {
    light: { sky0: '#BCE0F4', sky1: '#EDF7F8', h1: '#C9DFA6', h2: '#A3C774', corn0: '#8FBE55', corn1: '#5E9431', tas: '#D9B45A', tab0: '#D9AC72', tab1: '#BD8A4C', tabl: '#8A5F31', wood0: '#B98246', wood1: '#8C5C2B', wood2: '#5E3B18', pan0: '#FCF7EA', pan1: '#F3E8D0', wall: '#C9A877', cloud: '#fff' },
    dark: { sky0: '#16303F', sky1: '#22434C', h1: '#2B4A3C', h2: '#2E5638', corn0: '#4B7A33', corn1: '#2F5423', tas: '#8C7338', tab0: '#7A5A36', tab1: '#5C4126', tabl: '#33210F', wood0: '#7D5730', wood1: '#59391A', wood2: '#2E1C0B', pan0: '#2E3639', pan1: '#252C2F', wall: '#5E6A6E', cloud: '#5E7C88' }
  };

  T.mount('chi-square-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var id = T.nid('cs');
    /* st: one setup per tab (each tab keeps its own): N kernels an ear, alt = the plants do not give the hypothesis;
       ear: the one on the table ({ list, obs, terms, chi, p }) or null (still in its husk); pile: [{ v, t }] landed. */
    function fresh(set){ return { set: set, N: 160, alt: false, ear: null, pile: [], past: 0 }; }
    var TB = { two: fresh('two'), four: fresh('four') }, st = TB.two, S = { q: null, mode: 'explore' };
    function set(){ return X.SETS[st.set]; }
    function df(){ return set().kinds.length - 1; }
    function truth(){ return st.alt ? set().alt : set().hyp; }

    /* ---- the stage */
    var stage = el('div', 'cs-stage');
    var tabs = K.tabs({ label: 'What is tested', big: true, value: 'two', items: [{ value: 'two', label: 'Test 3 : 1' }, { value: 'four', label: 'Test 9 : 3 : 3 : 1' }], onChange: function(v){ setTab(v); } });
    tabs.value('two'); tabs.el.classList.add('cs-tabs');
    var head = K.head({ purpose: 'How far off is too far for chance?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'cs-scene', '<svg class="cs-svg cs-back" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="cs-bg"></g><g class="cs-sh"></g></svg><canvas class="cs-cv" aria-hidden="true"></canvas><svg class="cs-svg cs-front" aria-hidden="true" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"></svg>');
    var back = scene.querySelector('.cs-back'), front = scene.querySelector('.cs-front'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), gBg = back.querySelector('.cs-bg'), gSh = back.querySelector('.cs-sh');
    var layer = K.layer(scene), sheet = el('div', 'cs-sheet'); layer.el.appendChild(sheet);
    var hit = el('button', 'cs-hit'); hit.type = 'button'; hit.tabIndex = -1; hit.setAttribute('aria-hidden', 'true'); layer.el.appendChild(hit);
    hit.addEventListener('click', function(){ press(1); });
    var ctl = el('div', 'cs-ctl'), cause = K.cause({ label: 'What this ear says' }), live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the controls */
    function seg(label, items, on){
      var b = el('div', 'cs-seg'), lid = T.nid('cs-l'), cur = null;
      b.innerHTML = '<span class="cs-seg-l" id="' + lid + '">' + label + '</span><span class="cs-seg-b" role="group" aria-labelledby="' + lid + '"></span>';
      var h = b.lastChild;
      function fill(list){ h.innerHTML = list.map(function(i){ return '<button type="button" class="cs-opt" data-v="' + i.v + '"' + (i.a ? ' aria-label="' + i.a + '"' : '') + '>' + i.t + '</button>'; }).join(''); paint(); }
      function paint(){ h.querySelectorAll('.cs-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      h.addEventListener('click', function(e){ var o = e.target.closest('.cs-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      fill(items);
      return { el: b, fill: fill, value: function(v){ cur = String(v); paint(); } };
    }
    var sTruth = seg('Plants really give', [], function(v){ st.alt = v === 'alt'; emptied(); tour.did('truth'); say('The plants now really give ' + say1(rs(truth())) + '. The hypothesis is still ' + say1(rs(set().hyp)) + '. The trough is empty.'); });
    var sN = seg('Kernels counted', [80, 160, 320].map(function(v){ return { v: v, t: v }; }), function(v){ st.N = +v; emptied(); tour.did('n'); say(v + ' kernels are counted on each ear. The trough is empty.'); });
    ctl.appendChild(sTruth.el); ctl.appendChild(sN.el);
    var bar = el('div', 'cs-bar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Count ears');
    bar.innerHTML = '<button type="button" class="cs-mk is-pri" data-k="1" aria-label="Peel and count 1 ear">+1 ear</button><button type="button" class="cs-mk" data-k="10" aria-label="Count 10 ears">+10</button><button type="button" class="cs-mk" data-k="100" aria-label="Count 100 ears">+100</button><button type="button" class="cs-mk cs-clr" data-k="0" aria-label="Empty the trough" title="Empty the trough">' + K.icon('again') + '</button>';
    layer.el.appendChild(bar);
    bar.addEventListener('click', function(e){ var b = e.target.closest('.cs-mk'); if(!b || b.getAttribute('aria-disabled') === 'true') return; press(+b.getAttribute('data-k')); });
    function press(k){
      if(S.q) return; cue.hide(true);
      if(!k){ emptied(); say('The trough is empty.'); return; }
      make(k); tour.did('make'); see();
    }
    function paintCtl(){
      sTruth.fill([{ v: 'hyp', t: rs(set().hyp), a: say1(rs(set().hyp)) + ', as the hypothesis says' }, { v: 'alt', t: rs(set().alt), a: say1(rs(set().alt)) + ', so the hypothesis is false' }]); sTruth.value(st.alt ? 'alt' : 'hyp'); sN.value(st.N);
    }
    function paintBar(){
      var left = MAXN - st.pile.length - waiting();
      bar.querySelectorAll('.cs-mk').forEach(function(b){ var k = +b.getAttribute('data-k'); b.setAttribute('aria-disabled', String(k ? left < k : !st.pile.length && !waiting())); });
    }

    /* ================================================================ layout */
    var G = null, dpr = 1, font = 'sans-serif';
    // the first three questions need the ear and the sheet, not the trough
    // Explore on a phone held sideways: the sheet beside the ear, and a lower scene
    function flat(W){ return !S.q && W >= 740 && window.innerWidth < 1000 && window.innerHeight < 540; }
    function bare(t){ return t === 'expected' || t === 'terms' || t === 'df'; }
    function geo(W, H){
      var q = S.q, wide = W >= 860 || flat(W), four = set().kinds.length > 2, pile = !!q && q.p.type === 'pile', noT = !!q && bare(q.p.type), g = { W: W, H: H, wide: wide, pile: pile, noT: noT };
      g.barY = wide ? 14 : 8; var top = q ? 10 : g.barY + (wide ? 56 : 50);
      if(wide){
        g.cols = 40; g.rows = 8; g.sheetW = clamp(W * 0.32, 372, 430); g.sheetX = W - g.sheetW - 18; g.sheetY = top;
        g.x0 = 46; g.x1 = g.sheetX - 92; g.R = Math.min((g.x1 - g.x0) / 7.4, 94, H * 0.17); var low = H < 520; g.cy = low ? top + g.R + 12 : top + Math.max(g.R + 26, 100); g.low = low;
        g.ty = pile ? Math.max(90, H * 0.24) : low ? Math.max(g.cy + g.R + 14, top + (four ? 172 : 128)) : Math.max(g.cy + g.R + 26, top + (four ? 206 : 150) + 10);
        if(noT){ g.x0 = 60; g.x1 = W - 150; g.sheetW = Math.min(620, W - 120); g.sheetX = (W - g.sheetW) / 2; var sh = four ? 240 : 176, rest = Math.max(230, H - sh - 30); g.R = Math.min((g.x1 - g.x0) / 5.6, rest * 0.4); g.cy = 8 + rest / 2; g.sheetY = H - sh - 18; g.ty = H + 40; }
      } else {
        g.cols = 32; g.rows = 10; g.x0 = 26; g.x1 = W - Math.max(44, W * 0.15); g.R = clamp((g.x1 - g.x0) / 6.2, 40, 84); g.cy = top + g.R + 10;
        g.sheetW = Math.min(W - 16, 480); g.sheetX = (W - g.sheetW) / 2; g.sheetY = g.cy + g.R + 12;
        g.ty = pile ? 12 : noT ? H + 40 : g.sheetY + shH(four) + 8;
      }
      // the trough
      g.tx0 = wide ? 18 : 5; g.tx1 = W - g.tx0; g.fr = wide ? 12 : 8; g.shelf = H - 36; g.px0 = g.tx0 + g.fr; g.px1 = g.tx1 - g.fr; g.sw = (g.px1 - g.px0) / CAP;
      g.rowH = wide ? 19 : 17; g.rows2 = wide ? 2 : 3; g.top = g.ty + g.fr + (pile ? 30 : 8 + (g.rows2 + 1) * g.rowH); // lines of text over the trays
      var pm = 0; for(var i = 0; i < 3; i++) pm = Math.max(pm, X.share(i, df())); if(df() === 3) pm = Math.max(pm, 0.242 * X.width(3)); g.K = Math.max(60, g.shelf - g.top) / (pm * 1.07);
      return g;
    }
    function xOf(v){ var t = v / X.width(df()); return t >= X.TRAYS ? G.px0 + (X.TRAYS + 0.5) * G.sw : G.px0 + t * G.sw; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 200) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); font = getComputedStyle(scene).fontFamily || 'sans-serif';
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      [back, front].forEach(function(v){ v.setAttribute('viewBox', '0 0 ' + W + ' ' + H); v.setAttribute('width', W); v.setAttribute('height', H); });
      var host = G.W >= 1060 && !S.q ? layer.el : stage; if(ctl.parentNode !== host){ if(host === stage) stage.insertBefore(ctl, live); else layer.el.insertBefore(ctl, bar); }
      ctl.classList.toggle('is-on', host === layer.el); ctl.hidden = !!S.q; bar.hidden = !!S.q;
      bar.style.top = G.barY + 'px'; bar.style.left = G.wide ? '' : '50%'; bar.classList.toggle('is-r', G.wide);
      sheet.style.left = G.sheetX + 'px'; sheet.style.top = G.sheetY + 'px'; sheet.style.width = G.sheetW + 'px'; sheet.hidden = G.pile; sheet.classList.toggle('is-big', G.noT && G.wide); sheet.classList.toggle('is-low', !!G.low && !G.noT);
      hit.style.left = G.x0 - 14 + 'px'; hit.style.top = n1(G.cy - G.R) + 'px'; hit.style.width = G.x1 - G.x0 + 60 + 'px'; hit.style.height = 2 * G.R + 'px'; hit.hidden = !!S.q;
      EAR = {}; SPR = {}; drawBg(); drawFront(); rescale(true); paintSheet(true); labels(); paint(); if(cue.active()) cue.place();
    }
    function shH(four){ return window.innerWidth > 640 ? (four ? 196 : 142) : (four ? 154 : 106); } // the count sheet's height, stacked
    function nn(v){ return n1(Math.max(0, v)); }
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, four = set().kinds.length > 2, ph = vw < 640;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var pile = S.q && S.q.p.type === 'pile', W = scene.clientWidth, base = flat(W) ? (four ? 440 : 400) : W >= 860 ? 540 : (S.q ? 0 : 42) + 2 * clamp((W - 70) / 6.2, 40, 84) + shH(four) + (S.q && bare(S.q.p.type) ? 46 : 290);
      scene.style.height = Math.round(pile ? (ph ? 300 : 380) : base) + 'px';
    }
    // a press on a phone: bring the trough and the conclusion under it into view when they are cut off, never hiding the buttons
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var r = scene.getBoundingClientRect(), d = Math.min(cause.el.getBoundingClientRect().bottom + 8 - window.innerHeight, r.top); if(d > 1) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- the scenery */
    function drawBg(){
      var P = PAL[dark() ? 'dark' : 'light'], W = G.W, H = G.H, r = M.rng(5), i, o;
      function lg(n, a, b){ return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
      o = '<defs>' + lg('sky', P.sky0, P.sky1) + lg('tab', P.tab0, P.tab1) + lg('wd', P.wood0, P.wood1) + lg('pn', P.pan0, P.pan1) + lg('cn', P.corn0, P.corn1) + '<clipPath id="' + id + 'cl"><rect x="' + G.px0 + '" y="' + n1(G.top) + '" width="' + n1(G.px1 - G.px0) + '" height="' + nn(G.shelf - G.top) + '"/></clipPath></defs>';
      var ty = G.pile ? G.ty - 26 : Math.max(44, G.cy - (G.wide ? 6 : 2)), hz = ty - (G.wide ? 64 : 40);
      o += '<rect width="' + W + '" height="' + n1(ty + 4) + '" fill="url(#' + id + 'sky)"/>';
      [[0.2, 26, 1], [0.56, 40, 0.8], [0.86, 22, 0.9]].forEach(function(c){ if(G.wide) o += '<g fill="' + P.cloud + '" opacity=".75" transform="translate(' + n1(W * c[0]) + ' ' + c[1] + ') scale(' + c[2] + ')"><ellipse rx="26" ry="10"/><circle cx="-8" cy="-7" r="10"/><circle cx="8" cy="-9" r="12"/></g>'; });
      [[hz, P.h1, 9, 2.1], [hz + 14, P.h2, 6, 3.3]].forEach(function(q){ var d = 'M0 ' + n1(ty + 4); for(i = 0; i <= 24; i++) d += 'L' + n1(W * i / 24) + ' ' + n1(q[0] + Math.sin(i / 24 * Math.PI * q[3]) * q[2]); o += '<path d="' + d + 'L' + W + ' ' + n1(ty + 4) + 'Z" fill="' + q[1] + '"/>'; });
      // rows of corn behind the table
      var step = G.wide ? 25 : 19, hgt = G.wide ? 62 : 42;
      for(i = 0; i * step < W + step; i++){
        var x = i * step + r() * 6, h = hgt * (0.82 + r() * 0.32), y = ty + 4;
        o += '<g transform="translate(' + n1(x) + ' ' + n1(y) + ')"><path d="M0 0V' + n1(-h) + '" stroke="' + P.corn1 + '" stroke-width="3"/><path d="M0 ' + n1(-h) + 'l-5 -9M0 ' + n1(-h) + 'v-12M0 ' + n1(-h) + 'l5 -9" stroke="' + P.tas + '" stroke-width="1.8" stroke-linecap="round"/>';
        for(var k = 0; k < 4; k++){ var yy = -h * (0.2 + k * 0.2), sd = (k + i) % 2 ? 1 : -1; o += '<path d="M0 ' + n1(yy) + 'q' + (9 * sd) + ' -14 ' + (19 * sd) + ' ' + n1(-3 + r() * 5) + 'q' + (-10 * sd) + ' -4 ' + (-19 * sd) + ' 8Z" fill="url(#' + id + 'cn)"/>'; }
        o += '</g>';
      }
      // the table
      o += '<rect y="' + n1(ty) + '" width="' + W + '" height="' + nn(H - ty) + '" fill="url(#' + id + 'tab)"/><rect y="' + n1(ty) + '" width="' + W + '" height="3" fill="#fff" opacity="' + (dark() ? 0.08 : 0.35) + '"/>';
      var pk = G.wide ? 46 : 34; for(i = 1; ty + i * pk < H; i++) o += '<path d="M0 ' + n1(ty + i * pk) + 'H' + W + '" stroke="' + P.tabl + '" stroke-width="1.6" opacity=".35"/>';
      for(i = 0; i < (G.wide ? 34 : 16); i++){ var gx = r() * W, gy = ty + 10 + r() * (H - ty - 20); o += '<path d="M' + n1(gx) + ' ' + n1(gy) + 'q' + n1(20 + r() * 26) + ' ' + n1(-3 + r() * 6) + ' ' + n1(50 + r() * 60) + ' 0" fill="none" stroke="' + P.tabl + '" stroke-width="1" opacity=".22"/>'; }
      if(!G.noT){
      // the trough: a wooden box with a wall at each tray, the back lined with paper
      o += '<rect x="' + (G.tx0 + 3) + '" y="' + n1(G.ty + 6) + '" width="' + (G.tx1 - G.tx0) + '" height="' + nn(H - G.ty - 8) + '" rx="10" fill="#000" opacity=".2"/><rect x="' + G.tx0 + '" y="' + n1(G.ty) + '" width="' + (G.tx1 - G.tx0) + '" height="' + nn(H - G.ty - 4) + '" rx="10" fill="url(#' + id + 'wd)" stroke="' + P.wood2 + '" stroke-width="2"/>' +
        '<rect x="' + G.px0 + '" y="' + n1(G.ty + G.fr) + '" width="' + n1(G.px1 - G.px0) + '" height="' + nn(G.shelf - G.ty - G.fr) + '" rx="3" fill="url(#' + id + 'pn)" stroke="' + P.wood2 + '" stroke-width="1.4"/>';
      for(i = 1; i < CAP; i++) o += '<rect x="' + n1(G.px0 + i * G.sw - 1) + '" y="' + n1(G.top + (G.shelf - G.top) * 0.3) + '" width="2" height="' + nn((G.shelf - G.top) * 0.7) + '" fill="' + P.wall + '"/>'; }
      gBg.innerHTML = o;
    }
    function curve(a){
      var w = X.width(df()), n = 150, d = '', i, end = X.TRAYS * w, t, v;
      a = a == null ? 0.004 : Math.max(0.004, a);
      for(i = 0; i <= n; i++){ t = i / n; v = a + (end - a) * t * t; d += (i ? 'L' : 'M') + n1(xOf(Math.min(v, end - 1e-6))) + ' ' + n1(Math.max(G.top - 40, G.shelf - X.density(v, df()) * w * G.K)); }
      return d;
    }
    var FR = {};
    function tx(x, y, t, cls, a){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawFront(){
      var D = df(), c = X.crit(D), xc = xOf(c), o = '', i, w = X.width(D), step = D === 1 ? 2 : 5, y0 = G.ty + G.fr;
      o += '<path class="cs-curve-c" clip-path="url(#' + id + 'cl)" d="' + curve() + '"/><path class="cs-curve" clip-path="url(#' + id + 'cl)" d="' + curve() + '"/>';
      o += '<g class="cs-crit"><path d="M' + n1(xc) + ' ' + n1(y0 + 4) + 'V' + n1(G.shelf) + '" class="cs-crit-l"/>' + tx(xc + 7, y0 + G.rowH - 2, 'critical value ' + c.toFixed(3), 'cs-ct') + (G.wide ? tx(xc + 7 + textW('critical value ' + c.toFixed(3), 14) + 14, y0 + G.rowH - 2, '', 'cs-ct cs-past') : tx(xc + 7, y0 + 2 * G.rowH - 2, '', 'cs-ct cs-past')) + '</g>';
      o += '<g class="cs-cur" visibility="hidden"><path class="cs-cur-c" d="M0 ' + n1(G.top - 8) + 'V' + n1(G.shelf) + '"/><path class="cs-cur-l" d="M0 ' + n1(G.top - 8) + 'V' + n1(G.shelf) + '"/><path class="cs-cur-t" d="M-7 ' + n1(G.shelf + 9) + 'L0 ' + n1(G.shelf) + 'L7 ' + n1(G.shelf + 9) + 'Z"/></g><g class="cs-pill" visibility="hidden"><rect height="23" rx="11.5"/><text y="16"></text></g>';
      o += tx(xc + 7, y0 + G.rows2 * G.rowH - 2, '', 'cs-far');
      for(i = 0; i * step <= X.TRAYS * w - 0.5; i++) o += tx(xOf(i * step) + (i ? 0 : 5), G.H - 14, i * step, 'cs-ax', 'middle');
      o += tx(G.px0 + (X.TRAYS + 0.5) * G.sw, G.H - 14, 'more', 'cs-ax', 'middle') + tx(xOf(step * (D === 1 ? 2.5 : 1.5)), G.H - 14, G.wide ? 'χ² (how far off)' : 'χ²', 'cs-ax cs-axn', 'middle') + '<g class="cs-cnt"></g>';
      front.innerHTML = G.noT ? '<g class="cs-crit"></g><text class="cs-past"></text><g class="cs-cur"></g><g class="cs-pill"></g><text class="cs-far"></text><g class="cs-cnt"></g>' : o;
      FR = { crit: front.querySelector('.cs-crit'), past: front.querySelector('.cs-past'), cur: front.querySelector('.cs-cur'), pill: front.querySelector('.cs-pill'), far: front.querySelector('.cs-far'), cnt: front.querySelector('.cs-cnt') };
    }

    /* ================================================================ the ear, on the canvas */
    var EAR = {}, SPR = {};
    function rad(u){ // the ear's half height along its length, tip (0) to butt (1)
      return G.R * (0.5 + 0.5 * Math.sin(Math.min(1, u / 0.42) * Math.PI / 2)) * (u > 0.7 ? 1 - 0.3 * Math.pow((u - 0.7) / 0.3, 2.6) : 1);
    }
    function earCv(list){ // every peeled kernel of one ear, drawn once
      var v = document.createElement('canvas'), x0 = G.x0 - 12, w = G.x1 - G.x0 + 24, h = 2 * G.R + 12, c = v.getContext('2d'), cw = (G.x1 - G.x0) / G.cols, i, kinds = set().kinds, sp = 150 / G.rows * Math.PI / 180;
      v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); v.b = [x0, G.cy - h / 2, w, h]; c.scale(dpr, dpr); c.translate(-x0, -(G.cy - h / 2));
      // the cob shows between the kernels
      c.fillStyle = '#B99445'; c.beginPath(); for(i = 0; i <= 40; i++) c.lineTo(G.x0 + (G.x1 - G.x0) * i / 40, G.cy - rad(i / 40) * 0.97); for(i = 40; i >= 0; i--) c.lineTo(G.x0 + (G.x1 - G.x0) * i / 40, G.cy + rad(i / 40) * 0.97); c.fill();
      for(i = 0; i < G.cols * G.rows; i++){
        var col = Math.floor(i / G.rows), row = i % G.rows, k = i < list.length ? kinds[list[i]] : null; if(!k) break;
        var R = rad((col + 0.5) / G.cols), a0 = (row - G.rows / 2) * sp, a1 = a0 + sp, y0 = R * Math.sin(a0), y1 = R * Math.sin(a1);
        kernel(c, G.x0 + (col + 0.5) * cw, G.cy + (y0 + y1) / 2, cw * 1.02, (y1 - y0) * 1.0, k);
      }
      // the ear is round: darker at its edges
      var g = c.createLinearGradient(0, G.cy - G.R, 0, G.cy + G.R); g.addColorStop(0, 'rgba(20,5,30,.42)'); g.addColorStop(0.24, 'rgba(20,5,30,0)'); g.addColorStop(0.36, 'rgba(255,255,255,.12)'); g.addColorStop(0.62, 'rgba(20,5,30,0)'); g.addColorStop(1, 'rgba(20,5,30,.5)');
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(x0, G.cy - h / 2, w, h);
      return v;
    }
    function leafP(c, x, y, len, wid, ang, f0, f1){
      c.save(); c.translate(x, y); c.rotate(ang); var g = c.createLinearGradient(0, -wid, 0, wid); g.addColorStop(0, f0); g.addColorStop(1, f1);
      c.fillStyle = g; c.strokeStyle = '#47702A'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -wid * 0.75); c.bezierCurveTo(len * 0.4, -wid * 1.25, len * 0.75, -wid * 0.7, len, wid * 0.25); c.bezierCurveTo(len * 0.72, wid * 0.9, len * 0.36, wid * 1.2, 0, wid * 0.75); c.closePath(); c.fill(); c.stroke();
      c.globalAlpha *= 0.45; c.strokeStyle = '#F0F6C9'; c.lineWidth = 1; for(var k = -1; k < 2; k++){ c.beginPath(); c.moveTo(2, k * wid * 0.4); c.quadraticCurveTo(len * 0.5, k * wid * 0.62 - wid * 0.1, len * 0.9, wid * 0.16); c.stroke(); }
      c.restore();
    }
    /* open: the share of the ear's length that is peeled (0 closed). sx: the whole ear slid sideways. */
    function drawEar(open, v, sx, alpha){
      var c = cx, L = G.x1 - G.x0, xb = G.x0 + L * open, R = G.R, i, n, u, y;
      c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(sx || 0, 0);
      // shadow on the table, the stem
      c.fillStyle = 'rgba(30,15,0,.26)'; c.beginPath(); c.ellipse((G.x0 + G.x1) / 2 + 12, G.cy + R * 0.94, L * 0.54, R * 0.24, 0, 0, 7); c.fill();
      c.lineCap = 'round'; c.strokeStyle = '#5D7F33'; c.lineWidth = R * 0.3; c.beginPath(); c.moveTo(G.x1 - 4, G.cy); c.lineTo(G.x1 + R * 0.46, G.cy + 3); c.stroke(); c.strokeStyle = '#A9C56E'; c.lineWidth = R * 0.12; c.beginPath(); c.moveTo(G.x1, G.cy - R * 0.05); c.lineTo(G.x1 + R * 0.44, G.cy); c.stroke();
      // silk at the tip while the husk is closed
      if(open < 0.06){ c.globalAlpha *= 1 - open / 0.06; c.strokeStyle = '#B5793A'; c.lineWidth = 1.5; for(i = 0; i < 9; i++){ c.beginPath(); c.moveTo(G.x0 + 4, G.cy + (i - 4) * 1.4); c.quadraticCurveTo(G.x0 - 12, G.cy + (i - 4) * 3 - 5, G.x0 - 19 - (i % 3) * 3, G.cy + (i - 4) * 5.2 + (i % 2) * 5); c.stroke(); } c.globalAlpha = alpha == null ? 1 : alpha; }
      if(v && open > 0){ c.save(); c.beginPath(); c.rect(G.x0 - 14, G.cy - R - 8, xb - G.x0 + 14, 2 * R + 16); c.clip(); c.drawImage(v, v.b[0], v.b[1], v.b[2], v.b[3]); c.restore(); }
      // leaves folded back from the peeled part
      var fold = clamp(open * 4, 0, 1), fl = R * (0.62 + 0.5 * fold);
      if(open > 0.02){ leafP(c, xb + 2, G.cy - R * 0.72, fl * 1.35, R * 0.26, -0.42 * fold, '#B9D67C', '#6F9E3C'); leafP(c, xb + 2, G.cy + R * 0.72, fl * 1.35, R * 0.26, 0.4 * fold, '#8DB854', '#4F7D2B'); }
      // the husk that still covers the rest
      if(open < 0.999){
        n = 26; c.beginPath();
        function e(t){ u = open + (1 - open) * t; return [G.x0 + L * u, rad(u) * (1.06 + 0.02 * Math.sin(u * 20))]; }
        for(i = 0; i <= n; i++){ y = e(i / n); c.lineTo(y[0], G.cy - y[1]); } c.bezierCurveTo(G.x1 + R * 0.2, G.cy - R * 0.5, G.x1 + R * 0.3, G.cy - R * 0.2, G.x1 + R * 0.3, G.cy); c.bezierCurveTo(G.x1 + R * 0.3, G.cy + R * 0.2, G.x1 + R * 0.2, G.cy + R * 0.5, G.x1, G.cy + e(1)[1]);
        for(i = n; i >= 0; i--){ y = e(i / n); c.lineTo(y[0], G.cy + y[1]); }
        // its ragged edge: points toward the tip
        var r0 = rad(open) * 1.06, pt = R * (open < 0.02 ? 0.5 : 0.2);
        if(open < 0.02) c.quadraticCurveTo(G.x0 - pt, G.cy + r0 * 0.3, G.x0 - pt * 0.8, G.cy), c.quadraticCurveTo(G.x0 - pt, G.cy - r0 * 0.3, xb, G.cy - r0);
        else for(i = 0; i < 4; i++){ var ya = G.cy + r0 * (1 - i * 0.5), yb = G.cy + r0 * (0.5 - i * 0.5); c.quadraticCurveTo(xb - pt, (ya + yb) / 2 + 4, xb - pt * 1.1, (ya + yb) / 2); c.quadraticCurveTo(xb - pt * 0.7, yb + 2, xb, yb); }
        c.closePath(); var g = c.createLinearGradient(0, G.cy - R, 0, G.cy + R); g.addColorStop(0, '#7DA845'); g.addColorStop(0.28, '#C5DE8B'); g.addColorStop(0.6, '#8FBA54'); g.addColorStop(1, '#45702A'); c.fillStyle = g; c.fill(); c.strokeStyle = '#3F6624'; c.lineWidth = 1.5; c.stroke();
        c.save(); c.clip(); for(i = -4; i <= 4; i++){ c.strokeStyle = i % 2 ? 'rgba(245,250,215,.5)' : 'rgba(62,100,34,.5)'; c.lineWidth = i % 2 ? 1.2 : 1.6; c.beginPath(); for(n = 0; n <= 20; n++){ u = open + (1 - open) * n / 20; c.lineTo(G.x0 + L * u, G.cy + rad(u) * Math.sin(i * 0.3)); } c.stroke(); } c.restore();
      }
      if(open > 0.02){ leafP(c, xb - 1, G.cy - R * 0.2, fl * 1.02, R * 0.3, -0.16 * fold, '#D3E6A0', '#86B04B'); leafP(c, xb - 1, G.cy + R * 0.28, fl * 1.1, R * 0.28, 0.14 * fold, '#B4D177', '#628F36'); }
      c.restore();
    }

    // the ear at rest while others fall: drawn once, then copied
    var EC = {};
    function earStill(){
      if(EC.g !== G || EC.open !== V.open || EC.img !== V.img){
        var v = document.createElement('canvas'), main = cx; v.width = cv.width; v.height = Math.min(cv.height, Math.ceil((G.cy + 2 * G.R) * dpr));
        cx = v.getContext('2d'); cx.scale(dpr, dpr); drawEar(V.open, V.img, 0); cx = main; EC = { g: G, open: V.open, img: V.img, c: v };
      }
      cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(EC.c, 0, 0); cx.restore();
    }

    /* ================================================================ the pile: one small ear for each ear counted */
    var sc = null, pileCv = null, old = null, gone = null;
    // the curve never moves: it holds n* ears (at least 100), and an ear is drawn at 1/n* of the area under it
    function rescale(force){
      if(!G) return;
      var m = Math.max(100, st.pile.length + waiting()), best = null, c, d;
      for(c = 1; c <= 60; c++){ d = G.sw / c; var pitch = G.K * c / m, e = Math.abs(Math.log(pitch / d / 0.95)); if(!best || e < best.e) best = { e: e, c: c, d: Math.min(d, pitch * 1.3), w: d, h: pitch, m: m }; }
      if(!force && sc && sc.m === best.m) return;
      if(!force && pileCv && st.pile.length && !K.reduced()) old = { c: pileCv, t: 0 };
      sc = best; repile();
    }
    function spot(t, k, lone){ if(lone != null) return [Math.min(xOf(lone) + sc.d * LONE * 0.6, G.px1 - sc.d), G.shelf - sc.d * LONE * 0.42]; var c = sc.c, row = Math.floor(k / c), col = row % 2 ? c - 1 - k % c : k % c; return [G.px0 + t * G.sw + (col + 0.5) * sc.w, G.shelf - (row + 0.5) * sc.h]; }
    var LONE = 2.2; // the first ear, alone in the trough, is drawn larger beside its line
    function mini(far, big){ // a small ear of corn; pale when it misses by less than the ear on the table
      var D = sc.d * (big || 1), k = (far ? 'f' : 'n') + D.toFixed(2) + dark(); if(SPR[k]) return SPR[k];
      var v = document.createElement('canvas'), d = D, c = v.getContext('2d'); v.width = v.height = Math.ceil((d + 2) * dpr); c.scale(dpr, dpr); c.translate(d / 2 + 1, d / 2 + 1); c.rotate(-0.5);
      var a = d * 0.47, b = d * 0.3; c.fillStyle = '#7FAE45'; c.beginPath(); c.ellipse(a * 0.42, 0, a * 0.62, b * 1.02, 0, 0, 7); c.fill();
      c.fillStyle = '#F2C230'; c.strokeStyle = '#85600A'; c.lineWidth = Math.max(0.5, d * 0.05); c.beginPath(); c.ellipse(-a * 0.16, 0, a * 0.82, b, 0, 0, 7); c.fill(); c.stroke();
      if(d > 5){ c.fillStyle = '#6E35A3'; [[-0.6, -0.1], [-0.3, 0.42], [-0.16, -0.5], [0.1, 0.1], [0.36, -0.36], [0.36, 0.46], [-0.4, -0.42]].forEach(function(q){ c.beginPath(); c.arc(a * q[0], b * q[1], Math.max(0.6, d * 0.07), 0, 7); c.fill(); }); }
      if(!far){ c.globalCompositeOperation = 'source-atop'; c.fillStyle = dark() ? 'rgba(40,48,51,.62)' : 'rgba(250,243,226,.68)'; c.fillRect(-d, -d, 2 * d, 2 * d); }
      return (SPR[k] = v);
    }
    function put(c, v, x, y, z){ z = (z || 1) / dpr; c.drawImage(v, x - v.width * z / 2, y - v.height * z / 2, v.width * z, v.height * z); }
    // with a false hypothesis the pile's share is not p, so no ear goes pale
    function farOf(v){ return mark == null || st.alt || v >= mark - 1e-9; }
    function repile(){
      pileCv = document.createElement('canvas'); pileCv.width = cv.width; pileCv.height = cv.height; var c = pileCv.getContext('2d'); c.scale(dpr, dpr);
      var by = []; for(var i = 0; i < CAP; i++) by.push([]); st.pile.forEach(function(e){ by[e.t].push(e.v); });
      // inside a tray the ears lie in order from left to right, so the blue line cuts it where it stands
      by.forEach(function(l, t){ var q = l.map(function(v, k){ return spot(t, k, st.pile.length === 1 ? v : null); }).sort(function(a, b){ return a[0] - b[0] || b[1] - a[1]; }); l.sort(function(a, b){ return a - b; }).forEach(function(v, k){ put(c, mini(farOf(v), st.pile.length === 1 ? LONE : 1), q[k][0], q[k][1]); }); });
      tc = by.map(function(l){ return l.length; });
    }
    var tc = [], mark = null, shown = null; // mark: chi-square of the ear the blue line stands on
    function land(v){
      var lone = !st.pile.length && waiting() <= 1;
      var t = X.tray(v, df()); st.pile.push({ v: v, t: t }); if(v > X.crit(df())) st.past++;
      var c = pileCv.getContext('2d'), q = spot(t, tc[t]++, lone ? v : null); put(c, mini(true, lone ? LONE : 1), q[0], q[1]);
    }

    /* ================================================================ the count sheet */
    var CE = {};
    function fx(v){ return X.num(v, 2); }
    function paintSheet(force){
      var q = S.q, k = set().kinds, i, ks = st.set + (q ? q.p.type + q.seed : '');
      if(force || sheet.getAttribute('data-k') !== ks){
        sheet.setAttribute('data-k', ks); sheet.innerHTML = '';
        var t = el('table', 'cs-tb' + (k.length > 2 ? ' is-four' : '')), r;
        t.innerHTML = '<caption>Hypothesis <b>' + nb(rs(set().hyp)) + '</b></caption><thead><tr><th scope="col"><span class="tk2-sr">Kind</span></th><th scope="col" abbr="Observed">Observed</th><th scope="col">Expected</th><th scope="col" class="cs-th3">(O − E)² / E</th></tr></thead>';
        var b = el('tbody'); CE = { o: [], e: [], t: [] };
        k.forEach(function(x){ r = el('tr'); var h = el('th'); h.scope = 'row'; h.appendChild(icon(x)); h.appendChild(el('span', '', x.name)); r.appendChild(h); ['o', 'e', 't'].forEach(function(c){ var d = el('td', 'cs-' + c); r.appendChild(d); CE[c].push(d); }); b.appendChild(r); });
        r = el('tr', 'cs-sum'); r.innerHTML = '<th scope="row" colspan="3">Add them up: χ²</th>'; CE.s = el('td'); r.appendChild(CE.s); b.appendChild(r); t.appendChild(b); sheet.appendChild(t);
      }
      var E = X.expected(st.N, set().hyp), v = shown, o;
      function w(e, x){ x = x == null ? '' : String(x); if(e.textContent !== x) e.textContent = x; e.classList.toggle('is-ask', x === '?'); }
      var ask = q && !q.done ? q.p.type : '', past = q ? X.STEP.indexOf(q.p.type) : 9;
      for(i = 0; i < k.length; i++){
        o = v ? v.obs[i] : ''; w(CE.o[i], o); w(CE.e[i], ask === 'expected' ? '?' : fx(E[i]));
        w(CE.t[i], ask === 'terms' ? '?' : ask === 'expected' || (q && past < 1) ? '' : v && v.full ? v.terms[i].toFixed(3) : '');
      }
      w(CE.s, ask === 'terms' || (q && past < 1) ? '' : v && v.full ? v.chi.toFixed(2) : '');
    }

    /* ---- the labels of the trough */
    function pText(v){ return 'p ' + (v < 0.001 ? '< 0.001' : '= ' + X.pText(v)); }
    function labels(){
      if(!G || !FR.crit) return;
      if(G.noT){ gSh.innerHTML = ''; return; }
      var q = S.q, pq = q && q.p.type === 'pile', n = st.pile.length, hideC = pq && !q.done, c = X.crit(df());
      FR.crit.style.display = hideC ? 'none' : '';
      FR.past.textContent = n && !q ? 'past it: ' + st.past + ' of ' + n + (n >= MAXN ? ', full' : '') : '';
      var m = mark, on = m != null;
      FR.cur.setAttribute('visibility', on ? 'visible' : 'hidden'); FR.pill.setAttribute('visibility', on ? 'visible' : 'hidden');
      var far = on ? st.pile.filter(function(e){ return e.v >= m - 1e-9; }).length : 0;
      FR.far.textContent = on && n > 1 && !q && !st.alt ? 'this far or further: ' + far + ' of ' + n : '';
      if(on){
        var x = xOf(m); FR.cur.setAttribute('transform', 'translate(' + n1(x) + ' 0)');
        var t = FR.pill.querySelector('text'), s1 = pq ? 'your ear, χ² = ' + m.toFixed(2) : 'χ² = ' + m.toFixed(2) + ', ' + pText(X.p(m, df())); t.textContent = s1; var w = textW(s1, 13) + 20, px = clamp(x - w / 2, G.px0 + 3, G.px1 - w - 3), y = pq ? G.ty + G.fr + 4 : G.ty + G.fr + G.rows2 * G.rowH + 2;
        FR.pill.setAttribute('transform', 'translate(' + n1(px) + ' ' + n1(y) + ')'); FR.pill.querySelector('rect').setAttribute('width', n1(w)); t.setAttribute('x', n1(w / 2));
        gSh.innerHTML = '<path clip-path="url(#' + id + 'cl)" class="cs-tail" d="' + (m >= X.TRAYS * X.width(df()) ? '' : curve(m) + 'L' + n1(G.px0 + X.TRAYS * G.sw) + ' ' + G.shelf + 'L' + n1(x) + ' ' + G.shelf + 'Z') + '"/><rect class="cs-tail-b" x="' + n1(x) + '" y="' + n1(G.shelf) + '" width="' + n1(G.px1 - x) + '" height="5"/>';
      } else gSh.innerHTML = '';
      var cn = ''; if(pq) tc.forEach(function(k, i){ if(k || i < 6) cn += tx(G.px0 + (i + 0.5) * G.sw, Math.min(G.shelf - 6, G.shelf - Math.ceil(k / sc.c) * sc.h - 6), k, 'cs-n', 'middle'); }); FR.cnt.innerHTML = cn;
    }
    var TW = {}; function textW(t, f){ var k = t + f; if(TW[k]) return TW[k]; cx.save(); cx.font = '900 ' + f + 'px ' + font; TW[k] = cx.measureText(t).width + 1; cx.restore(); return TW[k]; }

    function paintCause(take){
      if(S.q) return;
      var e = shown && shown.full ? shown : null, k = set().kinds, E = X.expected(st.N, set().hyp);
      if(!e){ cause.set([{ t: 'expected ' + E.map(fx).join(' and ').replace(/ and (?=.* and )/g, ', '), role: 'ink' }, { t: job || jobs.length ? 'counting the kernels' : 'peel an ear to compare', role: 'ink' }], rs(set().hyp) + ' of ' + st.N + ' kernels:'); return; }
      var rej = e.chi > X.crit(df()), L = k.length > 2 ? [{ t: '4 terms added up', role: 'ink' }] : e.obs.map(function(o, i){ var d = o - E[i]; return { t: k[i].name + ' ' + (d > 0 ? '+' : d < 0 ? '−' : '±') + fx(Math.abs(d)), role: i ? 'yel' : 'pur', join: '+' }; });
      cause.set(L.concat([{ t: 'χ² = ' + e.chi.toFixed(2), role: 'chi' }, { t: pText(e.p), role: 'chi' }, { t: (rej ? 'reject ' : 'fail to reject ') + rs(set().hyp), role: rej ? 'rej' : 'ok' }]));
      if(take) cause.take(take);
    }
    /* After 100 ears or more: what the pile shows, and the last setup beside it (this is how N is compared). */
    var lastRun = null;
    function takeaway(){
      var n = st.pile.length; if(n < 100) return null;
      var r = st.past + ' of ' + n, h = rs(set().hyp), out;
      if(!st.alt) out = h + ' is true here, and chance alone still put ' + r + ' ears past the line.';
      else out = h + ' is false here. With ' + st.N + ' kernels an ear, ' + r + ' ears caught it' + (lastRun && lastRun.set === st.set && lastRun.alt && lastRun.N !== st.N ? '. With ' + lastRun.N + ' it was ' + lastRun.r + '.' : ' and ' + (n - st.past) + ' did not.');
      cur_ = { set: st.set, alt: st.alt, N: st.N, r: r }; return nb(out);
    }
    var cur_ = null;

    /* ================================================================ peeling, counting, falling */
    var jobs = [], job = null, fly = [], raf = 0, last = 0, rnd = M.rng((Date.now() % 1e9) | 1), V = { open: 0, img: null, sx: 0 }, prev = null;
    function waiting(){ return jobs.reduce(function(a, b){ return a + b.k; }, 0) + (job ? job.k : 0) + fly.length; }
    function sample(){ var l = X.draw(rnd, st.N, truth()), o = X.tally(l, set().kinds.length), c = X.chi(o, set().hyp); return { list: l, obs: o, terms: X.terms(o, set().hyp), chi: c, p: X.p(c, df()), full: true }; }
    function frac(){ return st.N / 320; }
    function make(k){
      k = Math.min(k, MAXN - st.pile.length - waiting()); if(k <= 0) return;
      if(cause.el.classList.contains('is-take')) paintCause();
      if(K.reduced()){
        var e; mark = null; for(var i = 0; i < k; i++){ e = sample(); var t = X.tray(e.chi, df()); st.pile.push({ v: e.chi, t: t }); if(e.chi > X.crit(df())) st.past++; }
        st.ear = e; showEar(e); mark = e.chi; sc = null; rescale(true); settled(k); cv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 240 }); return;
      }
      if(k === 1 && job && job.one){ // pressed again while one is on its way: finish it at once
        finishOne();
      }
      jobs.push({ k: k, n: k, one: k === 1, t: 0, gap: 0 }); rescale(); paintBar(); run();
    }
    function showEar(e){ shown = e; V.img = e ? earCv(e.list) : null; V.open = e ? frac() : 0; V.sx = 0; paintSheet(); }
    function finishOne(){ var e = job.e; if(!job.dropped){ showEar(e); land(e.chi); } job = null; fly.forEach(function(f){ land(f.v); }); fly = []; mark = e.chi; repile(); }
    function emptied(){
      if(cur_) lastRun = cur_; cur_ = null;
      jobs = []; job = null; fly = []; if(st.pile.length && pileCv && !K.reduced()) gone = { c: pileCv, t: 0 };
      var was = V.img ? { img: V.img, open: V.open, t: 0 } : null;
      st.pile = []; st.past = 0; st.ear = null; shown = null; mark = null; old = null; sc = null; V.img = null; V.open = 0; V.sx = 0;
      prev = was && !K.reduced() ? { img: was.img, open: was.open, t: 0, close: true } : null;
      rescale(true); paintSheet(); labels(); paintCause(); paintBar(); aria(); run();
    }
    function run(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function halt(){ if(raf) cancelAnimationFrame(raf); raf = 0; }
    var ONE = { slide: 0.5, peel: 1.1, add: 0.45, fall: 0.75 };
    function partial(e, open){ // what can be counted so far: only the kernels that are peeled
      var n = Math.min(e.list.length, Math.floor(open * G.cols + 1e-6) * G.rows), o = X.tally(e.list.slice(0, n), set().kinds.length); return { obs: o, full: false };
    }
    function drop(e, from, dur){ fly.push({ v: e.chi, t: 0, d: dur, x: from[0], y: from[1] }); }
    function tick(now){
      raf = 0; if(!G) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, i, f, changed = false; last = now;
      if(gone){ gone.t += dt / 0.3; if(gone.t >= 1) gone = null; }
      if(old){ old.t += dt / 0.3; if(old.t >= 1) old = null; }
      if(prev){ prev.t += dt / (prev.close ? 0.45 : ONE.slide); if(prev.t >= 1) prev = null; }
      if(!job && jobs.length && !(prev && prev.close)){ job = jobs.shift(); job.t = 0; if(job.one){ job.e = sample(); st.ear = job.e; if(V.img || V.open) prev = { img: V.img, open: V.open, t: 0 }; V.img = null; V.open = 0; V.sx = 1; shown = { obs: set().kinds.map(function(){ return 0; }), full: false }; job.img = earCv(job.e.list); paintSheet(); paintCause(); } if(mark != null){ mark = null; repile(); labels(); } }
      if(job && job.one){
        job.t += dt; var a = job.t, t1 = ONE.slide, t2 = t1 + ONE.peel, t3 = t2 + ONE.add, t4 = t3 + ONE.fall;
        V.sx = 1 - ease(a / t1);
        if(a > t1){ V.img = job.img; V.open = frac() * ease((a - t1) / ONE.peel); var pr = a < t2 ? partial(job.e, V.open) : null; if(pr){ shown = pr; paintSheet(); } }
        if(a >= t2 && !job.full){ job.full = true; V.open = frac(); shown = job.e; paintSheet(); if(!G.pile && CE.s) CE.s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 420 }); paintCause(); }
        if(a >= t3 && !job.dropped){ job.dropped = true; if(mark != null){ mark = null; repile(); } drop(job.e, [G.sheetX + G.sheetW - 34, G.sheetY + sheet.offsetHeight - 14], ONE.fall); labels(); job.k = 0; }
        if(a >= t4){ var e1 = job.e; job = null; fly.filter(function(x){ return x.v === e1.chi; }).forEach(function(x){ land(x.v); }); fly = []; mark = e1.chi; repile(); changed = true; settled(1); }
      } else if(job){
        job.t += dt; job.gap -= dt; var many = job.n > 10, g = many ? 0.024 : 0.26;
        while(job.k > 0 && job.gap <= 0){ var e = sample(); job.k--; job.gap += g; job.e = e; drop(e, [G.x1 - (G.x1 - G.x0) * 0.4 * rnd(), G.cy + G.R * 0.6], many ? 0.5 : 0.6); if(!many || !(job.k % 8)){ st.ear = e; shown = e; V.img = earCv(e.list); V.open = frac(); V.sx = 0; paintSheet(); paintCause(); } }
        if(job.k <= 0 && !fly.length){ var n = job.n, le = job.e; job = null; if(!jobs.length){ mark = le.chi; repile(); changed = true; settled(n); } }
      }
      for(i = fly.length - 1; i >= 0; i--){ f = fly[i]; f.t += dt; if(f.t >= f.d && !(job && job.one)){ fly.splice(i, 1); land(f.v); changed = true; } }
      if(changed){ labels(); paintBar(); }
      paint();
      if(job || jobs.length || fly.length || gone || old || prev) raf = requestAnimationFrame(tick);
    }
    function settled(n){
      labels(); paintBar(); paint(); paintCause(S.q ? null : takeaway()); aria(); refLater();
      if(S.q) return;
      var e = st.ear, rej = e.chi > X.crit(df());
      say((n > 1 ? n + ' ears counted. The last one: ' : '') + e.obs.map(function(o, i){ return o + ' ' + set().kinds[i].name; }).join('; ') + '. Chi-square ' + e.chi.toFixed(2) + ', p ' + X.pText(e.p).replace('<', 'below') + '. ' + (rej ? 'Reject ' : 'Fail to reject ') + say1(rs(set().hyp)) + '.' + (st.pile.length > 1 ? ' ' + st.past + ' of ' + st.pile.length + ' ears are past the critical value.' : ''));
    }
    function paint(){
      if(!G) return; var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(!G.pile){
        var go = G.x1 + G.W * 0.2;
        if(prev && !prev.close) drawEar(prev.open, prev.img, -go * ease(prev.t), 1 - prev.t * 0.6);
        if(prev && prev.close) drawEar(prev.open * (1 - ease(prev.t)), prev.img, 0);
        else if(!V.sx && !prev && fly.length) earStill();
        else drawEar(V.open, V.img, V.sx ? G.W * 0.75 * V.sx : 0, V.sx ? 1 - V.sx * 0.8 : 1);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      if(gone){ c.globalAlpha = 1 - gone.t; c.drawImage(gone.c, 0, gone.t * gone.t * 50 * dpr); }
      if(old){ c.globalAlpha = 1 - old.t; c.drawImage(old.c, 0, 0); c.globalAlpha = old.t; }
      if(pileCv && !G.noT){ var py = Math.max(0, Math.floor(G.ty * dpr)); if(cv.height > py) c.drawImage(pileCv, 0, py, cv.width, cv.height - py, 0, py, cv.width, cv.height - py); } c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var seen = {};
      fly.forEach(function(f){ var t = X.tray(f.v, df()), k = tc[t] + (seen[t] = (seen[t] || 0) + 1) - 1, al = !st.pile.length && waiting() <= 1, q = spot(t, k, al ? f.v : null), u = clamp(f.t / f.d, 0, 1), x = f.x + (q[0] - f.x) * ease(Math.min(1, u * 1.35)), y = u < 0.3 ? f.y - Math.sin(u / 0.3 * Math.PI / 2) * 14 : f.y - 14 + (q[1] - f.y + 14) * Math.pow((u - 0.3) / 0.7, 2), v = mini(true, al ? LONE : 1), z = al ? 1 : 1 + (1 - u) * clamp(22 / sc.d - 1, 0, 2.4); c.drawImage(v, x - v.width * z / dpr / 2, y - v.height * z / dpr / 2, v.width * z / dpr, v.height * z / dpr); });
    }
    function aria(){
      var n = st.pile.length, e = st.ear, t = G && G.pile ? 'A trough with a pile of ' + n + ' ears by chi-square. ' + tc.map(function(k, i){ return 'Tray ' + (i + 1) + ': ' + k; }).join(', ') + '. Your line stands after tray ' + (S.q ? S.q.p.wall : 0) + '.'
        : (e ? 'An ear of corn with ' + st.N + ' kernels counted: ' + e.obs.map(function(o, i){ return o + ' ' + set().kinds[i].name; }).join('; ') + '. ' : 'An ear of corn in its husk. ') + 'Below it, a trough sorts ears by chi-square, with the curve that chance gives. ' + (S.q ? '' : n ? n + (n === 1 ? ' ear' : ' ears') + ' in it, ' + st.past + ' past the critical value ' + X.crit(df()).toFixed(3) + '.' : 'It is empty.');
      back.setAttribute('aria-label', t);
    }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }
    // put a setup on the stage as it stands, nothing moving
    function still(){
      halt(); jobs = []; job = null; fly = []; gone = old = prev = null; mark = st.ear ? st.ear.chi : null; shown = st.ear; sc = null;
      layout(true); V.img = shown && !G.pile ? earCv(shown.list) : null; V.open = shown ? frac() : 0; V.sx = 0; rescale(true); paintSheet(true); labels(); paintCause(); paintBar(); aria(); paint();
    }
    function setTab(v){ st = TB[v]; lastRun = cur_ = null; tabs.value(v); paintCtl(); still(); if(!K.reduced()) [back, cv, front, sheet].forEach(function(e){ e.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); }); say('Now testing ' + say1(rs(set().hyp)) + '.'); refLater(); }

    /* ---- the cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'gen-chi-ear', text: 'Tap to peel an ear', side: 'below', at: function(){ return [G.x0 + (G.x1 - G.x0) * 0.34, G.cy - 4]; } });
    var tour = K.tour({ key: 'gen-chi', label: 'Show me how', steps: [
      { id: 'make', text: 'Peel an ear. Every kernel is one offspring. The sheet compares the counts with the expected ones.', target: function(){ return bar; } },
      { id: 'pile', text: 'Each ear drops in at its χ². The blue side is p: if the hypothesis is true, how often chance misses by this much or more.', target: function(){ var r = scene.getBoundingClientRect(), k = r.width / G.W; return { left: r.left + G.tx0 * k, top: r.top + G.ty * k, right: r.left + G.tx1 * k, bottom: r.bottom, width: (G.tx1 - G.tx0) * k, height: (G.H - G.ty) * k }; } },
      { id: 'truth', text: 'Make the hypothesis false, add 100 ears and see how many pass the red line. Then count more kernels.', target: function(){ return ctl; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'cs-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function critTable(){ return T.dataTable(['Kinds', 'Degrees of freedom', 'Critical value (0.05)'], [['2 (3 : 1, 1 : 1)', '1'], ['3 (1 : 2 : 1)', '2'], ['4 (9 : 3 : 3 : 1)', '3'], ['5', '4']].map(function(r, i){ return r.concat(X.crit(i + 1).toFixed(3)); }), 'Critical values'); }
    function refHtml(){
      var h = rs(set().hyp), e = st.ear, E = X.expected(st.N, set().hyp), k = set().kinds, o = '';
      if(S.q){ ref.innerHTML = '<p>χ² = Σ (O − E)² / E, with one term for each kind. Use counts, never percents.</p>' + (S.q.p.type === 'df' && !S.q.done ? '' : critTable()); return; }
      o += '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>';
      if(e) o += '<h3 class="ls-title-l">This ear, worked out</h3>' + T.dataTable(['Kind', 'O', 'E', 'O − E', '(O − E)² / E'], k.map(function(x, i){ return [x.name, String(e.obs[i]), fx(E[i]), (e.obs[i] - E[i] < 0 ? '−' : '') + fx(Math.abs(e.obs[i] - E[i])), e.terms[i].toFixed(3)]; }), 'Hypothesis ' + h) + '<p>χ² = ' + e.chi.toFixed(2) + '. There are ' + k.length + ' kinds, so ' + df() + (df() === 1 ? ' degree' : ' degrees') + ' of freedom, and the critical value is ' + X.crit(df()).toFixed(3) + '. ' + (e.chi > X.crit(df()) ? 'χ² is larger, so reject ' + h + '.' : 'χ² is smaller, so fail to reject ' + h + '.') + '</p>';
      o += '<h3 class="ls-title-l">What p means</h3><p>Suppose ' + h + ' is true and you count ear after ear. p is the share of them that miss the expected counts by this much or more. It is not the chance that ' + h + ' is true.</p><p>The curve assumes ' + h + ' is true. When the plants give another ratio, the pile moves away from the curve.</p>';
      o += '<h3 class="ls-title-l">Words to use</h3><p>Past the critical value: reject ' + h + '. Before it: fail to reject ' + h + '. The counts are then consistent with it, but other ratios close to it would fit too. A test does not prove a ratio.</p>' + critTable() + '<p>A common rule: use this test only when every expected count is at least 5. Here the smallest is ' + fx(Math.min.apply(null, E)) + '. If one is under 5, count more offspring.</p>';
      o += '<h3 class="ls-title-l">Behind the picture</h3><p>The kernels are drawn at random, one by one, from the ratio the plants really give. You count the side of the ear that you see.</p><p>Counts are whole numbers and the curve is smooth, so the share of the pile and p differ a little, mostly with few kernels. With two kinds the share past the line is between 4 and 6 in 100, not exactly 5.</p><p>Purple and smooth are dominant. ' + (st.set === 'four' ? '19 : 5 : 5 : 3 still gives 3 : 1 for color alone and for shape alone. What is off is the combination, as when two genes sit near each other on one chromosome.' : '2 : 1 would leave you with fewer purple kernels than 3 : 1, but the two are close enough that a small sample often misses the difference.') + '</p>';
      ref.innerHTML = o;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cs-q'), det = el('div', 'ls-drill-det'), pick = null, EXT = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    // the default is the whole test: one ear, five questions. A single type is one new ear each time.
    function newProblem(seed, at){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var run = Z.type ? [X.generate(M.rng(seed), Z.type)] : X.steps(seed);
      Z.run = { seed: seed, list: run, i: 0 }; openStep(at || 0);
    }
    function openStep(i){ Z.run.i = i; Z.cur = S.q = { p: Z.run.list[i], seed: Z.run.seed, done: false, tries: 0, first: null }; openQ(); }
    function loadPic(){
      var p = S.q.p;
      st = { set: p.set, N: p.N, alt: false, ear: null, pile: [], past: 0 };
      if(p.type === 'pile') st.pile = p.vals.map(function(v){ return { v: v, t: X.tray(v, p.df) }; });
      else st.ear = { list: p.list, obs: p.obs, terms: p.terms, chi: p.chi, p: p.p, full: true };
      still(); mark = p.type === 'pile' ? p.chi : p.type === 'meaning' ? p.chi : null;
      if(p.type === 'meaning') st.pile = [{ v: p.chi, t: X.tray(p.chi, p.df) }];
      rescale(true); labels(); paint(); aria();
    }
    function openQ(){
      var q = S.q, p = q.p, whole = !Z.type, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      loadPic(); s.done(false, 'quiz');
      s.task({ kicker: whole ? 'Step ' + (Z.run.i + 1) + ' of 5: ' + TY.label.charAt(0).toLowerCase() + TY.label.slice(1) : TY.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; s.root.classList.remove('cs-done');
      var form = el('form', 'cs-form'), msg = el('div', 'cs-msg'), sol = el('ol', 'cs-sol'), act = el('div', 'cs-act'), inputs = [], opts = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'cs-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){ var b = el('button', 'cs-ch', '<span>' + nb(o.t) + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id); b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b); });
        form.appendChild(ol);
      } else {
        var row = el('div', 'cs-in is-' + p.key.length), k = X.SETS[p.set].kinds;
        p.key.forEach(function(x, i){ var w = el('label', 'cs-cell'), inp = el('input'); if(p.key.length > 1) w.appendChild(icon(k[i])); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', p.cells[i] + (p.type === 'terms' ? ', observed ' + p.obs[i] + ', expected ' + X.num(p.exp[i], 3) : '')); w.appendChild(inp); if(p.key.length > 1) w.appendChild(el('span', 'cs-nm', p.cells[i] + (p.type === 'terms' ? '<b>O ' + p.obs[i] + ', E ' + X.num(p.exp[i], 3) + '</b>' : ''))); row.appendChild(w); inputs.push(inp); });
        form.appendChild(row);
        var chk = el('button', 'tk2-btn tk2-btn-pri cs-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints.map(nb), answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function note(why){ return '<div class="tk2-note">' + (why.length > 1 ? '<ul>' + why.map(function(w){ return '<li>' + w + '</li>'; }).join('') + '</ul>' : why[0]) + '</div>'; }
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = nb(note(v.why));
        if(b){ b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + ' Not right.'); }
        inputs.forEach(function(x, i){ x.classList.toggle('is-no', !v.cells[i]); x.classList.toggle('is-ok', v.cells[i]); x.setAttribute('aria-invalid', String(!v.cells[i])); x.addEventListener('input', function(){ x.classList.remove('is-no', 'is-ok'); x.removeAttribute('aria-invalid'); }, { once: true }); });
      }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(!q.done && inputs.length) answer(inputs.map(function(x){ return numOf(x.value); })); });
      function ansText(x, i){ return p.type === 'terms' ? x.toFixed(3) : X.num(x, 3); }
      function reveal(){ if(q.done) return; q.first = false; finish(true); }
      function finish(sh){
        q.done = true; s.root.classList.add('cs-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        inputs.forEach(function(x, i){ if(sh) x.value = ansText(p.key[i], i); x.readOnly = true; x.classList.remove('is-no'); x.removeAttribute('aria-invalid'); x.classList.add('is-ok'); });
        opts.forEach(function(b){ var ok = p.options.filter(function(o){ return o.id === b.getAttribute('data-id'); })[0].ok; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' + (p.options ? (sh ? ' is marked.' : '.') : ': ' + p.key.map(ansText).join(p.key.length > 2 ? '; ' : ' and ') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + nb(x) + '</li>'; }).join('');
        act.innerHTML = ''; var more = !Z.type && Z.run.i < Z.run.list.length - 1;
        act.appendChild(btn(more ? 'Next step' : 'Next problem', 'tk2-btn-pri', function(){ if(more) openStep(Z.run.i + 1); else newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'cs-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('chi-square-lab', [{ id: 'chi-square-lab:' + p.type + '-' + p.set + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice, level: p.options || p.type === 'pile' ? 'analyze' : 'apply', diff: p.type === 'meaning' || p.type === 'pile' ? 3 : 2, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'chi-square-lab', type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        paintSheet(); labels(); refHtml();
        // the decision: the ear drops in beside the red line
        if(p.type === 'decision'){ if(K.reduced()){ land(p.chi); mark = p.chi; repile(); labels(); paint(); } else { drop({ chi: p.chi }, [G.sheetX + G.sheetW - 34, G.sheetY + sheet.offsetHeight - 14], 0.75); run(); setTimeout(function(){ if(S.q === q){ mark = p.chi; repile(); labels(); paint(); } }, 900); } }
        else if(p.type !== 'df' && !K.reduced() && !G.pile) (p.type === 'expected' ? CE.e : p.type === 'terms' ? CE.t.concat(CE.s) : []).forEach(function(c){ c.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1 }, { transform: 'none' }], { duration: 360 }); });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause.el].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      // what was still falling lands first, so Explore comes back as it was left
      if(S.mode === 'explore' && quiz){ if(job || jobs.length || fly.length){ jobs = []; if(job && job.one && !job.dropped){ land(job.e.chi); } fly.forEach(function(f){ land(f.v); }); fly = []; job = null; } EXT = st; }
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; s.root.classList.remove('cs-done'); st = EXT || TB.two; paintCtl(); still(); cue.show(); }
      refHtml(); if(user) T.event('genetics-tool-mode', { tool: 'chi-square-lab', mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' });
    s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cs-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'The whole test, step by step' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    paintCtl(); refHtml(); still();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } EXT = st; s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ relay(); }); }).observe(scene); }
    // a new size: the same state, drawn again
    function relay(force){ var g = G; layout(force); if(G !== g){ if(shown && shown.list && !G.pile) V.img = earCv(shown.list); if(job && job.one) job.img = earCv(job.e.list); if(job && job.one && V.img) V.img = job.img; prev = null; paint(); } }
    window.addEventListener('resize', function(){ setTimeout(relay, 60); });
    new MutationObserver(function(){ relay(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; relay(true); });
    document.addEventListener('visibilitychange', function(){ last = 0; });
    // read by the checks, never by the page
    window.__cs = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, busy: function(){ return !!(job || jobs.length || fly.length); }, mark: function(){ return mark; }, shown: function(){ return shown; }, trays: function(){ return tc; }, sc: function(){ return sc; }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
