/* Chromosome Lab (genetics/tools/chromosome-lab.html): docs/tools-v2-genetics-chromosome-lab-brief.md. OWNED BY THIS
   TOOL ONLY.
   Tab 1, Meiosis: one cell, two cells, four gametes on one picture. Tap a pair (meiosis I) or the two copies of one
   chromosome (meiosis II) to make them stay together; every chromatid is followed to its gamete.
   Tab 2, Rearrangements (Chapter 7): a carrier's chromosomes pair up in a loop or a cross. Tap a place for a crossover,
   or pick which chromosomes go together, and four gametes come out.
   Everything is drawn on one canvas from V (the view); the buttons on the picture are HTML. What a gamete holds is
   always counted from the model (GenMath.chromosomeLab). Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.chromosomeLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function out(t){ t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function mixP(a, b, t){ return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function coin(){ return Math.random() < 0.5 ? 0 : 1; }

  /* ================================================================ colors: purple = mother's or normal, orange = father's
     or inverted (striped too, so color is never the only sign), as in the notes' figures */
  var C = {
    light: { c: [{ f: '#7C45AC', d: '#42206A', i: '#4E2479' }, { f: '#DE6A14', d: '#7A3200', i: '#8F3C00', s: '#FFC894' }, { f: '#6E7F88', d: '#36444C', i: '#2B3A43' }],
      bg0: '#E9E3F0', bg1: '#CFC6DC', nb: '#DDD4E8', nbS: '#BDB0CF', cy0: '#FDFEFC', cy1: '#E2EFEC', cy2: '#B4D3CF', mem: '#5C918E', memI: '#FFFFFF', fib: '#7C9FA0', disc: '#FFFFFF', ink: '#1F2A33', lab: '#0B1B33', halo: 'rgba(255,255,255,.92)', bad: '#B3261E', badT: '#FFFFFF', pill: '#FFFFFF', good: '#1B6E3C' },
    dark: { c: [{ f: '#A873D8', d: '#E9D9F8', i: '#4E2479' }, { f: '#EE7F2E', d: '#FFE1C6', i: '#8F3C00', s: '#FFD2A6' }, { f: '#8A9BA4', d: '#DDE6EA', i: '#2B3A43' }],
      bg0: '#241E2E', bg1: '#191420', nb: '#2E2639', nbS: '#43384F', cy0: '#38545A', cy1: '#2A4248', cy2: '#1D3035', mem: '#86BDB9', memI: '#4C6E72', fib: '#8FB5B5', disc: '#FFFFFF', ink: '#1F2A33', lab: '#F3F7FA', halo: 'rgba(20,16,26,.88)', bad: '#F2B8B2', badT: '#4A0D08', pill: '#F7FAFB', good: '#1B6E3C' }
  };
  var P; // the palette now

  /* ================================================================ drawing */
  function path(c, p, i0, i1){ c.beginPath(); for(var i = i0; i <= i1; i++) c[i === i0 ? 'moveTo' : 'lineTo'](p[i][0], p[i][1]); }
  // a chromatid: a shaded tube along pts. segs: [{ a, b, c }] index ranges and their color; c 1 is striped
  function tube(c, pts, segs, w){
    var n = pts.length - 1; c.lineJoin = 'round';
    segs.forEach(function(s){ c.lineCap = 'round'; c.strokeStyle = P.c[s.c].d; c.lineWidth = w + 2.6; path(c, pts, s.a, s.b); c.stroke(); });
    segs.forEach(function(s){
      var q = P.c[s.c]; c.lineCap = 'butt'; c.strokeStyle = q.f; c.lineWidth = w; path(c, pts, s.a, s.b); c.stroke();
      [0, n].forEach(function(e){ if(e === s.a || e === s.b){ c.beginPath(); c.arc(pts[e][0], pts[e][1], w / 2, 0, 7); c.fillStyle = q.f; c.fill(); } });
      if(q.s){ c.strokeStyle = q.s; c.lineWidth = w * 0.94; c.setLineDash([w * 0.34, w * 0.62]); path(c, pts, s.a, s.b); c.stroke(); c.setLineDash([]); }
    });
    c.save(); c.translate(-w * 0.15, -w * 0.2); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = w * 0.2; path(c, pts, 1, n - 1); c.stroke(); c.restore();
  }
  function disc(c, x, y, r, t, k, font){
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = P.disc; c.fill(); c.lineWidth = Math.max(1.4, r * 0.18); c.strokeStyle = P.c[k].i; c.stroke();
    if(t){ c.fillStyle = P.c[k].i; c.font = (/\d/.test(t) ? '' : 'italic ') + '900 ' + (r * 1.42).toFixed(1) + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x - (/\d/.test(t) ? 0 : r * 0.06), y + r * 0.08); c.textBaseline = 'alphabetic'; }
  }
  // a cell is drawn once per size and look, then copied (its shadow and shading are the slow part of a frame)
  var SPR = {}, SCL = 1;
  function cell(c, x, y, rx, ry, o){
    o = o || {}; var sc = o.sc || 1, k = [rx, ry].map(Math.round).join('x') + (o.bad ? 'b' : '') + (o.box ? 'q' : '') + (o.few ? 'f' : '') + Math.round(x) % 7, v = SPR[k], pad = 24, w = (rx + pad) * 2, h = (ry + pad) * 2;
    if(!v){ v = SPR[k] = document.createElement('canvas'); v.width = Math.ceil(w * SCL); v.height = Math.ceil(h * SCL); var p = v.getContext('2d'); p.scale(SCL, SCL); cellRaw(p, rx + pad, ry + pad, rx, ry, o, Math.round(x) % 7); }
    c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.drawImage(v, x - w * sc / 2, y - h * sc / 2, w * sc, h * sc); c.restore();
  }
  function cellRaw(c, x, y, rx, ry, o, seed){
    c.save();
    c.shadowColor = 'rgba(30,20,50,.28)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    var g = c.createRadialGradient(x - rx * 0.25, y - ry * 0.35, ry * 0.1, x, y, Math.max(rx, ry) * 1.05);
    g.addColorStop(0, P.cy0); g.addColorStop(0.62, P.cy1); g.addColorStop(1, P.cy2);
    c.beginPath(); if(o.box){ for(var b = 0; b <= 72; b++){ var f = b / 36 * PI, cf = Math.cos(f), sf = Math.sin(f); c.lineTo(x + rx * Math.sign(cf) * Math.pow(Math.abs(cf), 0.5), y + ry * Math.sign(sf) * Math.pow(Math.abs(sf), 0.5)); } c.closePath(); } else c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = 4.6; c.strokeStyle = o.bad ? P.bad : P.mem; c.stroke(); c.lineWidth = 1.3; c.strokeStyle = P.memI; c.globalAlpha *= 0.8; c.stroke();
    // small things in the cytoplasm, so the cell has a depth
    c.globalAlpha *= 0.3; c.fillStyle = P.mem; var r = M.rng(seed * 31 + 5);
    for(var i = 0; i < (o.few ? 5 : 12); i++){ var a = r() * 2 * PI, d = 0.72 + r() * 0.16; c.beginPath(); c.ellipse(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 1.4 + r() * 3.4, 1.2 + r() * 1.4, r() * 3, 0, 7); c.fill(); }
    c.restore();
  }
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function pill(c, x, y, t, o){
    o = o || {}; var s = o.s || 13, font = o.font; c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.font = '900 ' + s + 'px ' + font; var w = c.measureText(t).width + 16;
    if(o.max && w > o.max){ s = s * o.max / w; c.font = '900 ' + s.toFixed(1) + 'px ' + font; w = c.measureText(t).width + 12; }
    rr(c, x - w / 2, y - 11, w, 22, 11); c.fillStyle = o.bad ? P.bad : P.pill; c.fill(); if(!o.bad){ c.lineWidth = 1.4; c.strokeStyle = o.good ? P.good : P.mem; c.stroke(); }
    c.fillStyle = o.bad ? P.badT : o.good ? P.good : P.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 0.8); c.restore(); return w;
  }
  function label(c, x, y, t, o){
    o = o || {}; c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + o.font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 4.5; c.strokeStyle = P.halo; c.strokeText(t, x, y); c.fillStyle = o.c || P.lab; c.fillText(t, x, y); c.restore();
  }

  /* ================================================================ mount */
  T.mount('chromosome-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EM = { P: 2, tags: ['A', 'a', 'B', 'b'], mi: [0, 0], mii: [0, 0, 0, 0], face: [0, 0], side: [0, 0], sideII: [0, 0, 0, 0], ran: false };
    var ER = { kind: 'para', conf: X.PARA, paired: false, g: null, seg: null };
    var S = { mode: 'explore', tab: 'mei', q: null }, V = null, G = null, dpr = 1, font = 'sans-serif', bgCv = null, statCv = null, statK = '';

    /* ---- the stage */
    var stage = el('div', 'cl-stage');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: 'mei', items: [{ value: 'mei', label: 'Meiosis' }, { value: 're', label: 'Rearrangements (Chapter 7)', short: 'Rearrangements, Ch 7' }], onChange: function(v){ setTab(v); } });
    tabs.el.classList.add('cl-tabs');
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'cl-scene', '<svg class="cl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="cl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'cl-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why these gametes' });
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, below, cause.el, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }

    /* ---- buttons on the picture */
    var bar = el('div', 'cl-bar'), bar2 = el('div', 'cl-bar cl-bar2'), taps = el('div', 'cl-taps');
    [bar, bar2, taps].forEach(function(x){ layer.el.appendChild(x); });
    function mk(t, cls, fn, aria){ var b = el('button', 'cl-b ' + (cls || ''), t); b.type = 'button'; if(aria){ b.setAttribute('aria-label', aria); b.title = aria; } b.addEventListener('click', fn); return b; }
    var runB = mk(K.icon('play') + '<span>Run meiosis</span>', 'is-pri', function(){ runAgain(); tour.did('run'); });
    var freeB = mk(K.icon('again'), 'is-ic', function(){ EM.mi = [0, 0]; EM.mii = [0, 0, 0, 0]; EM.ran = true; V = keep(EM); play(0); changed(); see(); say('No mistakes. ' + gamSay()); try{ runB.focus({ preventScroll: true }); }catch(e){} }, 'Undo every mistake');
    var kinds = [['para', 'Paracentric<span class="cl-w"> inversion</span>', 'Paracentric inversion'], ['peri', 'Pericentric<span class="cl-w"> inversion</span>', 'Pericentric inversion'], ['trans', 'Translocation', 'Translocation']].map(function(k){
      var b = mk(k[1], 'is-seg', function(){ setKind(k[0]); }, k[2]); b.k = k[0]; b.removeAttribute('title'); return b;
    });
    var pairB = mk('<span>Pair them up</span>', 'is-pri', function(){ pairUp(true); tour.did('pair'); });
    var apartB = mk(K.icon('again'), 'is-ic', function(){ pairUp(false); try{ pairB.focus(); }catch(e){} }, 'Take them apart again');
    var segs = ['alternate', 'adj1', 'adj2'].map(function(k){ var b = mk(X.SEG[k].name, 'is-seg', function(){ setSeg(k); tour.did('act'); }); b.k = k; return b; });

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), ph = vw < 600, re = S.q ? /strand|fate|trans/.test(S.q.p.type) : S.tab === 're';
      var h = S.q ? (ph ? (re ? 452 : 470) : 600) : vh - Math.min(top, vh * 0.36) - (ph ? 84 : 64);
      scene.style.height = clamp(Math.round(h), ph ? (S.q ? (re ? 452 : 470) : 540) : 580, ph ? 640 : 820) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected || !V) return;
      fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      G = { W: W, H: H, wide: W >= 860, nar: W < 560 };
      var row1 = S.q ? 0 : 54, two = S.tab === 're' && !S.q && window.innerWidth < 1200;
      // the tree: three rows of cells that share the height
      var kid = V.child != null ? 20 : 0, R = (H - row1 - 30 - 2 * 26 - 12 - kid) / 5.5; R = Math.min(R, 100);
      var t = G.t = { R: R, w: R * 0.112, rt: Math.min(R * 2, W * 0.36), rm: Math.min(R * 1.75, W * 0.235), rg: Math.min(R * 1.3, W * (W >= 860 ? 0.098 : 0.114)) };
      var sp = Math.max(0, (H - row1 - 12 - 30 - kid - 5.5 * R) / 2); sp = Math.min(sp, 46); var y0 = row1 + 8 + Math.max(0, (H - row1 - 50 - kid - 5.5 * R - 2 * sp) / 2);
      t.yt = y0 + R; t.ym = t.yt + 2 * R + sp; t.yg = t.ym + R + sp + R * 0.75; t.gs = 0.78;
      var sx = G.wide ? 0.21 : 0.25; t.xt = W / 2; t.xm = [W * sx, W * (1 - sx)]; var d = G.wide ? Math.min(W * 0.105, t.rg + 16) : W * 0.125; t.xg = [t.xm[0] - d, t.xm[0] + d, t.xm[1] - d, t.xm[1] + d];
      t.len = [R * 0.78, R * 0.46]; t.row = [-R * 0.36, R * 0.53]; // a clear gap: two pairs, never one long chromosome
       if(V.kind === 'tree' && V.P === 1) t.row = [0, 0];
      t.dx = t.w * 2.75; t.r = clamp(R * 0.115, 8, 11);
      // the pairing zone above, the gametes below
      var b1 = S.q ? 0 : two ? 104 : 58, grid = W < 800, gh = grid ? 2 * 96 : 132, zr = G.z = { y0: b1 + 4, y1: H - gh - 6 };
      zr.cx = W / 2; zr.cy = (zr.y0 + zr.y1) / 2; zr.h = zr.y1 - zr.y0; zr.hw = Math.min(W / 2 - 8, 430); zr.ws = clamp(zr.h / 34, 7.5, 9.5); zr.rd = clamp(zr.h / 27, 9, 11.5);
      G.sl = [0, 1, 2, 3].map(function(i){ return grid ? { x: W * (i % 2 ? 0.75 : 0.25), y: H - gh + 36 + (i >> 1) * 96, rx: W / 4 - 8, ry: 33 } : { x: W * (i + 0.5) / 4, y: H - gh + 48, rx: Math.min(W / 8 - 10, 158), ry: 45 }; });
      bgCv = null; statCv = null; SPR = {}; SCL = dpr; build(); place(); paint();
    }
    function background(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, r = M.rng(11); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.bg0); g.addColorStop(1, P.bg1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      // the tissue around: other cells, out of focus
      var sz = G.nar ? 74 : 116; c.globalAlpha = 0.75;
      for(var y = -0.2, i = 0; y * sz < H + sz; y += 0.86, i++) for(var x = -0.5 + (i % 2) * 0.5; x * sz < W + sz; x += 1){
        var px = (x + (r() - 0.5) * 0.18) * sz, py = (y + (r() - 0.5) * 0.18) * sz, q = sz * (0.45 + r() * 0.05), gr = c.createRadialGradient(px - q * 0.3, py - q * 0.3, q * 0.1, px, py, q);
        gr.addColorStop(0, P.nb); gr.addColorStop(1, P.bg1); c.beginPath(); c.ellipse(px, py, q, q * 0.88, r() * 3, 0, 7); c.fillStyle = gr; c.fill(); c.lineWidth = 2.5; c.strokeStyle = P.nbS; c.globalAlpha = 0.35; c.stroke(); c.globalAlpha = 0.45;
        c.beginPath(); c.ellipse(px + q * 0.1, py + q * 0.08, q * 0.34, q * 0.3, 0, 0, 7); c.fillStyle = P.nbS; c.fill(); c.globalAlpha = 0.75;
      }
      return v;
    }

    /* ================================================================ tree: where each chromatid is at time t (seconds) */
    var TT = { a: 0.45, b: 1.35, c: 2.15, d: 2.5, e: 3.3, f: 4.15 }, TL = TT.c + 0.3; // TL: where a question that hides the gametes stops // fibers, pull, travel; fibers, pull, travel
    function layHomes(){
      var t = G.t, r = X.run(V), H0 = [], H2 = [], g = [], p;
      for(p = 0; p < V.P; p++){ var l = 2 * p + (V.face[p] ? 1 : 0), rt = 4 * p + 1 - l; H0[l] = { x: t.xt - t.dx, y: t.yt + t.row[p] }; H0[rt] = { x: t.xt + t.dx, y: t.yt + t.row[p] }; }
      r.mid.forEach(function(list, c){ for(p = 0; p < V.P; p++){ var q = list.filter(function(h){ return h >> 1 === p; }).sort(function(a, b){ return H0[a].x - H0[b].x; }); q.forEach(function(h, i){ H2[h] = { c: c, x: t.xm[c] + (i - (q.length - 1) / 2) * t.dx * 2, y: t.ym + t.row[p] }; }); } });
      // chromatids: homolog h, sister k (-1 left, 1 right)
      var ch = []; for(var h = 0; h < 2 * V.P; h++) [-1, 1].forEach(function(k){ var dir = V.mii[h] ? (V.sideII[h] ? 1 : -1) : k; ch.push({ h: h, k: k, dir: dir, g: 2 * H2[h].c + (dir > 0 ? 1 : 0) }); });
      for(var i = 0; i < 4; i++) for(p = 0; p < V.P; p++){ var m = ch.filter(function(q){ return q.g === i && q.h >> 1 === p; }), gap = Math.min(t.w * 2.9, (t.rg * 1.75) / Math.max(1, m.length)); m.forEach(function(q, j){ q.gx = t.xg[i] + (j - (m.length - 1) / 2) * gap; q.gy = t.yg + t.row[p] * t.gs; }); }
      V.H0 = H0; V.H2 = H2; V.ch = ch; V.r = r;
    }
    // one chromatid as points: centromere at (x, y), arms up and down; bow: how far the ends lean to side k; bend: arms trailing
    function armPts(x, y, len, off, bow, bend){ var p = [], n = 14; for(var i = 0; i <= n; i++){ var v = i / n - 0.46, a = Math.abs(v) * 2; p.push([x + off + bow * Math.pow(a, 1.6) + bend * Math.pow(a, 1.4), y + v * len]); } return p; }
    function drawX(h, x, y, sc, bend, only){ // a duplicated chromosome, or one chromatid (only = its side)
      var t = G.t, w = t.w * (sc < 1 ? 0.95 : 1), L = t.len[h >> 1] * sc, k = h % 2, one = only != null;
      (one ? [only] : [-1, 1]).forEach(function(d){ tube(cx, armPts(x, y, L, one ? 0 : d * w * 0.6, one ? d * w * 0.35 : d * w * 0.85, bend || 0), [{ a: 0, b: 14, c: V.neutral ? 2 : k }], w); });
      disc(cx, x, y, t.r * (sc < 1 ? 0.92 : 1), String(V.tags[h]), V.neutral ? 2 : k, font);
    }
    function clampMark(x, y, hw, a){
      var t = G.t, h = t.r * 1.28; cx.save(); cx.globalAlpha *= a; rr(cx, x - hw, y - h, hw * 2, h * 2, h); cx.lineWidth = 6.4; cx.strokeStyle = P.halo; cx.stroke(); cx.lineWidth = 3.6; cx.strokeStyle = P.bad; cx.stroke(); cx.restore();
    }
    function fibers(x, y, tx, ty, a){ cx.save(); cx.globalAlpha *= a; cx.strokeStyle = P.fib; cx.lineWidth = 1.7; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo((x + tx) / 2, (y + ty) / 2 - 4, tx, ty); cx.stroke(); cx.restore(); }
    function pole(x, y, a){ cx.save(); cx.globalAlpha *= a; cx.translate(x, y); cx.strokeStyle = P.fib; cx.lineWidth = 1.4; for(var i = 0; i < 10; i++){ cx.rotate(PI / 5); cx.beginPath(); cx.moveTo(3, 0); cx.lineTo(9, 0); cx.stroke(); } cx.beginPath(); cx.arc(0, 0, 3.4, 0, 7); cx.fillStyle = P.mem; cx.fill(); cx.restore(); }
    function arrow(x0, y0, x1, y1, a){
      cx.save(); cx.globalAlpha *= a; cx.strokeStyle = P.mem; cx.fillStyle = P.mem; cx.lineWidth = 3; cx.lineCap = 'round'; var mx = x1, my = y0 + (y1 - y0) * 0.35; cx.beginPath(); cx.moveTo(x0, y0); cx.quadraticCurveTo(mx, my, x1, y1 - 5); cx.stroke();
      var an = Math.atan2(y1 - 5 - my, x1 - mx || 0.01); cx.translate(x1, y1); cx.rotate(an); cx.beginPath(); cx.moveTo(2, 0); cx.lineTo(-9, -6); cx.lineTo(-9, 6); cx.closePath(); cx.fill(); cx.restore();
    }
    function ghost(x, y, rx, ry, q){ cx.save(); cx.setLineDash([6, 6]); cx.lineWidth = 2.4; cx.strokeStyle = P.mem; cx.globalAlpha = 0.75; cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, 7); cx.fillStyle = P.cy1; cx.globalAlpha = 0.4; cx.fill(); cx.globalAlpha = 0.75; cx.stroke(); cx.restore(); if(q) label(cx, x, y, '?', { s: 26, w: 900, font: font }); }
    function drawTree(){
      var t = G.t, u = V.t, i, h, p, lo = V.limit || TT.f, mid = u >= TT.c, gam = u >= TT.f, tiny = t.rg < 60;
      var aM = clamp((u - TT.b) / 0.5, 0, 1), aG = clamp((u - TT.e) / 0.5, 0, 1);
      // connections and empty cells
      [0, 1].forEach(function(c){ arrow(t.xt + (c ? 1 : -1) * t.rt * 0.82, t.yt + t.R * 0.6, t.xm[c] + (c ? 1 : -1) * t.rm * (G.wide ? 0 : 0.2), t.ym - t.R * (G.wide ? 1 : 0.98) - 3, 0.85); });
      for(i = 0; i < 4; i++) arrow(t.xm[i >> 1] + (i % 2 ? 1 : -1) * t.rm * 0.3, t.ym + t.R + 1, t.xg[i], t.yg - t.R * 0.75 - 4, 0.85);
      cell(cx, t.xt, t.yt, t.rt, t.R);
      [0, 1].forEach(function(c){ if(aM < 1) ghost(t.xm[c], t.ym, t.rm, t.R, V.ask && !V.limit); if(aM > 0) cell(cx, t.xm[c], t.ym, t.rm, t.R, { a: aM, sc: 0.8 + 0.2 * out(aM), bad: mid && V.r.mid[c].length !== V.P }); });
      for(i = 0; i < 4; i++){ var bad = gam && X.perPair(V.r.gam[i], V.P).some(function(n){ return n !== 1; }); if(aG < 1) ghost(t.xg[i], t.yg, t.rg, t.R * 0.75, V.ask); if(aG > 0) cell(cx, t.xg[i], t.yg, t.rg, t.R * 0.75, { a: aG, sc: 0.8 + 0.2 * out(aG), bad: bad, few: 1 }); }
      var two = ['Meiosis I: homologs separate', 'Meiosis II: sister' + (G.nar ? 's' : ' chromatids') + ' separate'];
      label(cx, t.xt, (t.yt + t.R + t.ym - t.R) / 2 + (G.wide ? 10 : 8), two[0], { s: G.wide ? 15 : 13, font: font });
      label(cx, t.xt, (t.ym + t.R + t.yg - t.R * 0.75) / 2 + 1, two[1], { s: G.wide ? 15 : 13, font: font });
      // meiosis I
      var f1 = clamp(u / TT.a, 0, 1), p1 = ease((u - TT.a) / (TT.b - TT.a)), m1 = ease((u - TT.b) / (TT.c - TT.b)), pullI = t.rt * 0.46, going = u > 0 && u < TT.c;
      var fl = V.flip == null ? 1 : V.flip;
      if(u < TT.c + 0.4 && u > 0){ [-1, 1].forEach(function(d){ pole(t.xt + d * t.rt * 0.86, t.yt, f1 * (1 - m1)); }); }
      for(h = 0; h < 2 * V.P; h++){
        p = h >> 1; var o = V.H0[h], sg = o.x < t.xt ? -1 : 1, d = V.mi[p] ? (V.side[p] ? 1 : -1) : sg, ox = o.x;
        if(fl < 1 && V.was && V.was[p] !== V.face[p]) ox = t.xt + sg * t.dx * -Math.cos(PI * ease(fl)); // the pair turns round
        if(u > 0 && u < TT.c) fibers(t.xt + d * t.rt * 0.86, t.yt, going ? ox + d * pullI * p1 : ox, o.y, f1 * (1 - m1));
        if(u <= 0) drawX(h, ox, o.y, 1); else { var ba = u >= TT.c ? clamp((u - TT.c) / 0.3, 0, 1) : 0; if(ba){ cx.save(); cx.globalAlpha = ba; drawX(h, o.x, o.y, 1); cx.restore(); } }
      }
      for(p = 0; p < V.P; p++) if(V.mi[p] && (u <= 0 || u >= TT.c)) clampMark(t.xt, t.yt + t.row[p], t.dx + t.r * 1.55, u <= 0 ? (V.pop == null ? 1 : V.pop) : clamp((u - TT.c) / 0.3, 0, 1));
      if(going){
        for(h = 0; h < 2 * V.P; h++){ p = h >> 1; o = V.H0[h]; sg = o.x < t.xt ? -1 : 1; d = V.mi[p] ? (V.side[p] ? 1 : -1) : sg; var q = mixP([o.x + d * pullI * p1, o.y], [V.H2[h].x, V.H2[h].y], m1); drawX(h, q[0], q[1], 1, -d * t.w * 1.1 * Math.sin(p1 * PI)); o.now = q; }
        for(p = 0; p < V.P; p++) if(V.mi[p]){ var A = V.H0[2 * p].now, B = V.H0[2 * p + 1].now; clampMark((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.abs(A[0] - B[0]) / 2 + t.r * 1.55, 1); }
      }
      // meiosis II
      if(mid){
        var f2 = clamp((u - TT.c) / (TT.d - TT.c), 0, 1), p2 = ease((u - TT.d) / (TT.e - TT.d)), m2 = ease((u - TT.e) / (TT.f - TT.e)), pullII = t.rm * 0.42, go2 = u > TT.c && u < TT.f && lo === TT.f, ret = gam ? 1 : clamp((u - TT.f) / 0.3, 0, 1);
        if(go2) [0, 1].forEach(function(c){ [-1, 1].forEach(function(d){ pole(t.xm[c] + d * t.rm * 0.84, t.ym, f2 * (1 - m2)); }); });
        if(!go2) for(h = 0; h < 2 * V.P; h++){ drawX(h, V.H2[h].x, V.H2[h].y, 1); if(V.mii[h]) clampMark(V.H2[h].x, V.H2[h].y, t.r * 1.75, V.pop == null ? 1 : V.pop); }
        else V.ch.forEach(function(q){
          var o = V.H2[q.h], dd = q.dir, st = V.mii[q.h], off = q.k * t.w * 0.6 * (st ? 1 : 1 - p2), x = o.x + off + dd * pullII * p2, pt = mixP([x, o.y], [q.gx, q.gy], m2);
          fibers(t.xm[o.c] + dd * t.rm * 0.84, t.ym, pt[0], pt[1], f2 * (1 - m2)); var sep = Math.max(p2, m2), L = t.len[q.h >> 1] * mix(1, t.gs, m2);
          tube(cx, armPts(pt[0], pt[1], L, 0, q.k * t.w * mix(0.85, 0.35, sep), -dd * t.w * 1.5 * Math.sin(clamp(p2 + m2 * 0.6, 0, 1) * PI) * (st ? 0.5 : 1)), [{ a: 0, b: 14, c: V.neutral ? 2 : q.h % 2 }], t.w * mix(1, 0.95, m2));
          if(sep > 0.12 || q.k > 0) disc(cx, sep > 0.12 ? pt[0] : o.x, pt[1], t.r * mix(1, 0.92, m2), String(V.tags[q.h]), V.neutral ? 2 : q.h % 2, font);
          q.now = pt;
        });
        if(go2) for(h = 0; h < 2 * V.P; h++) if(V.mii[h]){ var tw = V.ch.filter(function(q){ return q.h === h; }); clampMark((tw[0].now[0] + tw[1].now[0]) / 2, (tw[0].now[1] + tw[1].now[1]) / 2, Math.abs(tw[0].now[0] - tw[1].now[0]) / 2 + t.r * 1.5, 1 - m2 * 0.999); }
      }
      if(gam){
        V.ch.forEach(function(q){ drawX(q.h, q.gx, q.gy, t.gs, 0, q.k); });
        for(i = 0; i < 4; i++){ var lb = X.nLabel(V.r.gam[i], V.P), y = t.yg + t.R * 0.75 + 15; pill(cx, t.xg[i], y, lb, { bad: lb !== 'n', s: tiny ? 13 : 15, font: font, a: V.sign == null ? 1 : V.sign, max: G.W / 4 - 2 }); if(V.child === i) label(cx, t.xg[i], y + 21, 'to the child', { s: 13, w: 900, font: font, c: dark() ? '#FFD2A6' : '#8F3C00' }); }
      }
    }

    /* ================================================================ loop and cross: strands that fold, then leave */
    var N = 144;
    function poly(pts){ // [[u, x, y], ...] -> position at u
      return function(u){ var a = 0, b = pts.length - 1; if(u <= pts[0][0]) return [pts[0][1], pts[0][2]]; if(u >= pts[b][0]) return [pts[b][1], pts[b][2]]; while(b - a > 1){ var m = (a + b) >> 1; if(pts[m][0] <= u) a = m; else b = m; } var p = pts[a], q = pts[b], f = (u - p[0]) / (q[0] - p[0] || 1); return [mix(p[1], q[1], f), mix(p[2], q[2], f)]; };
    }
    function bez(a, b, c, d, t){ var m = 1 - t; return [m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]; }
    // homolog h as it lies in the loop; off: pixels outward (inverted) or inward (normal)
    function loopPath(conf, h, off){
      var z = G.z, L = conf.seq.length, Rm = Math.min((z.h - z.ws * 6 - 62) / 2, 140), cyc = z.y0 + 13 + z.ws * 2 + Rm + (z.h - z.ws * 6 - 62 - 2 * Rm) / 2, yS = cyc + Rm + z.ws * 2 + 14, a0 = 0.62, nx = Rm * 0.62, R = Rm + (h ? off : -off), y = yS + (h ? -off : off), pre = conf.i0, post = L - conf.i1 - 1, pts = [], i, n;
      var xl = z.cx - z.hw + 26, xr = z.cx + z.hw - 26, um = Math.min((z.cx - nx - xl) / Math.max(pre, 1), (xr - z.cx - nx) / Math.max(post, 1), 124);
      var x0 = z.cx - nx - pre * um, x1 = z.cx + nx + post * um, e = 0.22, pos = function(a){ return [z.cx - R * Math.sin(a), cyc + R * Math.cos(a)]; };
      var tan = function(a, d){ return [-R * Math.cos(a) * d, -R * Math.sin(a) * d]; };
      pts.push([0, x0, y]); pts.push([Math.max(0.001, pre - e), z.cx - nx, y]);
      var aS = h ? a0 : 2 * PI - a0, aE = 2 * PI - aS, dir = h ? 1 : -1, A = [z.cx - nx, y], Q = pos(aS), tq = tan(aS, dir), kk = h ? 0.62 : 0.55;
      n = 16; for(i = 1; i <= n; i++){ var b = bez(A, [A[0] + nx * (h ? 1.05 : 0.95), y], [Q[0] - tq[0] * kk, Q[1] - tq[1] * kk], Q, i / n); pts.push([pre - e + 2 * e * i / n, b[0], b[1]]); }
      var ua = pre + e, ub = conf.i1 + 1 - e; n = 90; for(i = 1; i <= n; i++){ var q = pos(mix(aS, aE, i / n)); pts.push([mix(ua, ub, i / n), q[0], q[1]]); }
      var B = [z.cx + nx, y], Z = pos(aE), tz = tan(aE, dir); n = 16; for(i = 1; i <= n; i++){ b = bez(Z, [Z[0] + tz[0] * kk, Z[1] + tz[1] * kk], [B[0] - nx * (h ? 1.05 : 0.95), y], B, i / n); pts.push([ub + 2 * e * i / n, b[0], b[1]]); }
      pts.push([L, x1, y]); G.lp = { yS: yS, x0: x0, x1: x1, right: post * um > pre * um + 20 }; return poly(pts);
    }
    function rowPath(L, um, y, cxx){ return function(u){ return [cxx + (u - L / 2) * um, y]; }; }
    var DIR = [[-1, 0], [0, -1], [1, 0], [0, 1]]; // arms A left, B up, C right, D down
    function crossPath(conf, k, off){
      var z = G.z, a = X.CHR[k][0], b = X.CHR[k][1], n1 = conf.arms[a].length, n2 = conf.arms[b].length, lh = Math.min(z.hw - 24, G.wide ? 250 : 168), lv = z.h / 2 - 12, r0 = z.ws * 3.6, len = function(i){ return i % 2 ? lv : lh; }, pts = [], i, e = 0.2;
      var at = function(d, o, r, off2){ return [z.cx + d[0] * r + o[0] * off2, z.cy + d[1] * r + o[1] * off2]; }, A = DIR[a], B = DIR[b], p = at(A, B, len(a), off), q = at(A, B, r0, off), c = [z.cx + (A[0] + B[0]) * off, z.cy + (A[1] + B[1]) * off], q2 = at(B, A, r0, off), p2 = at(B, A, len(b), off);
      pts.push([0, p[0], p[1]], [n1 - e, q[0], q[1]]); for(i = 1; i <= 10; i++){ var t = i / 10, m = 1 - t; pts.push([n1 - e + 2 * e * t, m * m * q[0] + 2 * m * t * c[0] + t * t * q2[0], m * m * q[1] + 2 * m * t * c[1] + t * t * q2[1]]); } pts.push([n1 + n2, p2[0], p2[1]]);
      return poly(pts);
    }
    /* Strands O: { col: [{ a, b, c }] (u ranges), L, p0(u) carrier, p1(u) paired, p2(u) in its gamete, it: [{ u, t, c, cen }], sl: slot, jump: u of the crossover } */
    function build(){
      if(!V || !G) return;
      if(V.kind === 'tree'){ layHomes(); return; }
      if(V.kind === 'fam') return;
      var z = G.z, c = V.conf, O = [], D = [];
      if(V.kind === 'loop'){
        var L = c.seq.length, um = Math.min((2 * z.hw - 60) / L, 96), y = [z.cy + 34, z.cy - 34], seq = [X.order(c, 0), X.order(c, 1)], lanes = {}, f0 = {}, o1 = z.ws * 0.62 + 0.3, o2 = z.ws * 1.95 + 0.6;
        // lane 1 is the strand next to the other homolog, lane 2 the far one
        [0, 1].forEach(function(h){ lanes[h + '1'] = loopPath(c, h, o1); lanes[h + '2'] = loopPath(c, h, o2); lanes[h + 'm'] = loopPath(c, h, (o1 + o2) / 2 + (z.rd > 10 ? 2 : 1.5)); f0[h + '1'] = rowPath(L, um, y[h] + (h ? 1 : -1) * z.ws * 0.68, z.cx); f0[h + '2'] = rowPath(L, um, y[h] - (h ? 1 : -1) * z.ws * 0.68, z.cx); f0[h + 'm'] = rowPath(L, um, y[h], z.cx); });
        V.lanes = lanes; V.y0 = y; V.um = um;
        var cr = X.cross(c, V.g), most = Math.max.apply(null, cr.map(function(q){ return q.items.length; }).concat(c.seq.length + (V.g == null ? 1 : 0)));
        cr.forEach(function(q, i){
          var ln = i === 0 || i === 3 ? '2' : '1', pcs = q.pieces, Lq = q.items.length, u0 = 0, col = [], map = [];
          pcs.forEach(function(p){ var d = Math.abs(p.b - p.a); map.push({ s: u0, e: u0 + d, p: p }); col.push({ a: u0, b: u0 + d, c: p.h }); u0 += d; });
          var via = function(src){ return function(u){ var m = map[map.length > 1 && u > map[0].e ? 1 : 0], f = u - m.s, w = m.p.b > m.p.a ? m.p.a + f : m.p.a - f; return src[m.p.h + ln](w); }; };
          var sl = G.sl[i], un = Math.min(sl.rx * 1.72 / Math.max(most, 5), 40), p2 = rowPath(Lq, un, sl.y, sl.x), sag = sl.ry * 0.16;
          O.push({ i: i, L: Lq, col: col, jump: map.length > 1 ? map[0].e : null, p0: via(f0), p1: via(lanes), p2: function(u){ var r = p2(u), m = u / Lq - 0.5; return [r[0], r[1] + sag * (4 * m * m - 0.5)]; }, it: q.items.map(function(x, k){ return { u: k + 0.5, t: x.c === 'o' ? '' : X.show(x.h, x.c), c: x.h, cen: x.c === 'o' }; }), sl: i, fate: q.fate, un: un });
        });
        [0, 1].forEach(function(h){ seq[h].forEach(function(x, k){ D.push({ h: h, p0: f0[h + 'm'](k + 0.5), p1: lanes[h + 'm'](k + 0.5), t: x === 'o' ? '' : X.show(h, x), c: h, cen: x === 'o' }); }); });
      } else {
        var ks = ['N1', 'T1', 'T2', 'N2'], mx = Math.max.apply(null, ks.map(function(k){ return X.chrItems(c, k).length; })), U = Math.min((2 * z.hw - 130) / mx, 100), dy = Math.min(z.h / 4.3, 62), PR = V.seg ? X.SEG[V.seg].pairs : null;
        ks.forEach(function(k, i){
          var its = X.chrItems(c, k), Lk = its.length, n1 = c.arms[X.CHR[k][0]].length, cA = X.CHR[k][0] < 2 ? 0 : 1, cB = X.CHR[k][1] < 2 ? 0 : 1, col = cA === cB ? [{ a: 0, b: Lk, c: cA }] : [{ a: 0, b: n1, c: cA }, { a: n1, b: Lk, c: cB }], yr = z.cy + (i - 1.5) * dy;
          var o1 = z.ws * 0.62 + 0.3, o2 = z.ws * 1.95 + 0.6, xr = z.cx + 16, slots = null, pl = 0;
          if(PR){ pl = PR[0].indexOf(k) >= 0 ? 0 : 1; slots = [2 * pl, 2 * pl + 1]; }
          [o1, o2].forEach(function(o, q){
            var ob = { i: i, k: k, L: Lk, col: col, jump: null, p0: rowPath(Lk, U, yr + (q ? 1 : -1) * z.ws * 0.68, xr), p1: crossPath(c, k, o), it: its.map(function(x, j){ return { u: j + 0.5, t: x === 'o' ? '' : x, c: j < n1 ? cA : cB, cen: x === 'o' }; }) };
            if(slots){ var sl = G.sl[slots[q]], un = Math.min(sl.rx * 1.62 / Math.max(mx, 4), 38), first = PR[pl][0] === k ? 0 : 1; ob.sl = slots[q]; ob.un = un; ob.p2 = rowPath(Lk, un, sl.y + (first ? 1 : -1) * sl.ry * 0.4, sl.x); ob.fate = X.transFate(c, PR[pl]); ob.twin = first; }
            O.push(ob);
          });
          var mid = crossPath(c, k, (o1 + o2) / 2 + 1.5), r0 = rowPath(Lk, U, yr, xr);
          its.forEach(function(x, j){ D.push({ k: k, p0: r0(j + 0.5), p1: mid(j + 0.5), t: x === 'o' ? '' : x, c: j < n1 ? cA : cB, cen: x === 'o' }); });
          V.lab = V.lab || {}; V.lab[k] = [z.cx - U * Lk / 2 + 16 - 22, yr];
        });
      }
      O.forEach(function(o){ if(o.jump != null){ var a = o.p1(o.jump + 0.02), b = o.p1(o.jump + 0.1); o.jd = clamp(z.ws * 1.5 / (Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.08), 0.03, 0.3); var m = mixP(o.p1(o.jump - o.jd), o.p1(o.jump + o.jd), 0.5); V.at = m; } });
      V.O = O; V.D = D; if(V.g == null) V.at = null;
    }
    function strandPts(o, f){ // f(u), with a short straight piece across the gap where strands swap
      var p = [], j = o.jump, d = o.jd, A, B; if(j != null){ A = f(j - d); B = f(j + d); }
      for(var i = 0; i <= N; i++){ var u = o.L * i / N; p.push(j != null && Math.abs(u - j) < d ? mixP(A, B, (u - j + d) / (2 * d)) : f(u)); } return p;
    }
    function colIdx(o){ return o.col.map(function(q){ return { a: Math.round(q.a / o.L * N), b: Math.round(q.b / o.L * N), c: q.c }; }); }
    // the paired chromosomes: once they lie still they are kept as one picture while the gametes form
    function drawStrands(){
      var f = ease(V.fold), me = cx;
      if(f > 0 && f < 1) drawPaired(f);
      else {
        var k = [V.kind, f, V.g, V.lit, V.seg, X.text(V.conf.seq ? X.order(V.conf, 0).map(function(c){ return { h: 0, c: c }; }) : []), V.conf.i0, V.conf.i1, (V.conf.names || []).join()].join('|');
        if(!statCv || statK !== k){ statK = k; statCv = document.createElement('canvas'); statCv.width = cv.width; statCv.height = cv.height; cx = statCv.getContext('2d'); cx.scale(dpr, dpr); try{ drawPaired(f); } finally { cx = me; } }
        cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(statCv, 0, 0); cx.restore();
      }
      drawGametes();
    }
    function drawPaired(f){
      var z = G.z, lit = V.lit, w = z.ws, cross = V.kind === 'cross';
      // the cell they pair in
      cell(cx, z.cx, z.cy, z.hw, z.h / 2 - 1, { box: 1 });
      if(V.kind === 'loop'){
        var c = V.conf, L = c.seq.length;
        if(V.fold < 1){ // the turned piece, marked on both
          cx.save(); cx.globalAlpha = 1 - clamp(V.fold * 3, 0, 1); [1, 0].forEach(function(h){ var x0 = z.cx + (c.i0 - L / 2) * V.um, x1 = z.cx + (c.i1 + 1 - L / 2) * V.um; rr(cx, x0 + 3, V.y0[h] - 18, x1 - x0 - 6, 36, 12); cx.fillStyle = h ? 'rgba(222,106,20,.2)' : 'rgba(124,69,172,.17)'; cx.fill(); });
          label(cx, z.cx + ((c.i0 + c.i1 + 1) / 2 - L / 2) * V.um, z.cy, 'this piece is turned around', { s: G.nar ? 12.5 : 14, font: font, c: dark() ? '#FFD2A6' : '#8F3C00' }); cx.restore();
        }
        var yl = f < 0.5 ? [V.y0[0] + 30, V.y0[1] - 30] : [G.lp.yS + w * 2 + 15, G.lp.yS - w * 2 - 15], rt = f >= 0.5 && G.lp.right, xl = f < 0.5 ? z.cx - V.um * L / 2 + 4 : rt ? G.lp.x1 - (G.nar ? 14 : 0) : G.lp.x0 + (G.nar ? 14 : 0), a = Math.abs(f - 0.5) * 2, al = rt ? 'right' : 'left';
        label(cx, xl, yl[1], 'inverted', { s: G.nar ? 13 : 14.5, al: al, font: font, a: a, c: dark() ? '#FFD2A6' : '#8F3C00' }); label(cx, xl, yl[0], 'normal', { s: G.nar ? 13 : 14.5, al: al, font: font, a: a, c: dark() ? '#E3CDF8' : '#4E2479' });
      }
      // paired (or not yet)
      var order = cross ? V.O.map(function(_, k){ return k; }) : [3, 0, 2, 1];
      order.forEach(function(k){
        var o = V.O[k]; cx.save(); if(lit && lit.indexOf(o.k) < 0) cx.globalAlpha = 0.2;
        var A = strandPts(o, o.p0), B = strandPts(o, o.p1), pts = f <= 0 ? A : f >= 1 ? B : A.map(function(q, j){ var m = mixP(q, B[j], f); m[1] -= Math.sin(f * PI) * 10; return m; });
        tube(cx, pts, colIdx(o), w); cx.restore();
      });
      V.D.forEach(function(d){ cx.save(); if(lit && lit.indexOf(d.k) < 0) cx.globalAlpha = 0.25; var p = mixP(d.p0, d.p1, f); if(f > 0 && f < 1) p[1] -= Math.sin(f * PI) * 10; disc(cx, p[0], p[1], d.cen ? z.rd * 0.62 : z.rd, d.t, d.c, font); cx.restore(); });
      if(V.at && f >= 1){ cx.beginPath(); cx.arc(V.at[0], V.at[1], w * 2.2, 0, 7); cx.lineWidth = 6; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.stroke(); cx.lineWidth = 3; cx.strokeStyle = P.bad === '#B3261E' ? P.bad : '#D5483D'; cx.stroke(); }
      if(cross){
        var la = { N1: [-1, -1], T2: [1, -1], T1: [-1, 1], N2: [1, 1] }, nm = { N1: 'normal', N2: 'normal', T1: 'translocated', T2: 'translocated' };
        Object.keys(la).forEach(function(k){ var dim = lit && lit.indexOf(k) < 0 ? 0.35 : 1;
          if(f < 0.5) label(cx, V.lab[k][0], V.lab[k][1], k, { s: 15, w: 900, font: font, a: 1 - 2 * f });
          else { var x = z.cx + la[k][0] * (w * 4 + (G.nar ? 52 : 62)), y = z.cy + la[k][1] * (w * 4 + (G.nar ? 20 : 28)); label(cx, x, y - 7, k, { s: 15, w: 900, font: font, a: (2 * f - 1) * dim }); label(cx, x, y + 9, nm[k], { s: 12.5, font: font, a: (2 * f - 1) * dim }); }
        });
      }
    }
    function drawGametes(){
      // the gametes
      G.sl.forEach(function(sl, k){
        var here = V.show ? V.O.filter(function(o){ return o.sl === k; }) : [], done = here.length && V.fate > 0, bad = done && !here[0].fate.ok, aa = here.length ? clamp((flyOf(here[0]) - 0.35) / 0.4, 0, 1) : 0;
        if(aa < 1) ghost(sl.x, sl.y, sl.rx, sl.ry, V.ask); if(aa > 0) cell(cx, sl.x, sl.y, sl.rx, sl.ry, { a: aa, bad: bad, few: 1 });
      });
      if(V.old){ cx.save(); cx.globalAlpha = 1 - V.oldT; V.old.forEach(function(o){ drawIn(o, 1, 1); }); cx.restore(); }
      if(V.show) V.O.forEach(function(o){ if(o.p2){ var t = flyOf(o); if(t > 0) drawIn(o, t, flyOf(o) === 1 && V.fly === 1 ? V.fate : V.still && V.still.indexOf(o.i) >= 0 ? 1 : 0); } });
      if(V.show) G.sl.forEach(function(sl, k){ var o = V.O.filter(function(q){ return q.sl === k; })[0]; if(!o || !o.fate) return; var a = V.still && V.still.indexOf(o.i) >= 0 ? 1 : V.fate; if(a > 0) pill(cx, sl.x, sl.y + sl.ry + 14, signOf(o), { bad: !o.fate.ok, good: o.fate.ok, s: G.nar ? 13 : 15, font: font, a: a, max: G.W / (G.W < 800 ? 2 : 4) - 4 }); });
    }
    function signOf(o){ var f = o.fate; return f.kind === 'two' ? 'two centromeres: breaks' : f.kind === 'none' ? 'no centromere: lost' : f.kind === 'dup' ? X.dupText(f.twice, f.none) : 'balanced'; }
    function flyOf(o){ return V.still && V.still.indexOf(o.i) >= 0 ? 1 : clamp(V.fly * 1.25 - (o.sl || 0) * 0.08, 0, 1); }
    function drawIn(o, t, done){
      var e = ease(t), sl = G.sl[o.sl], f = o.fate, w = mix(G.z.ws, clamp(o.un * 0.3, 6.5, 9), e), r = mix(G.z.rd, clamp(o.un * 0.4, 7.6, 11), e), dx = 0, dy = 0, al = 1, split = null;
      if(f && f.kind === 'none'){ dy = done * sl.ry * 0.12; al = 1 - 0.5 * done; }
      if(f && f.kind === 'two'){ var cs = o.it.filter(function(q){ return q.cen; }); split = (cs[0].u + cs[1].u) / 2; if(Math.abs(split % 1 - 0.5) < 0.01) split += 0.5; dx = done * Math.min(7, o.un * 0.3); }
      var at = function(u){ var a = e < 1 ? o.p1(u) : null, b = o.p2(u), q = a ? mixP(a, b, e) : b.slice(); if(split != null) q[0] += (u < split ? -1 : 1) * dx; q[1] += dy; return q; };
      cx.save(); cx.globalAlpha *= al;
      if(split != null && done > 0.02){
        [[0, split - 0.08], [split + 0.08, o.L]].forEach(function(h, k){ var n = 30, p = []; for(var i = 0; i <= n; i++) p.push(at(mix(h[0], h[1], i / n))); var seg = []; o.col.forEach(function(q){ var a = Math.max(q.a, h[0]), b = Math.min(q.b, h[1]); if(b > a) seg.push({ a: Math.round((a - h[0]) / (h[1] - h[0]) * n), b: Math.round((b - h[0]) / (h[1] - h[0]) * n), c: q.c }); }); tube(cx, p, seg, w);
          var q = p[k ? 0 : n], d = k ? -1 : 1; cx.strokeStyle = P.bad; cx.lineWidth = 2.2; cx.beginPath(); cx.moveTo(q[0] + d * 3, q[1] - w); cx.lineTo(q[0] + d * 6, q[1] - w * 0.3); cx.lineTo(q[0] + d * 3, q[1] + w * 0.3); cx.lineTo(q[0] + d * 6, q[1] + w); cx.stroke(); });
      } else tube(cx, strandPts(o, at), colIdx(o), w);
      o.it.forEach(function(q){ var p = at(q.u); disc(cx, p[0], p[1], q.cen ? r * 0.62 : r, q.t, q.c, font); });
      cx.restore();
    }

    /* ---- a family (Test yourself): three cells with the marker's alleles */
    function drawFam(){
      var W = G.W, H = G.H, n = G.nar, rx = n ? W * 0.21 : Math.min(W * 0.13, 150), ry = n ? 74 : 92, y1 = H * 0.3, y2 = H * 0.74, w = n ? 9 : 11, len = ry * 1.05, p = V.p;
      var chr = function(x, y, list){ list.forEach(function(v, i){ var px = x + (i - (list.length - 1) / 2) * (n ? 38 : 50); tube(cx, armPts(px, y, len, 0, 0, i % 2 ? 4 : -4), [{ a: 0, b: 14, c: 2 }], w); disc(cx, px, y, n ? 13 : 15, String(v), 2, font); }); };
      var xs = [W / 2 - (n ? W * 0.25 : Math.min(W * 0.2, 230)), W / 2 + (n ? W * 0.25 : Math.min(W * 0.2, 230))];
      [0, 1].forEach(function(i){ arrow(xs[i] + (i ? -1 : 1) * rx * 0.2, y1 + ry + 4, W / 2 + (i ? 1 : -1) * rx * 0.8, y2 - ry * 0.75, 0.85); });
      cell(cx, xs[0], y1, rx, ry); cell(cx, xs[1], y1, rx, ry); cell(cx, W / 2, y2, rx * 1.3, ry);
      label(cx, xs[0], y1 - ry - 16, 'Mother', { s: 16, w: 900, font: font }); label(cx, xs[1], y1 - ry - 16, 'Father', { s: 16, w: 900, font: font }); label(cx, W / 2, y2 + ry + 17, 'Child: three copies', { s: 16, w: 900, font: font });
      chr(xs[0], y1, p.mo); chr(xs[1], y1, p.fa); chr(W / 2, y2, p.kid);
    }

    /* ================================================================ animation: values of V that move */
    var tw = [], raf = 0, last = 0;
    function to(key, v, dur, o){ o = o || {}; tw = tw.filter(function(t){ return t.key !== key; }); if(K.reduced()) dur = 0; tw.push({ key: key, from: null, to: v, d: dur, w: K.reduced() ? 0 : o.delay || 0, t: 0, done: o.done }); run(); }
    function halt(){ tw = []; }
    function run(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(now){
      raf = 0; var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, fin = []; last = now;
      tw.slice().forEach(function(t){ if(t.w > 0){ t.w -= dt; return; } if(t.from == null) t.from = V[t.key] == null ? 0 : V[t.key]; t.t += dt; var f = t.d ? Math.min(1, t.t / t.d) : 1; V[t.key] = mix(t.from, t.to, f); if(f >= 1){ tw.splice(tw.indexOf(t), 1); if(t.done) fin.push(t.done); } });
      paint(); fin.forEach(function(f){ f(); });
      if(tw.length){ if(!raf) raf = requestAnimationFrame(tick); } else if(!raf) place();
    }
    function paint(){
      if(!G || !V) return; if(!bgCv) bgCv = background();
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.drawImage(bgCv, 0, 0); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(V.kind === 'tree') drawTree(); else if(V.kind === 'fam') drawFam(); else drawStrands();
      if(V.veil > 0){ cx.globalAlpha = V.veil; cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(bgCv, 0, 0); cx.globalAlpha = 1; }
    }
    function show(v){ halt(); V = v; G = null; layout(true); if(v.veil == null && !K.reduced()){ V.veil = 0.85; to('veil', 0, 0.3); } }

    /* ---- tree: run it */
    function treeV(st, o){ var v = { kind: 'tree', t: 0 }; ['P', 'tags', 'mi', 'mii', 'face', 'side', 'sideII'].forEach(function(k){ v[k] = st[k]; }); for(var k in o || {}) v[k] = o[k]; v.pairs = v.P; return v; }
    function play(from, end, done){
      end = end || TT.f; tw = tw.filter(function(t){ return t.key === 'veil'; }); build(); V.sign = 0; V.t = from; V.limit = end < TT.f ? end : 0;
      to('t', end, end - from, { done: function(){ if(end === TT.f) to('sign', 1, 0.25); place(); aria(); if(done) done(); } }); place();
    }
    function runAgain(){
      var was = EM.face.slice(); if(EM.ran){ EM.face = [coin(), coin()]; EM.side = [coin(), coin()]; EM.sideII = [coin(), coin(), coin(), coin()]; }
      var turn = EM.ran && was.join() !== EM.face.join(); EM.ran = true; cue.hide(true); V = treeV(EM); V.was = was; build(); V.t = 0; see();
      if(turn && !K.reduced()){ V.flip = 0; V.t = 0; to('flip', 1, 0.55, { done: function(){ play(0, 0, after); } }); place(); } else play(0, 0, after);
      function after(){ changed(); if(!tourM.active()) cue2.show(); }
      changed(true);
    }
    function tapPair(p){ var q = S.q, st = q ? q.st : EM; if(q && q.done) return; st.mi[p] = st.mi[p] ? 0 : 1; if(!q) st.ran = true; cue.hide(true); cue2.hide(true); V = keep(st); V.pop = 1; if(q){ q.touched(); V.ask = true; play(0, TL); see(q.chk); } else play(0); changed(); tour.did('tap');
      say((st.mi[p] ? 'Pair ' + st.tags[2 * p] + ' ' + st.tags[2 * p + 1] + ' now stays together in meiosis I. ' : 'That pair separates again. ') + (q ? '' : gamSay())); if(!q) see(); }
    function tapSis(h){ var q = S.q, st = q ? q.st : EM; if(q && q.done) return; st.mii[h] = st.mii[h] ? 0 : 1; cue2.hide(true); V = keep(st); if(q){ q.touched(); V.ask = true; V.t = TL; V.limit = TL; build(); V.pop = 0; to('pop', 1, 0.2); place(); see(q.chk); } else play(TT.c); changed(); tour.did('tap');
      say((st.mii[h] ? 'The two ' + st.tags[h] + ' chromatids now stay together in meiosis II. ' : 'Those chromatids separate again. ') + (q ? '' : gamSay())); if(!q) see(); }
    function keep(st){ var v = treeV(st); v.t = V.kind === 'tree' ? V.t : 0; return v; }
    function gamSay(){ var r = X.run(EM); return 'Gametes: ' + r.gam.map(function(g){ return (g.map(function(h){ return EM.tags[h]; }).join(' ') || 'empty') + ', ' + X.nLabel(g, 2).replace('−', 'minus').replace('+', 'plus'); }).join('; ') + '.'; }

    /* ---- pairing: a carrier */
    function reV(st, o){ var v = { kind: st.kind === 'trans' ? 'cross' : 'loop', conf: st.conf, g: st.g, seg: st.seg, fold: st.paired ? 1 : 0, fly: st.paired && (st.seg || st.kind !== 'trans') ? 1 : 0, show: st.paired && (st.seg || st.kind !== 'trans'), fate: st.paired ? 1 : 0 }; for(var k in o || {}) v[k] = o[k]; return v; }
    function setKind(k){ ER = { kind: k, conf: k === 'trans' ? X.TRANS : k === 'peri' ? X.PERI : X.PARA, paired: false, g: null, seg: null }; cue2b.hide(false); show(reV(ER)); changed(); refLater(); cue.show(); say(kindName() + ' carrier. The chromosomes are not paired yet.'); }
    function kindName(){ return ER.kind === 'trans' ? 'Translocation' : X.peri(ER.conf) ? 'Pericentric inversion' : 'Paracentric inversion'; }
    function pairUp(on){
      cue.hide(true); cue2b.hide(false); ER.paired = on; ER.g = null; ER.seg = null; V = reV(ER); V.fold = on ? 0 : 1; V.fly = 0; V.show = on && ER.kind !== 'trans'; V.fate = 0; build(); place(); var bx = scene.getBoundingClientRect(); if(bx.height < window.innerHeight) see(); else if(on) window.scrollBy({ top: bx.top - 4, behavior: K.reduced() ? 'auto' : 'smooth' }); changed(); // a phone on its side: the loop itself, where the next tap is
      to('fold', on ? 1 : 0, on ? 1.5 : 0.8, { done: function(){ if(!on){ place(); return; } if(V.show) flyOut(null); place(); cue2b.show(); } });
      say(on ? (ER.kind === 'trans' ? 'All four chromosomes pair in a cross.' : 'The two homologs pair in a loop, so every gene lies beside its match. Four balanced gametes.') : 'The chromosomes are apart again.');
    }
    function flyOut(still, done){ V.still = still; V.show = true; V.fly = 0; V.fate = 0; build(); to('fly', 1, 1.5, { done: function(){ to('fate', 1, 0.45, { done: function(){ V.still = null; aria(); if(done) done(); } }); } }); }
    function setSpot(g){
      cue2b.hide(true); ER.g = ER.g === g ? null : g; var old = V.show ? V.O.filter(function(o){ return o.i === 1 || o.i === 2; }) : null; tw = []; V.fold = 1; V.g = ER.g; V.old = old; V.oldT = 0; build(); if(old) to('oldT', 1, 0.3, { done: function(){ V.old = null; } });
      flyOut([0, 3]); place(); changed(); see(); tour.did('act'); var x = X.cross(ER.conf, ER.g); say(ER.g == null ? 'No crossover. All four gametes are balanced.' : 'Crossover ' + X.betw(ER.conf, ER.g).replace(/<[^>]+>/g, '') + '. The two recombinants: ' + X.say(x[1].items) + ', ' + X.fateText(x[1].fate) + '; and ' + X.say(x[2].items) + ', ' + X.fateText(x[2].fate) + '.');
    }
    function setSeg(k){ cue2b.hide(true); ER.seg = k; var old = V.show && V.O[0].p2 ? V.O : null; tw = []; V.fold = 1; V.seg = k; V.old = old; V.oldT = 0; if(old) to('oldT', 1, 0.3, { done: function(){ V.old = null; } }); flyOut(null); place(); changed(); see(); say(X.SEG[k].name + '. ' + X.SEG[k].pairs.map(function(p){ var f = X.transFate(ER.conf, p); return p.join(' with ') + ': ' + (f.ok ? 'balanced' : X.dupText(f.twice, f.none)); }).join('. ') + '.'); }

    /* ---- buttons follow the picture */
    function place(){
      if(!G) return; var q = S.q, t = G.t, b, i;
      taps.classList.toggle('is-off', tw.some(function(x){ return x.key === 't' || x.key === 'flip'; })); bar.hidden = !!q; bar2.hidden = !!q || S.tab !== 're'; layer.el.classList.toggle('is-re', S.tab === 're');
      var put = function(host, list){ if([].slice.call(host.children).some(function(x, k){ return x !== list[k]; }) || host.children.length !== list.length){ host.textContent = ''; list.forEach(function(x){ host.appendChild(x); }); } };
      if(!q){
        if(S.tab === 'mei'){ runB.querySelector('span').textContent = EM.ran ? 'Run again' : 'Run meiosis'; put(bar, EM.mi.concat(EM.mii).some(Boolean) ? [runB, freeB] : [runB]); bar.className = 'cl-bar'; }
        else { put(bar, kinds); bar.className = 'cl-bar is-kinds'; kinds.forEach(function(x){ x.setAttribute('aria-pressed', String(x.k === ER.kind)); }); put(bar2, !ER.paired ? [pairB] : ER.kind === 'trans' ? segs.concat(apartB) : [apartB]); segs.forEach(function(x){ x.setAttribute('aria-pressed', String(x.k === ER.seg)); }); }
      }
      var want = [];
      if(V.kind === 'tree' && (!q || q.p.type === 'make') && !(q && q.done) && V.H0){
        for(i = 0; i < V.P; i++) want.push({ id: 'p' + i, x: t.xt, y: t.yt + t.row[i], w: 2 * (t.dx + t.w * 2 + 4), h: Math.max(44, t.len[i] + 8), on: V.mi[i], aria: 'Pair ' + V.tags[2 * i] + ' ' + V.tags[2 * i + 1] + ': stay together in meiosis I', fn: tapPair, v: i });
        if(V.t >= TT.c) for(i = 0; i < 2 * V.P; i++){ var o = V.H2[i]; want.push({ id: 's' + i, x: o.x, y: o.y, w: Math.max(44, t.w * 4.6), h: Math.max(44, t.len[i >> 1] + 8), on: V.mii[i], aria: 'The two ' + V.tags[i] + ' chromatids: stay together in meiosis II', fn: tapSis, v: i }); }
      }
      if(V.kind === 'loop' && !q && ER.paired && V.lanes && V.fold >= 1) X.spots(ER.conf).forEach(function(sp){
        var a = V.lanes['01'](sp.g + 1), g1 = sp.inside ? ER.conf.i0 + ER.conf.i1 - sp.g : sp.g + 1, c2 = V.lanes['11'](g1); if(sp.g + 1 === ER.conf.seq.length){ a = V.lanes['01'](sp.g + 0.86); c2 = V.lanes['11'](sp.g + 0.86); }
        want.push({ id: 'x' + sp.g, cls: 'is-x', x: (a[0] + c2[0]) / 2, y: (a[1] + c2[1]) / 2, w: 44, h: 44, on: ER.g === sp.g, aria: 'Crossover ' + X.betw(ER.conf, sp.g).replace(/<[^>]+>/g, '') + (sp.inside ? ', inside the loop' : ', outside the loop'), fn: setSpot, v: sp.g, html: '<i></i>' });
      });
      var have = {}; [].slice.call(taps.children).forEach(function(x){ have[x.id0] = x; });
      want.forEach(function(w){
        b = have[w.id]; delete have[w.id]; if(!b){ b = el('button', 'cl-tap', w.html || ''); b.type = 'button'; b.id0 = w.id; b.addEventListener('click', function(){ this.w.fn(this.w.v); }); taps.appendChild(b); }
        b.w = w; b.className = 'cl-tap ' + (w.cls || ''); b.style.left = (w.x - w.w / 2).toFixed(1) + 'px'; b.style.top = (w.y - w.h / 2).toFixed(1) + 'px'; b.style.width = w.w.toFixed(1) + 'px'; b.style.height = w.h.toFixed(1) + 'px'; b.setAttribute('aria-pressed', String(!!w.on)); b.setAttribute('aria-label', w.aria);
      });
      Object.keys(have).forEach(function(k){ have[k].remove(); });
      [cue, cue2, cue2b].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ---- words: purpose, cause, the picture's description */
    function changed(soon){
      if(S.q) return;
      head.purpose(S.tab === 'mei' ? 'Where each chromatid goes decides the gametes' : 'Why a healthy carrier can make unbalanced gametes');
      var m = [], t = EM.tags, n = EM.mi.concat(EM.mii).filter(Boolean).length;
      if(S.tab === 'mei'){
        if(!n) cause.set([{ t: 'pairs separate', role: 'one' }, { t: 'sisters separate', role: 'one' }, { t: 'one of each pair in every gamete', role: 'good' }]);
        else {
          var g = X.run(EM).gam.map(function(x){ return X.nLabel(x, 2); }), c = {}; g.forEach(function(x){ c[x] = (c[x] || 0) + 1; });
          if(n === 1){ var i = EM.mi[0] ? 0 : 1, I = EM.mi[0] || EM.mi[1], h = EM.mii.indexOf(1); m.push({ t: I ? t[2 * i] + ' and ' + t[2 * i + 1] + ' stay together' : 'the two ' + t[h] + ' stay together', role: 'stuck' }, { t: I ? t[2 * i] + ' ' + t[2 * i + 1] + ' in the same gamete' : t[h] + ' ' + t[h] + ' in the same gamete', role: 'one' }); }
          else m.push({ t: n + ' sets stay together', role: 'stuck' });
          m.push({ t: Object.keys(c).sort().map(function(k){ return c[k] + ' with ' + k; }).join(', '), role: g.every(function(x){ return x === 'n'; }) ? 'good' : 'bad2' }); cause.set(m);
        }
      } else if(ER.kind === 'trans'){
        if(!ER.paired) cause.set([{ t: 'two chromosomes traded pieces', role: 'one' }, { t: 'every gene is there twice', role: 'one' }, { t: 'healthy carrier', role: 'good' }]);
        else if(!ER.seg) cause.set([{ t: 'matching arms pair', role: 'one' }, { t: 'a cross of four', role: 'one' }]);
        else cause.set([{ t: X.SEG[ER.seg].pairs[0].join(' goes with '), role: 'one' }].concat(ER.seg === 'alternate' ? [{ t: 'every arm once', role: 'one' }, { t: 'all balanced', role: 'good' }] : [{ t: 'one arm twice, one missing', role: 'one' }, { t: 'all unbalanced', role: 'bad2' }]));
      } else if(!ER.paired) cause.set([{ t: 'one piece turned around', role: 'one' }, { t: 'every gene is there twice', role: 'one' }, { t: 'healthy carrier', role: 'good' }]);
      else if(ER.g == null) cause.set([{ t: 'matching genes pair', role: 'one' }, { t: 'a loop', role: 'one' }, { t: 'no crossover: all balanced', role: 'good' }]);
      else {
        var f = X.cross(ER.conf, ER.g)[1].fate; cause.set(f.ok ? [{ t: 'crossover outside the loop', role: 'one' }, { t: 'matching ends swap', role: 'one' }, { t: 'all balanced', role: 'good' }] : [{ t: 'crossover in loop', role: 'stuck' }, { t: f.kind === 'dup' ? 'one end twice, one missing' : 'two centromeres or none', role: 'one' }, { t: f.kind === 'dup' ? '2 of 4 unbalanced' : '2 of 4 lost', role: 'bad2' }]);
      }
      aria(); refLater();
    }
    function aria(){
      var t = ''; if(!V) return;
      if(V.kind === 'tree'){ t = 'Meiosis of a cell with ' + V.P + (V.P > 1 ? ' pairs' : ' pair') + ' of chromosomes. Facing left: ' + V.face.slice(0, V.P).map(function(f, p){ return V.tags[2 * p + f]; }).join(' ') + '; right: ' + V.face.slice(0, V.P).map(function(f, p){ return V.tags[2 * p + 1 - f]; }).join(' ') + '. ';
        if(V.t >= TT.c) t += 'After meiosis I: ' + V.r.mid.map(function(m){ return m.map(function(h){ return V.tags[h]; }).join(' ') || 'nothing'; }).join(' and ') + '. '; if(V.t >= TT.f) t += 'Gametes: ' + V.r.gam.map(function(g){ return (g.map(function(h){ return V.tags[h]; }).join(' ') || 'nothing') + ' (' + X.nLabel(g, V.P) + ')'; }).join(', ') + '.'; }
      else if(V.kind === 'fam') t = 'Mother ' + V.p.mo.join(' and ') + '. Father ' + V.p.fa.join(' and ') + '. Child ' + V.p.kid.join(', ') + '.';
      else if(V.kind === 'loop'){ t = 'Normal homolog: ' + X.say(X.order(V.conf, 0).map(function(c){ return { h: 0, c: c }; })) + '. Inverted homolog: ' + X.say(X.order(V.conf, 1).map(function(c){ return { h: 1, c: c }; })) + '. ' + (V.fold > 0.5 ? 'They are paired in a loop. ' : 'They are not paired. ') + (V.g != null ? 'A crossover falls ' + X.betw(V.conf, V.g).replace(/<[^>]+>/g, '') + '. ' : '');
        if(V.show && !V.ask) t += 'Gametes: ' + X.cross(V.conf, V.g).map(function(q){ return X.say(q.items) + ', ' + X.fateText(q.fate); }).join('; ') + '.'; }
      else { t = 'Four chromosomes' + (V.fold > 0.5 ? ' paired in a cross' : '') + ': ' + ['N1', 'N2', 'T1', 'T2'].map(function(k){ return k + ' ' + X.chrItems(V.conf, k).map(function(x){ return x === 'o' ? 'centromere' : x; }).join(' '); }).join('; ') + '. ' + (V.lit ? V.lit.join(' and ') + ' go to the same pole. ' : ''); if(V.seg && !V.ask) t += X.SEG[V.seg].name + ' segregation.'; }
      cv.setAttribute('aria-label', t);
    }
    function narrow(){ return window.innerWidth < 1000; }
    // after a move below 1000 px: the gametes, and the line under them when it fits too. A picture taller than the screen shows its gametes.
    function see(e){ if(!narrow()) return; requestAnimationFrame(function(){ var vh = window.innerHeight, top = scene.getBoundingClientRect().top, b = (e || cause.el).getBoundingClientRect().bottom + 8, d; if(b - top > vh) b = scene.getBoundingClientRect().bottom + 8; d = b - vh; if(d > 1) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    // after an answer on a phone: the picture back in view, with the verdict under it
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- tabs */
    function setTab(v){ S.tab = v; if(tabs.value() !== v) tabs.value(v); [cue, cue2, cue2b].forEach(function(c){ c.hide(false); }); openTab(); cue.show(); say(v === 'mei' ? 'Meiosis.' : 'Rearrangements, for Chapter 7.'); }
    function openTab(){ if(S.tab === 'mei') show(treeV(EM, { t: EM.ran ? TT.f : 0 })); else show(reV(ER)); changed(); }

    /* ---- cues, tour, "?" */
    function mid(b){ var r = b.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k + 2]; }
    function side(b){ var p = mid(b), r = b.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [p[0] + r.width / k / 2 - 18, p[1] - r.height / k / 2 - 2]; }
    var cueM = K.cue(layer, { key: 'gen-chr-run', text: 'Start', side: 'right', at: function(){ return side(runB); } });
    var cueR = K.cue(layer, { key: 'gen-chr-pair', text: 'Start', side: 'right', at: function(){ return side(pairB); } });
    var cue = { show: function(){ if(S.q) return; if(S.tab === 'mei'){ if(!EM.ran) return cueM.show(); } else if(!ER.paired) return cueR.show(); }, hide: function(u){ (S.tab === 'mei' ? cueM : cueR).hide(u); (S.tab === 'mei' ? cueR : cueM).hide(false); }, place: function(){ cueM.active() && cueM.place(); cueR.active() && cueR.place(); }, active: function(){ return cueM.active() || cueR.active(); } };
    var cue2 = K.cue(layer, { key: 'gen-chr-stick', text: 'Tap a pair', side: 'right', at: function(){ return G ? [G.t.xt + G.t.dx + G.t.w * 2 - 14, G.t.yt + G.t.row[0]] : [0, 0]; } });
    function cueAct(key, text, sd, at){ return K.cue(layer, { key: key, text: text, side: sd, at: at }); }
    var cX = cueAct('gen-chr-x', window.innerWidth < 370 ? 'Tap' : 'Tap an ×', 'right', function(){ var b = [].slice.call(taps.querySelectorAll('.is-x')).filter(function(x){ return /inside/.test(x.getAttribute('aria-label')); }).sort(function(p, q){ return q.w.x - p.w.x; })[0]; return b ? side(b) : [G.W / 2, 100]; }), cS = cueAct('gen-chr-seg', 'Pick one', 'below', function(){ var p = mid(segs[0]); return [p[0], p[1] - 24]; });
    var cue2b = { show: function(){ return ER.kind === 'trans' ? cS.show() : cX.show(); }, hide: function(u){ cS.hide(u); cX.hide(u); }, place: function(){ cS.active() && cS.place(); cX.active() && cX.place(); }, active: function(){ return cS.active() || cX.active(); } };
    function firstTap(i){ return function(){ return taps.children[i] || scene; }; }
    var tourM = K.tour({ key: 'gen-chr-m', label: 'Show me how', steps: [
      { id: 'run', text: 'Run meiosis. Every chromosome moves to the cell where it ends up.', target: function(){ return runB; } },
      { id: 'tap', text: 'Tap a pair to make it stay together in meiosis I. Tap it again to free it.', target: firstTap(0) },
      { id: 'tap2', text: 'In the second row, tap one chromosome: its two copies then stay together in meiosis II.', target: function(){ return taps.children[2] || scene; } }], onClose: back });
    var tourR = K.tour({ key: 'gen-chr-r', label: 'Show me how', steps: [
      { id: 'kind', text: 'Pick a carrier. Each one is usually healthy: no region is missing.', target: function(){ return bar; } },
      { id: 'pair', text: 'Pair the chromosomes, as in prophase I. Every gene finds its match.', target: function(){ return ER.paired ? scene : pairB; } },
      { id: 'act', text: 'Then tap an × to put a crossover there, or pick which chromosomes go together. The four gametes come out below.', target: function(){ return taps.querySelector('.is-x') || bar2; } }], onClose: back });
    function back(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} }
    var tour = { did: function(i){ (S.tab === 'mei' ? tourM : tourR).did(i); }, stop: function(){ tourM.stop && tourM.stop(); tourR.stop && tourR.stop(); } };
    function startTour(){ [cue, cue2, cue2b].forEach(function(c){ c.hide(false); }); (S.tab === 'mei' ? tourM : tourR).start(true); }
    var ref = el('div', 'cl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      var how = S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>';
      if(S.q ? /strand|fate|trans/.test(S.q.p.type) : S.tab === 're'){
        ref.innerHTML = how + '<h3 class="ls-title-l">Reading the picture</h3><p>Purple is the normal chromosome (or chromosome 1), orange and striped is the inverted one (or chromosome 2). Small letters are the same genes on the inverted homolog. ' + ring('○') + ' is the centromere. Each line is one chromatid.</p>' +
          '<h3 class="ls-title-l">Inversions</h3>' + T.dataTable(['Crossover in the loop', 'Paracentric', 'Pericentric'], [['Centromere', 'outside the loop', 'inside the loop'], ['Recombinants', 'one with two centromeres, one with none', 'one centromere each'], ['Problem', 'break or get lost', 'one end twice, the other missing']], 'What a crossover in the loop makes') +
          '<p>A carrier has every region twice and is usually healthy, unless a break cuts through a gene. The crossover does happen. Its products are rarely recovered, so an inversion looks as if it blocks crossing over.</p>' +
          '<h3 class="ls-title-l">Translocations</h3>' + T.dataTable(['Pattern', 'Goes together', 'Gametes'], [['Alternate', 'N1 with N2, T1 with T2', 'all balanced'], ['Adjacent-1', 'N1 with T2, N2 with T1 (different centromeres)', 'all unbalanced'], ['Adjacent-2', 'N1 with T1, N2 with T2 (matching centromeres)', 'all unbalanced']], 'The three ways to go two and two') +
          '<p>The three are not equally common. They also differ from one translocation to the next. In one 2008 study of sperm from 14 men, the averages were about 46% alternate, 34% adjacent-1 and 12% adjacent-2. The rest split three to one.</p><p>The picture leaves out crossovers in the cross. One near a tip swaps matching pieces and changes no balance. One between a centromere and the break can change which gametes are balanced.</p>';
      } else {
        ref.innerHTML = how + '<h3 class="ls-title-l">Reading the picture</h3><p>This cell has two pairs of chromosomes, already copied. In each pair the purple one came from the mother and the striped orange one from the father. The letter is a marker right beside the centromere.</p>' +
          '<h3 class="ls-title-l">Two kinds of mistake</h3>' + T.dataTable(['', 'In meiosis I', 'In meiosis II, in one cell'], [['What stays together', 'two homologs', 'two sister chromatids'], ['Gametes', '2 with n + 1, 2 with n − 1', '1 with n + 1, 1 with n − 1, 2 with n'], ['Extra chromosome', 'a different homolog (A a)', 'a copy of the same one (A A)']], 'Nondisjunction') +
          '<p>After fertilization, an n + 1 gamete gives a trisomy (2n + 1) and an n − 1 gamete a monosomy (2n − 1).</p>' +
          '<h3 class="ls-title-l">What is left out</h3><p>Homologs also swap pieces in prophase I. That is not drawn here, because a marker right beside the centromere stays with its centromere. Farther out, a crossover could put <i>A</i> and <i>a</i> on two sister chromatids.</p><p>Which way a pair faces is chance, so "Run again" may turn a pair around. In egg cells only one of the four products becomes the egg.</p>';
      }
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); var p = X.generate(M.rng(seed), Z.type || undefined); Z.cur = S.q = { p: p, seed: seed, done: false, tries: 0, first: null }; openQ(); }
    function viewFor(q){
      var p = q.p;
      if(p.type === 'lineup' || p.type === 'make'){ q.st = q.st || { P: 2, tags: p.tags, mi: [0, 0], mii: [0, 0, 0, 0], face: p.face, side: [0, 0], sideII: [0, 0, 0, 0] }; return treeV(q.st, { ask: true, t: p.type === 'make' ? TL : 0, limit: p.type === 'make' ? TL : 0 }); }
      if(p.type === 'origin') return { kind: 'fam', p: p };
      if(p.type === 'trans') return { kind: 'cross', conf: p.conf, seg: null, fold: 1, fly: 0, show: false, fate: 0, ask: true, lit: p.list, q: 1 };
      return { kind: 'loop', conf: p.conf, g: p.g, fold: 1, fly: 0, show: false, fate: 0, ask: true };
    }
    function openQ(){
      var q = S.q, p = q.p; show(viewFor(q)); aria(); s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      s.task({ kicker: ty.label, title: p.type === 'make' ? 'Make a gamete with ' + p.target.map(function(h){ return chip(p.tags[h], h % 2); }).join('') : p.text, todo: ring(p.todo) }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'cl-form'), msg = el('div', 'cl-msg'), sol = el('ol', 'cl-sol'), act = el('div', 'cl-act'), ops = [], make = p.type === 'make';
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(!make){
        var fs = el('fieldset', 'cl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers'));
        p.options.forEach(function(o, i){ var l = el('label', 'cl-op' + (p.type === 'strand' ? ' is-seq' : '')), inp = el('input'); inp.type = 'radio'; inp.name = 'cl-op'; inp.value = o.key; if(o.say) inp.setAttribute('aria-label', o.say); l.appendChild(inp); l.appendChild(optHtml(p, o)); l.o = o; l.inp = inp; fs.appendChild(l); ops.push(l); inp.addEventListener('change', function(){ msg.innerHTML = ''; ops.forEach(function(x){ x.classList.remove('is-no'); }); }); });
        form.appendChild(fs);
      }
      var chk = el('button', 'tk2-btn tk2-btn-pri cl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk); q.chk = chk;
      var lad = s.hints({ hints: p.hints.map(ring), answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } } });
      q.place = function(){ // on a phone every answer sits right under the picture it is read from
        var on = narrow();
        (q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).forEach(function(x){ var h = on ? below : card; if(!x._gone && (q.done || x.parentNode !== h)) h.appendChild(x); });
      };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return;
        var pk = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, make ? { mi: q.st.mi, mii: q.st.mii } : pk ? pk.o.key : null);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ if(v.sides) q.sides = v.sides; finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why + '</div>'; if(pk) pk.classList.add('is-no');
        if(make){ V = keep(q.st); play(0); seeTop(); }
      });
      function reveal(){ if(q.done) return; q.first = false; if(make){ var o = X.applyM(p.mistake); q.st.mi = o.mi; q.st.mii = o.mii; q.sides = X.makeSides(p.face, o, p.target); } finish(true); }
      function finish(shown){
        q.done = true; chk.hidden = true; form.classList.add('is-done'); [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); if(l.o.key === p.answer) l.classList.add('is-ok'); else l.classList.add('is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = make ? cap(p.solution[2].replace(/^So /, '')) : p.type === 'strand' ? '<span class="cl-seq">' + seqHtml(p.options.filter(function(o){ return o.key === p.answer; })[0].items) + '</span>' : p.type === 'lineup' ? optHtml(p, p.options.filter(function(o){ return o.key === p.answer; })[0]).innerHTML : p.options.filter(function(o){ return o.key === p.answer; })[0].t + '.';
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + ring(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(p.type !== 'origin') act.appendChild(btn('Open this in Explore', 'cl-quiet', function(){ toExplore(q); }));
        if(Z.n > 1) act.appendChild(el('p', 'cl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('chromosome-lab', [{ id: 'chromosome-lab:' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'chromosome-lab', type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); answerPlay(q); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
    // the centromere in a line of text: a drawn ring, so it is never read as the letter O
    function ring(t){ return String(t).replace(/○/g, '<b class="cl-o" role="img" aria-label="centromere"></b>'); }
    function chip(t, k){ return '<i class="cl-l is-' + k + '">' + t + '</i>'; }
    function seqHtml(items){ return items.map(function(x){ return x.c === 'o' ? '<b class="cl-o is-' + x.h + '"></b>' : chip(X.show(x.h, x.c), x.h); }).join(''); }
    function optHtml(p, o){ return el('span', 'cl-opt', p.type === 'strand' ? '<span class="cl-seq">' + seqHtml(o.items) + '</span>' : p.type === 'lineup' ? o.hs.map(function(h){ return chip(p.tags[h], h % 2); }).join('') : o.t); }
    // the picture answers: what was hidden plays out
    function answerPlay(q){
      var p = q.p;
      if(p.type === 'lineup'){ V = treeV(q.st); play(0); }
      else if(p.type === 'make'){ q.st.side = q.sides.side; q.st.sideII = q.sides.sideII; V = treeV(q.st); play(0); }
      else if(p.type === 'origin'){
        if(p.answer === 'open') return; var mo = p.answer.slice(0, 2) === 'mo', al = mo ? p.mo : p.fa, one = p.answer[2] === '1', k2 = p.kid.filter(function(x, i, a){ return a.indexOf(x) !== i && al.indexOf(x) >= 0; })[0], dup = al.indexOf(k2);
        var st = { P: 1, tags: al, mi: [one ? 1 : 0, 0], mii: one ? [0, 0, 0, 0] : [dup === 0 ? 1 : 0, dup === 1 ? 1 : 0, 0, 0], face: [0, 0], side: [0, 0], sideII: [0, 0, 0, 0] }, v = treeV(st);
        v.child = X.run(v).gam.reduce(function(b, g, i){ return g.length === 2 && b < 0 ? i : b; }, -1); show(v); play(0); say((mo ? 'The mother' : 'The father') + '’s meiosis, with the mistake.');
      }
      else if(p.type === 'trans'){ V.seg = p.seg; V.ask = false; V.lit = null; flyOut(null); }
      else { V.ask = false; flyOut(null); }
      aria();
    }
    function toExplore(q){
      var p = q.p;
      if(p.type === 'lineup' || p.type === 'make'){ EM = { P: 2, tags: p.tags, mi: q.st.mi.slice(), mii: q.st.mii.slice(), face: p.face.slice(), side: q.st.side.slice(), sideII: q.st.sideII.slice(), ran: true }; S.tab = 'mei'; }
      else { ER = { kind: p.type === 'trans' ? 'trans' : X.peri(p.conf) ? 'peri' : 'para', conf: p.conf, paired: true, g: p.type === 'trans' ? null : p.g, seg: p.seg || null }; S.tab = 're'; }
      tabs.value(S.tab); go('explore', true);
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      halt(); [cue, cue2, cue2b].forEach(function(c){ c.hide(false); }); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause.el].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; openTab(); cue.show(); }
      refHtml(); if(user) T.event('genetics-tool-mode', { tool: 'chromosome-lab', mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems (Chapters 1 and 7)' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    V = treeV(EM); s.mode('explore'); changed(); refHtml(); layout(true);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else if(/^#(rearrangements|inversion|translocation)\b/.test(location.hash)){ if(/translocation/.test(location.hash)) ER = { kind: 'trans', conf: X.TRANS, paired: false, g: null, seg: null }; setTab('re'); }
    else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ last = 0; });

    // read by the checks, never by the page
    window.__cl = { S: S, V: function(){ return V; }, G: function(){ return G; }, EM: function(){ return EM; }, ER: function(){ return ER; }, moving: function(){ return !!tw.length; }, q: function(){ return S.q; }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); }, setTab: setTab, setKind: setKind };
  });
})();
